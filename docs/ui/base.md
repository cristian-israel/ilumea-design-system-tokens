# Componentes base (`@ilumea/ui`)

Peças tipadas exportadas pelo `packages/ui/src/index.ts`. Variantes e estados: Storybook `UI/*` (toolbar Tema light/dark).

## Props nomeadas

| Componente | Tipo |
|---|---|
| Button | `ButtonProps` (+ `buttonVariants`) |
| Badge | `BadgeProps` (+ `badgeVariants`) |
| Input | `InputProps` |
| Textarea | `TextareaProps` |
| Label | `LabelProps` |
| FieldError | `FieldErrorProps` |
| Card… | `CardProps`, `CardHeaderProps`, `CardTitleProps`, `CardDescriptionProps`, `CardContentProps` |
| Checkbox | `CheckboxProps` |
| Switch | `SwitchProps` |
| SingleSelect | `SingleSelectProps`, `SingleSelectOption` |
| MultiSelect | `MultiSelectProps`, `MultiSelectOption` |
| DatePicker | `DatePickerProps` |
| Calendar | `CalendarProps` |

Demais (Dialog, Sheet, Tabs…) usam `ComponentProps` do primitivo Radix no arquivo; configs de overlay: `ModalConfig`, `SheetConfig`, `DrawerConfig`, `AlertConfig`.

## Escala visual

Só tokens: `text-caption|body|label|title|display`, cores semânticas, `h-control-*`. Ver `DESIGN.md` e `.cursor/rules/identidade.mdc`.

Boolean de formulário → [switch.md](./switch.md). Select → [select.md](./select.md).
