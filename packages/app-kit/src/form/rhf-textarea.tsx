import { Textarea } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RHFTextareaProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  description?: string
  maxLength?: number
  className?: string
}

export function RHFTextarea<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  required,
  disabled,
  placeholder,
  description,
  maxLength,
  className,
}: RHFTextareaProps<T>) {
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
            <Textarea
              id={id}
              placeholder={placeholder}
              disabled={disabled}
              maxLength={maxLength}
              {...field}
              value={field.value ?? ''}
            />
          </FormControl>
          {description ? <FormDescription>{description}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
