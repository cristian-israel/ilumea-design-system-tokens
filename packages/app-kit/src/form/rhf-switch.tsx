import { Switch } from '@cristian-israel/ilumea_ui'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './form-field'

type RHFSwitchProps<T extends FieldValues> = {
  formId: string
  control: Control<T>
  name: FieldPath<T>
  label: string
  required?: boolean
  disabled?: boolean
  className?: string
}

export function RHFSwitch<T extends FieldValues>({
  formId,
  control,
  name,
  label,
  required,
  disabled,
  className,
}: RHFSwitchProps<T>) {
  const id = `${formId}-${String(name)}`
  return (
    <FormField
      control={control}
      name={name}
      disabled={disabled}
      render={({ field }) => (
        <FormItem className={className}>
          <div className="flex items-center gap-2">
            <FormControl>
              <Switch
                id={id}
                checked={!!field.value}
                disabled={disabled}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel htmlFor={id} className="font-normal">
              {label}
              {required ? <span className="text-destructive"> *</span> : null}
            </FormLabel>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
