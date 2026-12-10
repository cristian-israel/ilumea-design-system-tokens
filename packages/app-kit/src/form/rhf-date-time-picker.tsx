import { DateTimePicker } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

export type RHFDateTimePickerProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  allowClear?: boolean
  className?: string
}

export function RHFDateTimePicker<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  required,
  disabled,
  placeholder,
  allowClear,
  className,
}: RHFDateTimePickerProps<T>) {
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
            <DateTimePicker
              id={id}
              value={field.value ?? undefined}
              onChange={field.onChange}
              disabled={disabled}
              placeholder={placeholder}
              allowClear={allowClear}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
