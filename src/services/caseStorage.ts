import { DoctorReply, IntakeCase, NewCaseInput } from '../types/case'

const STORAGE_KEY = 'ayurpulse_day1_cases_v1'

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `case_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Sorts cases with urgent cases first, then newest first within each group.
 */
export function sortCasesUrgentFirst(cases: IntakeCase[]): IntakeCase[] {
  return [...cases].sort((a, b) => {
    if (a.isUrgent !== b.isUrgent) {
      return a.isUrgent ? -1 : 1
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}

function readRawCases(): IntakeCase[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item): item is IntakeCase =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as IntakeCase).id === 'string' &&
          typeof (item as IntakeCase).patientName === 'string'
      )
      .map((item) => ({
        ...item,
        age: typeof item.age === 'string' ? item.age : String(item.age ?? ''),
        problem: typeof item.problem === 'string' ? item.problem : '',
        duration: typeof item.duration === 'string' ? item.duration : '',
        warnings: Array.isArray(item.warnings) ? item.warnings : [],
        isUrgent: Boolean(item.isUrgent),
        replies: Array.isArray(item.replies) ? item.replies : [],
      }))
  } catch {
    return []
  }
}

function writeRawCases(cases: IntakeCase[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cases))
}

/**
 * Returns all saved cases ordered newest-first for patient records.
 */
export function getCases(): IntakeCase[] {
  return [...readRawCases()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

/**
 * Returns all saved cases ordered with urgent cases first for the doctor dashboard.
 */
export function getCasesForDoctor(): IntakeCase[] {
  return sortCasesUrgentFirst(readRawCases())
}

/**
 * Looks up a single case by ID from localStorage.
 */
export function getCaseById(id: string): IntakeCase | undefined {
  return readRawCases().find((item) => item.id === id)
}

/**
 * Saves a new intake case to localStorage and returns the created record.
 */
export function saveCase(input: NewCaseInput): IntakeCase {
  const existing = readRawCases()
  const newCase: IntakeCase = {
    id: createId(),
    patientName: input.patientName.trim(),
    age: input.age.trim(),
    problem: input.problem.trim(),
    duration: input.duration.trim(),
    warnings: [...input.warnings],
    isUrgent: input.warnings.length > 0,
    createdAt: new Date().toISOString(),
    replies: [],
  }
  writeRawCases([newCase, ...existing])
  return newCase
}

/**
 * Appends a simulated doctor reply labelled "Demo reply" to a case.
 */
export function addDemoReply(caseId: string, text: string): IntakeCase[] {
  const trimmed = text.trim()
  if (!trimmed) {
    return getCasesForDoctor()
  }

  const reply: DoctorReply = {
    id: createId(),
    text: trimmed,
    createdAt: new Date().toISOString(),
    label: 'Demo reply',
  }

  const updated = readRawCases().map((item) =>
    item.id === caseId ? { ...item, replies: [...item.replies, reply] } : item
  )
  writeRawCases(updated)
  return sortCasesUrgentFirst(updated)
}
