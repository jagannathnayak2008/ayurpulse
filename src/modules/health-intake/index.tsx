import { ALL_USER_ROLES, type AppModule } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { CaseSavedScreen } from '../../features/intake/CaseSavedScreen'
import { PatientFormScreen } from '../../features/intake/PatientFormScreen'

function HealthIntakeView() {
  const { submitCase, openUrgent, escalateEmergencyText } = useModuleRuntime()
  return (
    <PatientFormScreen
      onSubmitCase={submitCase}
      onOpenUrgent={openUrgent}
      onEscalateEmergencyText={escalateEmergencyText}
    />
  )
}

function CaseSavedView() {
  const { lastSavedCase, navigate } = useModuleRuntime()
  return <CaseSavedScreen savedCase={lastSavedCase} onNavigate={navigate} />
}

export const healthIntakeModule: AppModule = {
  id: 'health-intake',
  route: 'form',
  labelKey: 'nav.form',
  section: 'health',
  roles: ['patient', 'health_worker', 'admin'],
  tone: 'health',
  element: <HealthIntakeView />,
}

export const caseSavedModule: AppModule = {
  id: 'case-saved',
  route: 'saved',
  labelKey: 'saved.title',
  section: 'health',
  roles: ALL_USER_ROLES,
  tone: 'health',
  showInNav: false,
  element: <CaseSavedView />,
}
