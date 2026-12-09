import type { AppModule } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { PrakritiQuizScreen } from '../../features/prakriti/PrakritiQuizScreen'

function PrakritiView() {
  const { navigate } = useModuleRuntime()
  return <PrakritiQuizScreen onNavigate={navigate} />
}

export const prakritiModule: AppModule = {
  id: 'prakriti',
  route: 'prakriti',
  labelKey: 'nav.prakriti',
  section: 'health',
  roles: ['patient', 'admin'],
  tone: 'health',
  element: <PrakritiView />,
}
