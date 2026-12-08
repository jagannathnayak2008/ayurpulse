export type ScreenId =
  | 'landing'
  | 'form'
  | 'urgent'
  | 'saved'
  | 'records'
  | 'doctor'
  | 'prakriti'
  | 'readings'

export type ReadingKind = 'bp_sys' | 'bp_dia' | 'pulse' | 'temp' | 'sugar'

export interface HealthReading {
  id: string
  userId: string
  kind: ReadingKind
  value: number
  createdAt: string
}

export type DoshaType = 'Vata' | 'Pitta' | 'Kapha'
export type DominantDosha = DoshaType | 'Mixed'

export interface PrakritiResult {
  id: string
  userId: string
  vata: number
  pitta: number
  kapha: number
  dominant: DominantDosha
  createdAt: string
}

export type WarningKey = 'chestPain' | 'severeBreathing' | 'fainting'

export interface WarningOption {
  key: WarningKey
  label: string
}

export const WARNING_OPTIONS: readonly WarningOption[] = [
  { key: 'chestPain', label: 'Chest pain' },
  { key: 'severeBreathing', label: 'Severe difficulty breathing' },
  { key: 'fainting', label: 'Fainting' },
] as const

export const SAFETY_NOTICE =
  'Not ticking a warning does not mean you are safe. If worried, see a doctor.'

export type DurationUnit = 'hours' | 'days' | 'weeks' | 'months'

export const DURATION_UNITS: readonly DurationUnit[] = [
  'hours',
  'days',
  'weeks',
  'months',
] as const

export interface DoctorReply {
  id: string
  text: string
  createdAt: string
  label: 'Demo reply'
}

export interface IntakeCase {
  id: string
  userId?: string
  patientName: string
  age: string
  problem: string
  duration: string
  warnings: WarningKey[]
  isUrgent: boolean
  createdAt: string
  replies: DoctorReply[]
}

export interface NewCaseInput {
  patientName: string
  age: number
  problem: string
  durationValue: number
  durationUnit: DurationUnit
  warnings: WarningKey[]
}
