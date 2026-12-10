import { Rating } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

export type RHFRatingProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  max?: number
  required?: boolean
  disabled?: boolean
  allowClear?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function RHFRating<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  max,
  required,
  disabled,
  allowClear,
  size,
  className,
}: RHFRatingProps<T>) {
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
            <Rating
              id={id}
              value={typeof field.value === 'number' ? field.value : 0}
              onChange={field.onChange}
              max={max}
              disabled={disabled}
              allowClear={allowClear}
              size={size}
              ariaLabel={label}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
