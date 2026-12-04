import { Label, RadioGroup, RadioGroupItem } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RadioOption = { label: string; value: string }

type RHFRadioGroupProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  options: RadioOption[]
  required?: boolean
  disabled?: boolean
  className?: string
}

export function RHFRadioGroup<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  options,
  required,
  disabled,
  className,
}: RHFRadioGroupProps<T>) {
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
            <RadioGroup
              value={field.value ?? ''}
              onValueChange={field.onChange}
              disabled={disabled}
              className="gap-2"
            >
              {options.map((option) => {
                const id = `${formId}-${String(name)}-${option.value}`
                return (
                  <div key={option.value} className="flex items-center gap-2">
                    <RadioGroupItem value={option.value} id={id} />
                    <Label htmlFor={id} className="font-normal">
                      {option.label}
                    </Label>
                  </div>
                )
              })}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
