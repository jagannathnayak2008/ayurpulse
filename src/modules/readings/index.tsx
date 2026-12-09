import type { AppModule } from '../../app/moduleTypes'
import { MyReadingsScreen } from '../../features/readings/MyReadingsScreen'

export const readingsModule: AppModule = {
  id: 'readings',
  route: 'readings',
  labelKey: 'nav.readings',
  section: 'health',
  roles: ['patient', 'health_worker', 'admin'],
  tone: 'health',
  element: <MyReadingsScreen />,
}
