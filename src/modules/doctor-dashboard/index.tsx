import type { AppModule } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { DoctorDashboardScreen } from '../../features/doctor/DoctorDashboardScreen'

function DoctorDashboardView() {
  const { navigate } = useModuleRuntime()
  return <DoctorDashboardScreen onNavigate={navigate} />
}

export const doctorDashboardModule: AppModule = {
  id: 'doctor-dashboard',
  route: 'doctor',
  labelKey: 'nav.doctor',
  section: 'cases',
  roles: ['doctor', 'admin'],
  tone: 'health',
  element: <DoctorDashboardView />,
}
