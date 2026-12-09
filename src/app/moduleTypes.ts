import type { ReactNode } from 'react'
import type { TranslationKey } from '../i18n/en'
import type {
  IntakeCase,
  NewCaseInput,
  ScreenId,
  WarningKey,
} from '../types/case'

export type UserRole =
  | 'patient'
  | 'doctor'
  | 'pharmacy'
  | 'farmer'
  | 'buyer'
  | 'health_worker'
  | 'admin'

export const ALL_USER_ROLES: readonly UserRole[] = [
  'patient',
  'doctor',
  'pharmacy',
  'farmer',
  'buyer',
  'health_worker',
  'admin',
] as const

export type ModuleTone =
  | 'health'
  | 'quickmeds'
  | 'agri'
  | 'marketplace'
  | 'admin'

export type ModuleSection =
  | 'health'
  | 'cases'
  | 'quickmeds'
  | 'agri'
  | 'marketplace'
  | 'platform'

export interface AppModule {
  id: string
  route: string
  labelKey: TranslationKey
  section: ModuleSection
  roles: readonly UserRole[]
  element: ReactNode
  tone?: ModuleTone
  showInNav?: boolean
  isPlanned?: boolean
}

export interface ModuleRuntimeValue {
  activeRoute: string
  navigate: (screen: ScreenId | string) => void
  lastSavedCase: IntakeCase | null
  urgentWarnings: WarningKey[]
  urgentTerms: string[]
  isOutOfScopeEscalation: boolean
  urgentCaseSaved: boolean
  submitCase: (input: NewCaseInput) => Promise<void>
  openUrgent: (warnings: WarningKey[], caseSaved: boolean) => void
  escalateEmergencyText: (terms: string[]) => void
  backFromUrgent: () => void
}
