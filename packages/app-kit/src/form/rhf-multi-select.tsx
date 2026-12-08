import { MultiSelect, type MultiSelectOption } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RHFMultiSelectProps<T extends FieldValues, V extends string | number = string> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  options: MultiSelectOption<V>[]
  required?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
  /** Mostra chips das opções selecionadas abaixo do gatilho. Padrão: false. */
  showSelected?: boolean
}

export function RHFMultiSelect<T extends FieldValues, V extends string | number = string>({
  formId: _formId,
  control,
  name,
  label,
  options,
  required,
  disabled,
  placeholder,
  className,
  showSelected = false,
}: RHFMultiSelectProps<T, V>) {
  void _formId
  return (
    <FormField
      control={control}
      name={name}
      disabled={disabled}
      render={({ field }) => {
        const raw = field.value
        const value = (
          Array.isArray(raw)
            ? raw
            : typeof raw === 'string' || typeof raw === 'number'
              ? [raw]
              : []
        ) as V[]

        return (
          <FormItem className={className}>
            <FormLabel>
              {label}
              {required ? <span className="text-destructive"> *</span> : null}
            </FormLabel>
            <FormControl>
              <MultiSelect<V>
                options={options}
                value={value}
                onChange={(next) => field.onChange(next)}
                disabled={disabled}
                placeholder={placeholder}
                showSelected={showSelected}
                className="w-full"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}
