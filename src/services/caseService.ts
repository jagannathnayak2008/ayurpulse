import type { User } from '@supabase/supabase-js'
import {
  DoctorReply,
  DominantDosha,
  DurationUnit,
  HealthReading,
  IntakeCase,
  NewCaseInput,
  PrakritiResult,
  ReadingKind,
  WarningKey,
} from '../types/case'
import { supabase } from './supabaseClient'

interface CaseRow {
  id: string
  patient_name: string
  age: number
  problem: string
  duration_value: number
  duration_unit: DurationUnit | string
  warnings: string[] | null
  created_at?: string | null
  user_id?: string | null
  patient_id?: string | null
}

interface ReplyRow {
  id: string
  case_id: string
  message: string
  created_at?: string | null
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message
  }
  return fallback
}

function mapReplyRow(row: ReplyRow): DoctorReply {
  return {
    id: String(row.id),
    text: row.message,
    createdAt: row.created_at ?? '',
    label: 'Demo reply',
  }
}

function mapCaseRow(row: CaseRow, replyRows: ReplyRow[]): IntakeCase {
  const warnings = Array.isArray(row.warnings)
    ? (row.warnings as WarningKey[])
    : []

  return {
    id: String(row.id),
    userId: typeof row.user_id === 'string' ? row.user_id : undefined,
    patientName: row.patient_name,
    age: String(row.age),
    problem: row.problem,
    duration: `${row.duration_value} ${row.duration_unit}`,
    warnings,
    isUrgent: warnings.length > 0,
    createdAt: row.created_at ?? '',
    replies: replyRows.map(mapReplyRow),
  }
}

function groupRepliesByCase(rows: ReplyRow[]): Map<string, ReplyRow[]> {
  const grouped = new Map<string, ReplyRow[]>()
  for (const row of rows) {
    const caseId = String(row.case_id)
    const list = grouped.get(caseId) ?? []
    list.push(row)
    grouped.set(caseId, list)
  }
  return grouped
}

/**
 * Sorts cases with urgent cases first, then newest first within each group.
 */
export function sortCasesUrgentFirst(cases: IntakeCase[]): IntakeCase[] {
  return [...cases].sort((a, b) => {
    if (a.isUrgent !== b.isUrgent) {
      return a.isUrgent ? -1 : 1
    }
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return timeB - timeA
  })
}

async function fetchRepliesForCases(caseIds: string[]): Promise<ReplyRow[]> {
  if (caseIds.length === 0) return []
  const { data, error } = await supabase
    .from('replies')
    .select('*')
    .in('case_id', caseIds)
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(getErrorMessage(error, 'Failed to load replies.'))
  }
  return (data ?? []) as ReplyRow[]
}

/**
 * Ensures there is an active session (signing in anonymously if none exists)
 * and inserts a new intake case into the Supabase `cases` table.
 */
export async function ensurePatientSessionAndSaveCase(
  input: NewCaseInput
): Promise<IntakeCase> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  if (!sessionData.session) {
    const { data: anonData, error: anonError } =
      await supabase.auth.signInAnonymously()
    if (anonError || !anonData.session) {
      throw new Error(
        getErrorMessage(anonError, 'Could not start an anonymous session.')
      )
    }
  }

  const { data, error } = await supabase
    .from('cases')
    .insert({
      patient_name: input.patientName.trim(),
      age: input.age,
      problem: input.problem.trim(),
      duration_value: input.durationValue,
      duration_unit: input.durationUnit,
      warnings: [...input.warnings],
    })
    .select('*')
    .single()

  if (error || !data) {
    throw new Error(getErrorMessage(error, 'Failed to save your case.'))
  }

  return mapCaseRow(data as CaseRow, [])
}

/**
 * Loads only the signed-in patient's cases and their replies.
 */
export async function getMyPatientCases(): Promise<{
  signedIn: boolean
  cases: IntakeCase[]
}> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  const session = sessionData.session
  if (!session) {
    return { signedIn: false, cases: [] }
  }

  const { data: caseData, error: casesError } = await supabase
    .from('cases')
    .select('*')
    .order('created_at', { ascending: false })

  if (casesError) {
    throw new Error(getErrorMessage(casesError, 'Failed to load your cases.'))
  }

  const userId = session.user.id
  const ownRows = ((caseData ?? []) as CaseRow[]).filter((row) => {
    if (typeof row.user_id === 'string') return row.user_id === userId
    if (typeof row.patient_id === 'string') return row.patient_id === userId
    return true
  })

  if (ownRows.length === 0) {
    return { signedIn: true, cases: [] }
  }

  const replyRows = await fetchRepliesForCases(ownRows.map((row) => row.id))
  const grouped = groupRepliesByCase(replyRows)

  return {
    signedIn: true,
    cases: ownRows.map((row) =>
      mapCaseRow(row, grouped.get(String(row.id)) ?? [])
    ),
  }
}

async function isUserDoctor(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('doctors')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    throw new Error(
      getErrorMessage(error, 'Could not verify doctor permissions.')
    )
  }
  return Boolean(data)
}

