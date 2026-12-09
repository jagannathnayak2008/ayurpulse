import type { AppModule, UserRole } from './moduleTypes'
import { doctorDashboardModule } from '../modules/doctor-dashboard'
import { caseSavedModule, healthIntakeModule } from '../modules/health-intake'
import { landingModule } from '../modules/landing'
import { myRecordsModule } from '../modules/my-records'
import {
  adminModule,
  buyerModule,
  farmerModule,
  healthWorkerModule,
  pharmacyModule,
} from '../modules/planned-preview'
import { prakritiModule } from '../modules/prakriti'
import { readingsModule } from '../modules/readings'
import { urgentHelpModule } from '../modules/urgent-help'

export const APP_MODULES: readonly AppModule[] = [
  landingModule,
  healthIntakeModule,
  prakritiModule,
  readingsModule,
  myRecordsModule,
  doctorDashboardModule,
  pharmacyModule,
  farmerModule,
  buyerModule,
  healthWorkerModule,
  adminModule,
  caseSavedModule,
  urgentHelpModule,
]

export function getModulesForRole(
  role: UserRole,
  isDemoMode: boolean
): AppModule[] {
  if (!isDemoMode) {
    return APP_MODULES.filter((mod) => !mod.isPlanned)
  }
  return APP_MODULES.filter((mod) => mod.roles.includes(role))
}

export function getDefaultRouteForRole(
  role: UserRole,
  isDemoMode: boolean
): string {
  const allowed = getModulesForRole(role, isDemoMode).filter(
    (mod) => mod.showInNav !== false
  )
  if (role === 'pharmacy') {
    return allowed.find((m) => m.route === 'pharmacy')?.route ?? allowed[0]?.route ?? 'landing'
  }
  if (role === 'farmer') {
    return allowed.find((m) => m.route === 'agri')?.route ?? allowed[0]?.route ?? 'landing'
  }
  if (role === 'buyer') {
    return allowed.find((m) => m.route === 'marketplace')?.route ?? allowed[0]?.route ?? 'landing'
  }
  if (role === 'health_worker') {
    return allowed.find((m) => m.route === 'field-queue')?.route ?? allowed[0]?.route ?? 'landing'
  }
  if (role === 'admin') {
    return allowed.find((m) => m.route === 'admin')?.route ?? allowed[0]?.route ?? 'landing'
  }
  return allowed[0]?.route ?? 'landing'
}
