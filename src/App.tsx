import { useState } from 'react'
import { Layout } from './components/Layout'
import { DoctorDashboardScreen } from './features/doctor/DoctorDashboardScreen'
import { UrgentHelpScreen } from './features/emergency/UrgentHelpScreen'
import { CaseSavedScreen } from './features/intake/CaseSavedScreen'
import { PatientFormScreen } from './features/intake/PatientFormScreen'
import { LandingScreen } from './features/landing/LandingScreen'
import { PrakritiQuizScreen } from './features/prakriti/PrakritiQuizScreen'
import { MyReadingsScreen } from './features/readings/MyReadingsScreen'
import { MyRecordsScreen } from './features/records/MyRecordsScreen'
import { LanguageProvider } from './i18n/useTranslation'
import { ensurePatientSessionAndSaveCase } from './services/caseService'
import { IntakeCase, NewCaseInput, ScreenId, WarningKey } from './types/case'

export function App() {
  const [screen, setScreen] = useState<ScreenId>('landing')
  const [lastSavedCase, setLastSavedCase] = useState<IntakeCase | null>(null)
  const [urgentWarnings, setUrgentWarnings] = useState<WarningKey[]>([])
  const [urgentTerms, setUrgentTerms] = useState<string[]>([])
  const [isOutOfScopeEscalation, setIsOutOfScopeEscalation] = useState(false)
  const [urgentCaseSaved, setUrgentCaseSaved] = useState(false)

  const handleNavigate = (nextScreen: ScreenId) => {
    setScreen(nextScreen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmitCase = async (input: NewCaseInput) => {
    const created = await ensurePatientSessionAndSaveCase(input)

    if (created.isUrgent) {
      setUrgentWarnings(created.warnings)
      setUrgentTerms([])
      setIsOutOfScopeEscalation(false)
      setUrgentCaseSaved(true)
      setScreen('urgent')
    } else {
      setLastSavedCase(created)
      setScreen('saved')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenUrgent = (warnings: WarningKey[], caseSaved: boolean) => {
    setUrgentWarnings(warnings)
    setUrgentTerms([])
    setIsOutOfScopeEscalation(false)
    setUrgentCaseSaved(caseSaved)
    setScreen('urgent')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleEscalateEmergencyText = (terms: string[]) => {
    setUrgentWarnings([])
    setUrgentTerms(terms)
    setIsOutOfScopeEscalation(true)
    setUrgentCaseSaved(false)
    setScreen('urgent')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <LanguageProvider>
      <Layout currentScreen={screen} onNavigate={handleNavigate}>
        {screen === 'landing' && (
          <LandingScreen onNavigate={handleNavigate} />
        )}

        {screen === 'form' && (
          <PatientFormScreen
            onSubmitCase={handleSubmitCase}
            onOpenUrgent={handleOpenUrgent}
            onEscalateEmergencyText={handleEscalateEmergencyText}
          />
        )}

        {screen === 'urgent' && (
          <UrgentHelpScreen
            warnings={urgentWarnings}
            emergencyTerms={urgentTerms}
            isOutOfScopeEscalation={isOutOfScopeEscalation}
            caseSaved={urgentCaseSaved}
            onBack={() => handleNavigate('form')}
            onOpenDoctor={() => handleNavigate('doctor')}
          />
        )}

        {screen === 'saved' && (
          <CaseSavedScreen
            savedCase={lastSavedCase}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'prakriti' && (
          <PrakritiQuizScreen onNavigate={handleNavigate} />
        )}

        {screen === 'readings' && <MyReadingsScreen />}

        {screen === 'records' && (
          <MyRecordsScreen onNavigate={handleNavigate} />
        )}

        {screen === 'doctor' && (
          <DoctorDashboardScreen onNavigate={handleNavigate} />
        )}
      </Layout>
    </LanguageProvider>
  )
}

export default App