/**
 * Checks whether an authenticated non-anonymous user is in the `doctors` table.
 */
export async function checkCurrentDoctorSession(): Promise<{
  user: User | null
  isDoctor: boolean
  notDoctorMessage?: string
}> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  const session = sessionData.session
  if (!session || session.user.is_anonymous) {
    return { user: null, isDoctor: false }
  }

  const verified = await isUserDoctor(session.user.id)
  if (!verified) {
    await supabase.auth.signOut()
    return {
      user: null,
      isDoctor: false,
      notDoctorMessage: 'This account is not a doctor',
    }
  }

  return { user: session.user, isDoctor: true }
}

/**
 * Signs in a doctor with email and password, then verifies membership in `doctors`.
 */
export async function signInDoctorWithPassword(
  email: string,
  password: string
): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error || !data.user) {
    throw new Error(getErrorMessage(error, 'Failed to sign in.'))
  }

  let verified = false
  try {
    verified = await isUserDoctor(data.user.id)
  } catch (err) {
    await supabase.auth.signOut()
    throw err
  }

  if (!verified) {
    await supabase.auth.signOut()
    throw new Error('This account is not a doctor')
  }

  return data.user
}

/**
 * Signs out the current Supabase auth user.
 */
export async function signOutDoctor(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(getErrorMessage(error, 'Failed to sign out.'))
  }
}

/**
 * Fetches all cases and their replies for verified doctors, urgent cases first.
 */
export async function getAllCasesForDoctor(): Promise<IntakeCase[]> {
  const { data: caseData, error: casesError } = await supabase
    .from('cases')
    .select('*')
    .order('created_at', { ascending: false })

  if (casesError) {
    throw new Error(getErrorMessage(casesError, 'Failed to load cases.'))
  }

  const rows = (caseData ?? []) as CaseRow[]
  const replyRows = await fetchRepliesForCases(rows.map((row) => row.id))
  const grouped = groupRepliesByCase(replyRows)

  return sortCasesUrgentFirst(
    rows.map((row) => mapCaseRow(row, grouped.get(String(row.id)) ?? []))
  )
}

/**
 * Inserts a doctor reply into the `replies` table.
 */
export async function insertDoctorReply(
  caseId: string,
  message: string
): Promise<void> {
  const trimmed = message.trim()
  if (!trimmed) {
    throw new Error('Please write a reply before sending.')
  }

  const { error } = await supabase.from('replies').insert({
    case_id: caseId,
    message: trimmed,
  })

  if (error) {
    throw new Error(getErrorMessage(error, 'Failed to send reply.'))
  }
}

/**
 * Calls the `summarize` Supabase Edge Function for a specific case ID.
 */
export async function summarizeCaseWithAI(caseId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{
    summary?: string
    error?: string
  }>('summarize', {
    body: { case_id: caseId },
  })

  if (error) {
    let serverMessage: string | undefined
    const context = (error as { context?: unknown }).context
    if (context instanceof Response) {
      try {
        const body = (await context.clone().json()) as { error?: unknown }
        if (typeof body?.error === 'string' && body.error.trim()) {
          serverMessage = body.error.trim()
        }
      } catch {
        // Ignore non-JSON error bodies and fall back to friendly message
      }
    }
    throw new Error(
      serverMessage ||
        'Could not generate an AI summary right now. Please try again.'
    )
  }

  if (!data || typeof data.summary !== 'string' || !data.summary.trim()) {
    throw new Error(
      data?.error ||
        'Could not generate an AI summary right now. Please try again.'
    )
  }

  return data.summary.trim()
}

export type FollowUpLanguage = 'en' | 'hi' | 'or'

/**
 * Calls the `followups` Edge Function with only `problem` and `language`,
 * signing in anonymously first if needed, with a 6-second timeout fallback.
 */
export async function generateFollowUpQuestions(
  problem: string,
  language: FollowUpLanguage
): Promise<string[]> {
  const trimmed = problem.trim()
  if (trimmed.length < 15 || trimmed.length > 500) {
    return []
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    return []
  }

  if (!sessionData.session) {
    const { data: anonData, error: anonError } =
      await supabase.auth.signInAnonymously()
    if (anonError || !anonData.session) {
      return []
    }
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined
  try {
    const timeoutPromise = new Promise<{ data: null; error: Error }>(
      (resolve) => {
        timeoutId = setTimeout(() => {
          resolve({
            data: null,
            error: new Error('Follow-up request timed out.'),
          })
        }, 6000)
      }
    )

    const invokePromise = supabase.functions.invoke<{
      questions?: unknown
    }>('followups', {
      body: {
        problem: trimmed,
        language,
      },
    })

    const result = await Promise.race([invokePromise, timeoutPromise])
    if (result.error || !result.data) {
      return []
    }

    const rawList = Array.isArray(result.data)
      ? result.data
      : (result.data as { questions?: unknown }).questions

    if (!Array.isArray(rawList)) {
      return []
    }

    return rawList
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0 && item.length < 120)
      .slice(0, 3)
  } catch {
    return []
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
    }
  }
}

