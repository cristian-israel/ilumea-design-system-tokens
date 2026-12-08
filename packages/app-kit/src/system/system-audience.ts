import type { MultiSelectOption } from '@cristian-israel/ilumea_ui'

/** Opções de público (value = id IXC). O kit não busca — o host passa. */
export type SystemAudienceOptions = {
  cargos?: MultiSelectOption<number>[]
  setores?: MultiSelectOption<number>[]
  users?: MultiSelectOption<number>[]
}

export type SystemAudienceIds = {
  cargoIds?: number[]
  setorIds?: number[]
  userIds?: number[]
}

function labelFor(
  id: number,
  options: MultiSelectOption<number>[] | undefined,
  fallbackPrefix: string,
) {
  const found = options?.find((option) => Number(option.value) === id)
  return found?.label ?? `${fallbackPrefix} #${id}`
}

/** Legenda legível do público; fallback `#id` se faltar label. */
export function formatSystemAudienceCaption(
  item: SystemAudienceIds,
  options?: SystemAudienceOptions | null,
): string {
  const parts: string[] = []
  if (item.cargoIds?.length) {
    parts.push(
      `Cargos ${item.cargoIds.map((id) => labelFor(id, options?.cargos, 'Cargo')).join(', ')}`,
    )
  }
  if (item.setorIds?.length) {
    parts.push(
      `Setores ${item.setorIds.map((id) => labelFor(id, options?.setores, 'Setor')).join(', ')}`,
    )
  }
  if (item.userIds?.length) {
    parts.push(
      `Usuários ${item.userIds.map((id) => labelFor(id, options?.users, 'Usuário')).join(', ')}`,
    )
  }
  return parts.length > 0 ? parts.join(' · ') : ''
}
