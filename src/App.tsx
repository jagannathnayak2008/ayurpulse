import { useMemo, useState } from 'react'
import { ModuleRuntimeProvider } from './app/ModuleRuntimeContext'
import type { UserRole } from './app/moduleTypes'
import { getDefaultRouteForRole, getModulesForRole } from './app/registry'
import { Shell } from './components/Shell'
import { LanguageProvider } from './i18n/useTranslation'
import { ensurePatientSessionAndSaveCase } from './services/caseService'
import type { IntakeCase, NewCaseInput, ScreenId, WarningKey } from './types/case'

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'

function AppContent() {
  const [previewRole, setPreviewRole] = useState<UserRole>('patient')
  const [route, setRoute] = useState<string>('landing')
  const [lastSavedCase, setLastSavedCase] = useState<IntakeCase | null>(null)
  const [urgentWarnings, setUrgentWarnings] = useState<WarningKey[]>([])
  const [urgentTerms, setUrgentTerms] = useState<string[]>([])
  const [isOutOfScopeEscalation, setIsOutOfScopeEscalation] = useState(false)
  const [urgentCaseSaved, setUrgentCaseSaved] = useState(false)

  const roleModules = useMemo(
    () => getModulesForRole(previewRole, IS_DEMO_MODE),
    [previewRole]
  )

  const handleRoleChange = (nextRole: UserRole) => {
    setPreviewRole(nextRole)
    const nextModules = getModulesForRole(nextRole, IS_DEMO_MODE)
    const stillVisible = nextModules.some(
      (mod) => mod.route === route && mod.showInNav !== false
    )
    if (!stillVisible) {
      setRoute(getDefaultRouteForRole(nextRole, IS_DEMO_MODE))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNavigate = (nextScreen: ScreenId | string) => {
    if (
      IS_DEMO_MODE &&
      nextScreen === 'doctor' &&
      !roleModules.some((mod) => mod.route === 'doctor')
    ) {
      setPreviewRole('doctor')
      setRoute('doctor')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const existsInRole = roleModules.some((mod) => mod.route === nextScreen)
    setRoute(
      existsInRole
        ? nextScreen
        : getDefaultRouteForRole(previewRole, IS_DEMO_MODE)
    )
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmitCase = async (input: NewCaseInput) => {
    const created = await ensurePatientSessionAndSaveCase(input)
    if (created.isUrgent) {
      setUrgentWarnings(created.warnings)
      setUrgentTerms([])
      setIsOutOfScopeEscalation(false)
      setUrgentCaseSaved(true)
      setRoute('urgent')
    } else {
      setLastSavedCase(created)
      setRoute('saved')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenUrgent = (warnings: WarningKey[], caseSaved: boolean) => {
    setUrgentWarnings(warnings)
    setUrgentTerms([])
    setIsOutOfScopeEscalation(false)
    setUrgentCaseSaved(caseSaved)
    setRoute('urgent')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleEscalateEmergencyText = (terms: string[]) => {
    setUrgentWarnings([])
    setUrgentTerms(terms)
    setIsOutOfScopeEscalation(true)
    setUrgentCaseSaved(false)
    setRoute('urgent')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBackFromUrgent = () => {
    const hasForm = roleModules.some((mod) => mod.route === 'form')
    setRoute(hasForm ? 'form' : getDefaultRouteForRole(previewRole, IS_DEMO_MODE))
  }

  const activeModule =
    roleModules.find((mod) => mod.route === route) ?? roleModules[0]

  return (
    <ModuleRuntimeProvider
      value={{
        activeRoute: activeModule?.route ?? route,
        navigate: handleNavigate,
        lastSavedCase,
        urgentWarnings,
        urgentTerms,
        isOutOfScopeEscalation,
        urgentCaseSaved,
        submitCase: handleSubmitCase,
        openUrgent: handleOpenUrgent,
        escalateEmergencyText: handleEscalateEmergencyText,
        backFromUrgent: handleBackFromUrgent,
      }}
    >
      <Shell
        modules={roleModules}
        activeRoute={activeModule?.route ?? route}
        onNavigate={handleNavigate}
        role={previewRole}
        onRoleChange={handleRoleChange}
        isDemoMode={IS_DEMO_MODE}
      >
        {activeModule ? activeModule.element : null}
      </Shell>
    </ModuleRuntimeProvider>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  )
}