interface PrakritiRow {
  id: string
  user_id: string
  vata: number
  pitta: number
  kapha: number
  dominant: DominantDosha
  created_at: string
}

function mapPrakritiRow(row: PrakritiRow): PrakritiResult {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    vata: Number(row.vata),
    pitta: Number(row.pitta),
    kapha: Number(row.kapha),
    dominant: row.dominant,
    createdAt: row.created_at ?? '',
  }
}

/**
 * Ensures there is an active session (signing in anonymously if none exists)
 * and saves a Prakriti quiz result into `prakriti_results`.
 */
export async function savePrakritiResult(scores: {
  vata: number
  pitta: number
  kapha: number
  dominant: DominantDosha
}): Promise<PrakritiResult> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  if (!sessionData.session) {
    const { data: anonData, error: anonError } =
      await supabase.auth.signInAnonymously()
    if (anonError || !anonData.session) {
      throw new Error(
        getErrorMessage(anonError, 'Could not start an anonymous session.')
      )
    }
  }

  const { data, error } = await supabase
    .from('prakriti_results')
    .insert({
      vata: scores.vata,
      pitta: scores.pitta,
      kapha: scores.kapha,
      dominant: scores.dominant,
    })
    .select('*')
    .single()

  if (error || !data) {
    throw new Error(
      getErrorMessage(error, 'Failed to save your Prakriti result.')
    )
  }

  return mapPrakritiRow(data as PrakritiRow)
}

/**
 * Fetches the signed-in patient's latest Prakriti quiz result.
 */
export async function getMyLatestPrakritiResult(): Promise<PrakritiResult | null> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  const session = sessionData.session
  if (!session) {
    return null
  }

  const { data, error } = await supabase
    .from('prakriti_results')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw new Error(
      getErrorMessage(error, 'Failed to load your Prakriti result.')
    )
  }

  return data ? mapPrakritiRow(data as PrakritiRow) : null
}

/**
 * Fetches the latest Prakriti result per user ID for verified doctors.
 */
export async function getLatestPrakritiByUserIds(
  userIds: string[]
): Promise<Record<string, PrakritiResult>> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)))
  if (uniqueIds.length === 0) {
    return {}
  }

  const { data, error } = await supabase
    .from('prakriti_results')
    .select('*')
    .in('user_id', uniqueIds)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(
      getErrorMessage(error, 'Failed to load patient Prakriti results.')
    )
  }

  const latestByUser: Record<string, PrakritiResult> = {}
  for (const row of (data ?? []) as PrakritiRow[]) {
    const mapped = mapPrakritiRow(row)
    if (!latestByUser[mapped.userId]) {
      latestByUser[mapped.userId] = mapped
    }
  }
  return latestByUser
}

interface ReadingRow {
  id: string
  user_id: string
  kind: ReadingKind
  value: number | string
  created_at: string
}

function mapReadingRow(row: ReadingRow): HealthReading {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    kind: row.kind,
    value: Number(row.value),
    createdAt: row.created_at ?? '',
  }
}

async function ensureActiveSession(): Promise<string> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  if (sessionData.session) {
    return sessionData.session.user.id
  }

  const { data: anonData, error: anonError } =
    await supabase.auth.signInAnonymously()
  if (anonError || !anonData.session) {
    throw new Error(
      getErrorMessage(anonError, 'Could not start an anonymous session.')
    )
  }
  return anonData.session.user.id
}

/**
 * Inserts one or more simulated/manual readings into `readings` for the signed-in user.
 */
export async function insertReadings(
  entries: Array<{ kind: ReadingKind; value: number; createdAt?: string }>
): Promise<HealthReading[]> {
  if (entries.length === 0) return []
  await ensureActiveSession()

  const rows = entries.map((entry) => ({
    kind: entry.kind,
    value: entry.value,
    ...(entry.createdAt ? { created_at: entry.createdAt } : {}),
  }))

  const { data, error } = await supabase
    .from('readings')
    .insert(rows)
    .select('*')

  if (error) {
    throw new Error(getErrorMessage(error, 'Failed to save readings.'))
  }

  return ((data ?? []) as ReadingRow[]).map(mapReadingRow)
}

/**
 * Fetches all readings for the signed-in patient ordered oldest-first for charts.
 */
export async function getMyReadings(): Promise<HealthReading[]> {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()
  if (sessionError) {
    throw new Error(
      getErrorMessage(sessionError, 'Could not check your session.')
    )
  }

  const session = sessionData.session
  if (!session) {
    return []
  }

  const { data, error } = await supabase
    .from('readings')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(getErrorMessage(error, 'Failed to load readings.'))
  }

  return ((data ?? []) as ReadingRow[]).map(mapReadingRow)
}

/**
 * Fetches all readings for a given patient user ID (doctor read-only view).
 */
export async function getReadingsForUser(
  userId: string
): Promise<HealthReading[]> {
  const { data, error } = await supabase
    .from('readings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      getErrorMessage(error, 'Failed to load patient readings.')
    )
  }

  return ((data ?? []) as ReadingRow[]).map(mapReadingRow)
}
