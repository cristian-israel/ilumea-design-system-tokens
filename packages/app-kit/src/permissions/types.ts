export type PermissionCheck = (permission: string) => boolean

export type PermissionRequirement = string | readonly string[]

export type PermissionMode = 'all' | 'any'

export type PermissionsContextValue = {
  can: PermissionCheck
  hasPermission: (requirement: PermissionRequirement, mode?: PermissionMode) => boolean
}
