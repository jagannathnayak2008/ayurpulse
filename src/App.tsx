import { useState } from 'react'
import { Layout } from './components/Layout'
import { DoctorDashboardScreen } from './features/doctor/DoctorDashboardScreen'
import { UrgentHelpScreen } from './features/emergency/UrgentHelpScreen'
import { CaseSavedScreen } from './features/intake/CaseSavedScreen'
import { PatientFormScreen } from './features/intake/PatientFormScreen'
import { LandingScreen } from './features/landing/LandingScreen'
import { MyRecordsScreen } from './features/records/MyRecordsScreen'
import {
  addDemoReply,
  getCases,
  getCasesForDoctor,
  saveCase,
} from './services/caseStorage'
import { IntakeCase, NewCaseInput, ScreenId, WarningKey } from './types/case'

export function App() {
  const [screen, setScreen] = useState<ScreenId>('landing')
  const [cases, setCases] = useState<IntakeCase[]>(() => getCases())
  const [lastSavedCase, setLastSavedCase] = useState<IntakeCase | null>(null)
  const [urgentWarnings, setUrgentWarnings] = useState<WarningKey[]>([])
  const [urgentCaseSaved, setUrgentCaseSaved] = useState(false)

  const refreshCases = () => {
    setCases(getCases())
  }

  const handleNavigate = (nextScreen: ScreenId) => {
    refreshCases()
    setScreen(nextScreen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmitCase = (input: NewCaseInput) => {
    const created = saveCase(input)
    refreshCases()

    if (created.isUrgent) {
      setUrgentWarnings(created.warnings)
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
    setUrgentCaseSaved(caseSaved)
    setScreen('urgent')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddReply = (caseId: string, replyText: string) => {
    addDemoReply(caseId, replyText)
    refreshCases()
  }

  const doctorCases = getCasesForDoctor()

  return (
    <Layout currentScreen={screen} onNavigate={handleNavigate}>
      {screen === 'landing' && (
        <LandingScreen onNavigate={handleNavigate} caseCount={cases.length} />
      )}

      {screen === 'form' && (
        <PatientFormScreen
          onSubmitCase={handleSubmitCase}
          onOpenUrgent={handleOpenUrgent}
        />
      )}

      {screen === 'urgent' && (
        <UrgentHelpScreen
          warnings={urgentWarnings}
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

      {screen === 'records' && (
        <MyRecordsScreen cases={cases} onNavigate={handleNavigate} />
      )}

      {screen === 'doctor' && (
        <DoctorDashboardScreen
          cases={doctorCases}
          onAddReply={handleAddReply}
          onNavigate={handleNavigate}
        />
      )}
    </Layout>
  )
}

export default App
