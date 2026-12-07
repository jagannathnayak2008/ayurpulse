import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM_PROMPT =
  "You help a licensed doctor review a patient intake. Summarize in at most 6 short bullet points. Do not diagnose, do not prescribe, do not give advice to the patient. Flag anything that looks urgent for the doctor to check. Say 'information missing' where details are absent. Never name a possible diagnosis or condition. For urgent items, only say why the doctor should look at the case soon, using the patient's own words and the facts given.";

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function getSupabaseClientKey(): string {
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (anonKey) return anonKey;

  const pubKeysRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (pubKeysRaw) {
    try {
      const pubKeys = JSON.parse(pubKeysRaw) as Record<string, string>;
      const defaultName = pubKeys?.default;
      if (defaultName) {
        return Deno.env.get(defaultName) ?? "";
      }
    } catch {
      return "";
    }
  }
  return "";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return jsonResponse(
        { error: "Unauthorized: missing bearer token." },
        401
      );
    }
    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      return jsonResponse({ error: "Unauthorized: empty token." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseKey = getSupabaseClientKey();
    if (!supabaseUrl || !supabaseKey) {
      return jsonResponse(
        { error: "Server Supabase configuration is missing." },
        500
      );
    }

    const supabaseClient = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser(token);

    if (userError || !user) {
      return jsonResponse({ error: "Unauthorized: invalid session." }, 401);
    }

    const { data: doctorRow, error: doctorError } = await supabaseClient
      .from("doctors")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (doctorError) {
      return jsonResponse(
        { error: "Failed to verify doctor permissions." },
        500
      );
    }

    if (!doctorRow) {
      return jsonResponse(
        { error: "Forbidden: only verified doctors can summarize cases." },
        403
      );
    }

    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body." }, 400);
    }

    const caseId =
      typeof payload === "object" &&
      payload !== null &&
      "case_id" in payload &&
      typeof (payload as { case_id: unknown }).case_id === "string"
        ? (payload as { case_id: string }).case_id.trim()
        : "";

    if (!caseId) {
      return jsonResponse({ error: "case_id is required." }, 400);
    }

    // Select ONLY non-identifying clinical intake fields (never patient_name or user_id)
    const { data: caseRow, error: caseError } = await supabaseClient
      .from("cases")
      .select("problem, age, duration_value, duration_unit, warnings")
      .eq("id", caseId)
      .maybeSingle();

    if (caseError) {
      return jsonResponse({ error: "Failed to load intake case." }, 500);
    }

    if (!caseRow) {
      return jsonResponse({ error: "Case not found." }, 404);
    }

    const stripQuotes = (value: string) =>
      value.trim().replace(/^["']|["']$/g, "");

    const geminiApiKey = stripQuotes(Deno.env.get("GEMINI_API_KEY") ?? "");
    const geminiModel = stripQuotes(Deno.env.get("GEMINI_MODEL") ?? "");
    if (!geminiApiKey || !geminiModel) {
      console.error("Missing Gemini env vars", {
        availableEnvKeys: Object.keys(Deno.env.toObject()).sort(),
      });
      return jsonResponse(
        { error: "AI summarization secrets are not configured." },
        500
      );
    }

    const modelId = geminiModel.replace(/^models\//, "");
    const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId
    )}:generateContent`;

    const intakePayload = {
      problem: caseRow.problem ?? null,
      age: caseRow.age ?? null,
      duration_value: caseRow.duration_value ?? null,
      duration_unit: caseRow.duration_unit ?? null,
      warnings: Array.isArray(caseRow.warnings) ? caseRow.warnings : [],
    };

    const retryDelaysMs = [1000, 2000];
    const requestBody = JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Patient intake fields (JSON):\n${JSON.stringify(
                intakePayload
              )}`,
            },
          ],
        },
      ],
    });

    let geminiResponse: Response | null = null;
    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
      geminiResponse = await fetch(geminiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: requestBody,
      });

      if (
        (geminiResponse.status === 503 || geminiResponse.status === 429) &&
        attempt < retryDelaysMs.length
      ) {
        await new Promise((resolve) =>
          setTimeout(resolve, retryDelaysMs[attempt])
        );
        continue;
      }
      break;
    }

    if (!geminiResponse || !geminiResponse.ok) {
      const status = geminiResponse?.status ?? 502;
      let geminiErrorMessage = geminiResponse?.statusText || "Unknown error";
      if (geminiResponse) {
        try {
          const errJson = (await geminiResponse.json()) as {
            error?: { message?: string; status?: string };
          };
          if (errJson?.error?.message) {
            geminiErrorMessage = errJson.error.message;
          }
        } catch {
          // Ignore parse failure
        }
      }
      console.error("Gemini API error", {
        status,
        message: geminiErrorMessage,
        availableEnvKeys: Object.keys(Deno.env.toObject()).sort(),
      });
      if (status === 503 || status === 429) {
        return jsonResponse(
          {
            error: "The AI is busy right now. Please try again in a minute.",
          },
          503
        );
      }
      return jsonResponse(
        {
          error: `AI service returned an error (HTTP ${status}): ${geminiErrorMessage}`,
        },
        502
      );
    }

    const geminiData = (await geminiResponse.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const summary = (geminiData.candidates?.[0]?.content?.parts ?? [])
      .map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!summary) {
      return jsonResponse(
        { error: "AI service did not return a summary." },
        502
      );
    }

    return jsonResponse({ summary }, 200);
  } catch {
    return jsonResponse({ error: "Unexpected server error." }, 500);
  }
});
