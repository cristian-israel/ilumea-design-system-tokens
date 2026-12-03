import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'

import type {
  PermissionCheck,
  PermissionMode,
  PermissionRequirement,
  PermissionsContextValue,
} from './types'

const PermissionsContext = createContext<PermissionsContextValue | null>(null)

export function evaluatePermission(
  can: PermissionCheck,
  requirement: PermissionRequirement | null | undefined,
  mode: PermissionMode = 'all',
): boolean {
  if (!requirement) return true
  const list = typeof requirement === 'string' ? [requirement] : requirement
  if (list.length === 0) return true
  return mode === 'any' ? list.some((perm) => can(perm)) : list.every((perm) => can(perm))
}

export type PermissionsProviderProps = {
  /** Função de checagem injetada pela aplicação (sem acoplar formato de roles/JWT). */
  can: PermissionCheck
  children: ReactNode
}

export function PermissionsProvider({ can, children }: PermissionsProviderProps) {
  const hasPermission = useCallback(
    (requirement: PermissionRequirement, mode: PermissionMode = 'all') =>
      evaluatePermission(can, requirement, mode),
    [can],
  )

  const value = useMemo<PermissionsContextValue>(
    () => ({ can, hasPermission }),
    [can, hasPermission],
  )

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>
}

export function useOptionalPermissions(): PermissionsContextValue | null {
  return useContext(PermissionsContext)
}

export function usePermissions(): PermissionsContextValue {
  const ctx = useContext(PermissionsContext)
  if (!ctx) {
    throw new Error('usePermissions deve ser usado dentro de <PermissionsProvider>.')
  }
  return ctx
}
