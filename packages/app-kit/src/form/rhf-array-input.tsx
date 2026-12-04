import { ArrayInput, type ArrayInputVariant } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

export type RHFArrayInputProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  valueType?: 'text' | 'number'
  variant?: ArrayInputVariant
  allowDuplicates?: boolean
  splitOnComma?: boolean
  reorderable?: boolean
  required?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function RHFArrayInput<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  valueType = 'text',
  variant = 'chips',
  allowDuplicates = false,
  splitOnComma = true,
  reorderable = false,
  required,
  disabled,
  placeholder,
  className,
}: RHFArrayInputProps<T>) {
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
            {valueType === 'number' ? (
              <ArrayInput
                id={id}
                valueType="number"
                variant={variant}
                allowDuplicates={allowDuplicates}
                splitOnComma={splitOnComma}
                reorderable={reorderable}
                placeholder={placeholder}
                disabled={disabled}
                value={Array.isArray(field.value) ? (field.value as number[]) : []}
                onChange={field.onChange}
              />
            ) : (
              <ArrayInput
                id={id}
                valueType="text"
                variant={variant}
                allowDuplicates={allowDuplicates}
                splitOnComma={splitOnComma}
                reorderable={reorderable}
                placeholder={placeholder}
                disabled={disabled}
                value={Array.isArray(field.value) ? (field.value as string[]) : []}
                onChange={field.onChange}
              />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

