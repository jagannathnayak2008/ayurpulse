import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM_PROMPT =
  "You help collect facts for a licensed doctor before a consultation. Given the patient's problem text, write at most 3 short, simple questions in the requested language that ask for missing FACTS only (where, since when, how severe, what makes it better or worse, other symptoms). Never give advice, diagnosis, reassurance, medicine suggestions, or possible conditions. Never tell the patient what to do. Output ONLY a JSON array of strings.";

const ALLOWED_LANGUAGES = new Set(["en", "hi", "or"]);
const RATE_LIMIT_MAX_CALLS = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const userCallTimestamps = new Map<string, number[]>();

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

function checkAndRecordRateLimit(userId: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (userCallTimestamps.get(userId) ?? []).filter(
    (ts) => ts > cutoff
  );

  if (recent.length >= RATE_LIMIT_MAX_CALLS) {
    userCallTimestamps.set(userId, recent);
    return false;
  }

  recent.push(now);
  userCallTimestamps.set(userId, recent);
  return true;
}

function getLanguageInstruction(language: string): string {
  if (language === "hi") {
    return "Hindi";
  }
  if (language === "or") {
    return "Odia (use Odia if available, otherwise English)";
  }
  return "English";
}

function parseQuestionsArray(rawText: string): string[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(unwrapped);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item.length < 120)
    .slice(0, 3);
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

    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body." }, 400);
    }

    if (typeof payload !== "object" || payload === null) {
      return jsonResponse({ error: "Request body must be a JSON object." }, 400);
    }

    const rawProblem = (payload as { problem?: unknown }).problem;
    const rawLanguage = (payload as { language?: unknown }).language;

    if (typeof rawProblem !== "string" || !rawProblem.trim()) {
      return jsonResponse({ error: "problem is required." }, 400);
    }

    const problem = rawProblem.trim();
    if (problem.length > 500) {
      return jsonResponse(
        { error: "Problem text must be 500 characters or fewer." },
        400
      );
    }

    const language =
      typeof rawLanguage === "string" ? rawLanguage.trim().toLowerCase() : "";
    if (!ALLOWED_LANGUAGES.has(language)) {
      return jsonResponse(
        { error: "language must be one of: en, hi, or." },
        400
      );
    }

    if (!checkAndRecordRateLimit(user.id)) {
      return jsonResponse(
        {
          error:
            "You have reached the hourly limit for follow-up questions. Please wait a while or continue with the form.",
        },
        429
      );
    }

    const stripQuotes = (value: string) =>
      value.trim().replace(/^["']|["']$/g, "");

    const geminiApiKey = stripQuotes(Deno.env.get("GEMINI_API_KEY") ?? "");
    const geminiModel = stripQuotes(Deno.env.get("GEMINI_MODEL") ?? "");
    if (!geminiApiKey || !geminiModel) {
      return jsonResponse(
        { error: "AI follow-up secrets are not configured." },
        500
      );
    }

    const modelId = geminiModel.replace(/^models\//, "");
    const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId
    )}:generateContent`;

    const requestBody = JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Requested language: ${getLanguageInstruction(
                language
              )}\nPatient problem text: ${problem}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const retryDelaysMs = [1000, 2000];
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
      if (status === 503 || status === 429) {
        return jsonResponse(
          { error: "The AI is busy right now. Please try again in a minute." },
          503
        );
      }
      return jsonResponse(
        { error: "Could not generate follow-up questions right now." },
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

    const rawText = (geminiData.candidates?.[0]?.content?.parts ?? [])
      .map((part) => part.text ?? "")
      .join("")
      .trim();

    const questions = parseQuestionsArray(rawText);
    return jsonResponse({ questions }, 200);
  } catch {
    return jsonResponse({ error: "Unexpected server error." }, 500);
  }
});
