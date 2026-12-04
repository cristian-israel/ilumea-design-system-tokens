import { MultiSelect, type MultiSelectOption } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RHFMultiSelectProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  options: MultiSelectOption[]
  required?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function RHFMultiSelect<T extends FieldValues>({
  formId: _formId,
  control,
  name,
  label,
  options,
  required,
  disabled,
  placeholder,
  className,
}: RHFMultiSelectProps<T>) {
  void _formId
  return (
    <FormField
      control={control}
      name={name}
      disabled={disabled}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel>
            {label}
            {required ? <span className="text-destructive"> *</span> : null}
          </FormLabel>
          <FormControl>
            <MultiSelect
              options={options}
              value={
                Array.isArray(field.value)
                  ? field.value
                  : typeof field.value === 'string' && field.value
                    ? [field.value]
                    : []
              }
              onChange={(next) => field.onChange(next)}
              disabled={disabled}
              placeholder={placeholder}
              className="w-full"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
