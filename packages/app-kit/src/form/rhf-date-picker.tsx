import { DatePicker } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RHFDatePickerProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function RHFDatePicker<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  required,
  disabled,
  placeholder,
  className,
}: RHFDatePickerProps<T>) {
  const id = `${formId}-${String(name)}`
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
            <DatePicker
              id={id}
              value={field.value ?? undefined}
              onChange={field.onChange}
              disabled={disabled}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
