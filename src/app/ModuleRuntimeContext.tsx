import { createContext, useContext, type ReactNode } from 'react'
import type { ModuleRuntimeValue } from './moduleTypes'

const ModuleRuntimeContext = createContext<ModuleRuntimeValue | null>(null)

export function ModuleRuntimeProvider({
  value,
  children,
}: {
  value: ModuleRuntimeValue
  children: ReactNode
}) {
  return (
    <ModuleRuntimeContext.Provider value={value}>
      {children}
    </ModuleRuntimeContext.Provider>
  )
}

export function useModuleRuntime(): ModuleRuntimeValue {
  const ctx = useContext(ModuleRuntimeContext)
  if (!ctx) {
    throw new Error('useModuleRuntime must be used inside ModuleRuntimeProvider')
  }
  return ctx
}
