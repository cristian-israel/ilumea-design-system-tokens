import type { ReactNode } from 'react'

import { evaluatePermission, useOptionalPermissions } from './permissions-provider'
import type { PermissionCheck, PermissionMode, PermissionRequirement } from './types'

export type CanProps = {
  /** Permissão única ou lista de permissões exigidas. */
  permission: PermissionRequirement
  /** `'all'` exige todas (padrão); `'any'` exige ao menos uma. */
  mode?: PermissionMode
  /** Sobrescreve o `can` do `PermissionsProvider`. */
  can?: PermissionCheck
  /** Elemento alternativo quando sem permissão (default: `null`). */
  fallback?: ReactNode
  children: ReactNode
}

const denyAll: PermissionCheck = () => false

/** Guarda declarativa para ações e blocos de UI dentro de uma tela. */
export function Can({
  permission,
  mode = 'all',
  can,
  fallback = null,
  children,
}: CanProps) {
  const ctx = useOptionalPermissions()
  const check = can ?? ctx?.can ?? denyAll
  const allowed = evaluatePermission(check, permission, mode)
  return <>{allowed ? children : fallback}</>
}
