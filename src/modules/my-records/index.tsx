import type { AppModule } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { MyRecordsScreen } from '../../features/records/MyRecordsScreen'

function MyRecordsView() {
  const { navigate } = useModuleRuntime()
  return <MyRecordsScreen onNavigate={navigate} />
}

export const myRecordsModule: AppModule = {
  id: 'my-records',
  route: 'records',
  labelKey: 'nav.records',
  section: 'health',
  roles: ['patient', 'admin'],
  tone: 'health',
  element: <MyRecordsView />,
}
