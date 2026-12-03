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
| FloatingBar | `FloatingBarProps` |
| FloatingSegmentedControl | `FloatingSegmentedControlProps`, `FloatingSegmentedOption` |

Demais (Dialog, Sheet, Tabs…) usam `ComponentProps` do primitivo Radix no arquivo; configs de overlay: `ModalConfig`, `SheetConfig`, `DrawerConfig`, `AlertConfig`.

## Escala visual

Só tokens: `text-caption|body|label|title|display`, cores semânticas, `h-control-*`. Ver `DESIGN.md` e `.cursor/rules/identidade.mdc`.

Boolean de formulário → [switch.md](./switch.md). Select → [select.md](./select.md).

## Barra flutuante (`FloatingBar` + `FloatingSegmentedControl`)

`FloatingBar` usa `sticky bottom-4` + `mt-auto pt-4` relativo ao container rolável (`PageContainer` em `@ilumea/app-kit` usa `flex min-h-full flex-col`), ficando centralizada na área de conteúdo (com sidebar aberta ou recolhida), ancorada na base em páginas curtas e sem cobrir o fim da rolagem em páginas longas. `FloatingSegmentedControl` reutiliza `ToggleGroup` e `Badge` com navegação por teclado e `aria-label` obrigatório.
