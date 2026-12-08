import type { Control, FieldValues, Path } from 'react-hook-form'

import { FormFieldSlot } from '../form/form-body'
import { RHFMultiSelect } from '../form/rhf-multi-select'
import type { SystemAudienceOptions } from './system-audience'

type AudienceFieldNames = {
  cargoIds: string
  setorIds: string
  userIds: string
}

type SystemAudienceFieldsProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  names?: AudienceFieldNames
  options?: SystemAudienceOptions | null
  hint?: string
  /** Em layout de 1 coluna, empilha tudo. */
  stacked?: boolean
}

const DEFAULT_NAMES: AudienceFieldNames = {
  cargoIds: 'cargoIds',
  setorIds: 'setorIds',
  userIds: 'userIds',
}

/** Só renderiza quando o host passou options (sem chips de ID cru). */
export function SystemAudienceFields<T extends FieldValues>({
  formId,
  control,
  names = DEFAULT_NAMES,
  options,
  hint = 'Sem cargo, setor ou usuário, o aviso vale para todo mundo.',
  stacked = false,
}: SystemAudienceFieldsProps<T>) {
  if (!options) return null

  const cargoOptions = options.cargos ?? []
  const setorOptions = options.setores ?? []
  const userOptions = options.users ?? []
  if (cargoOptions.length + setorOptions.length + userOptions.length === 0) return null

  return (
    <>
      <FormFieldSlot colSpan={stacked ? 1 : 2}>
        <p className="text-caption text-muted-foreground">{hint}</p>
      </FormFieldSlot>
      {cargoOptions.length > 0 ? (
        <RHFMultiSelect<T, number>
          formId={formId}
          control={control}
          name={names.cargoIds as Path<T>}
          label="Cargos"
          options={cargoOptions}
          placeholder="Todos os cargos"
          showSelected
        />
      ) : null}
      {setorOptions.length > 0 ? (
        <RHFMultiSelect<T, number>
          formId={formId}
          control={control}
          name={names.setorIds as Path<T>}
          label="Setores"
          options={setorOptions}
          placeholder="Todos os setores"
          showSelected
        />
      ) : null}
      {userOptions.length > 0 ? (
        <FormFieldSlot colSpan={stacked ? 1 : 2}>
          <RHFMultiSelect<T, number>
            formId={formId}
            control={control}
            name={names.userIds as Path<T>}
            label="Usuários"
            options={userOptions}
            placeholder="Todos os usuários"
            showSelected
          />
        </FormFieldSlot>
      ) : null}
    </>
  )
}
