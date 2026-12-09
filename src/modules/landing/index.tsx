import type { AppModule } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { LandingScreen } from '../../features/landing/LandingScreen'

function LandingModuleView() {
  const { navigate } = useModuleRuntime()
  return <LandingScreen onNavigate={navigate} />
}

export const landingModule: AppModule = {
  id: 'landing',
  route: 'landing',
  labelKey: 'nav.landing',
  section: 'health',
  roles: ['patient', 'health_worker', 'pharmacy', 'farmer', 'buyer', 'admin'],
  tone: 'health',
  element: <LandingModuleView />,
}
