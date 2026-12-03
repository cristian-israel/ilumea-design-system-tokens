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

Demais (Dialog, Sheet, Tabs, ContextMenu…) usam `ComponentProps` do primitivo Radix no arquivo; configs de overlay: `ModalConfig`, `SheetConfig`, `DrawerConfig`, `AlertConfig`.

## Escala visual

Só tokens: `text-caption|body|label|title|display`, cores semânticas, `h-control-*`. Ver `DESIGN.md` e `.cursor/rules/identidade.mdc`.

Boolean de formulário → [switch.md](./switch.md). Select → [select.md](./select.md).

## Barra flutuante (`FloatingBar` + `FloatingSegmentedControl`)

`FloatingBar` usa `sticky bottom-4` + `mt-auto pt-4` relativo ao container rolável (`PageContainer` em `@ilumea/app-kit` usa `flex min-h-full flex-col`), ficando centralizada na área de conteúdo (com sidebar aberta ou recolhida), ancorada na base em páginas curtas e sem cobrir o fim da rolagem em páginas longas. `FloatingSegmentedControl` reutiliza `ToggleGroup` e `Badge` com navegação por teclado e `aria-label` obrigatório.

## Tema e transição (`usePreferencesStore`)

A troca entre tema claro e escuro (`setPreferences({ mode }, { transitionOrigin })`) usa a **View Transitions API** para revelar o novo tema em círculo a partir do botão clicado nos dois sentidos (`1000ms`, `cubic-bezier(0.4, 0, 0.2, 1)`). Se `transitionOrigin` não for passado, a origem é inferida de `document.activeElement` (com fallback para o centro da viewport). Sem suporte à API, com `prefers-reduced-motion: reduce` ou quando o tema resolvido não muda, a troca é direta.

Para evitar piscar antes da primeira pintura, o store lê `localStorage` e aplica `.dark` na inicialização, e o pacote exporta `THEME_INIT_SCRIPT` (usando `PREFERENCES_STORAGE_KEY`) para ser inserido como `<script>` bloqueante no `<head>` do `index.html` dos apps. Ao sobrescrever tokens só do tema claro em um app (ex.: `--sidebar` e `--sidebar-border`), use `:root:not(.dark)` para não vencer `.dark` do `@ilumea/tokens` na cascata.
