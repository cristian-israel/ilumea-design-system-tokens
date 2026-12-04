import { SingleSelect, type SingleSelectOption } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RHFSingleSelectProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  options: SingleSelectOption[]
  required?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function RHFSingleSelect<T extends FieldValues>({
  formId: _formId,
  control,
  name,
  label,
  options,
  required,
  disabled,
  placeholder,
  className,
}: RHFSingleSelectProps<T>) {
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
            <SingleSelect
              options={options}
              value={field.value ?? null}
              onChange={field.onChange}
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
