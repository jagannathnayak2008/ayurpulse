import { ALL_USER_ROLES, type AppModule } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { UrgentHelpScreen } from '../../features/emergency/UrgentHelpScreen'

function UrgentHelpView() {
  const {
    urgentWarnings,
    urgentTerms,
    isOutOfScopeEscalation,
    urgentCaseSaved,
    backFromUrgent,
    navigate,
  } = useModuleRuntime()

  return (
    <UrgentHelpScreen
      warnings={urgentWarnings}
      emergencyTerms={urgentTerms}
      isOutOfScopeEscalation={isOutOfScopeEscalation}
      caseSaved={urgentCaseSaved}
      onBack={backFromUrgent}
      onOpenDoctor={() => navigate('doctor')}
    />
  )
}

export const urgentHelpModule: AppModule = {
  id: 'urgent-help',
  route: 'urgent',
  labelKey: 'urgent.title',
  section: 'health',
  roles: ALL_USER_ROLES,
  tone: 'health',
  showInNav: false,
  element: <UrgentHelpView />,
}
