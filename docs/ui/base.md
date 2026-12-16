# Componentes base (`@cristian-israel/ilumea_ui`)

Peças tipadas exportadas pelo `packages/ui/src/index.ts`. Variantes e estados: Storybook `UI/*` (toolbar Tema light/dark).

## Props nomeadas

| Componente | Tipo |
|---|---|
| Button | `ButtonProps` (+ `buttonVariants`) |
| Badge | `BadgeProps` (+ `badgeVariants`) |
| CountBadge | `CountBadgeProps` — contagem no canto do botão (`relative` no pai); default primary; sino/caixa usam `variant="destructive"` |
| Input | `InputProps` |
| Attachment | `AttachmentProps`, `AttachmentState` |
| Textarea | `TextareaProps` |
| Label | `LabelProps` |
| FieldError | `FieldErrorProps` |
| Card… | `CardProps`, `CardHeaderProps`, `CardTitleProps`, `CardDescriptionProps`, `CardContentProps` |
| Empty… | `EmptyProps`, `EmptyHeaderProps`, `EmptyMediaProps`, `EmptyTitleProps`, `EmptyDescriptionProps`, `EmptyContentProps` (+ `emptyMediaVariants`: `default` \| `icon` \| `warning` \| `destructive`) |
| Checkbox | `CheckboxProps` |
| Switch | `SwitchProps` |
| SingleSelect | `SingleSelectProps`, `SingleSelectOption` |
| MultiSelect | `MultiSelectProps`, `MultiSelectOption` |
| DatePicker | `DatePickerProps` |
| Calendar | `CalendarProps` |
| ArrayInput | `ArrayInputProps`, `ArrayInputVariant` |
| FloatingBar | `FloatingBarProps` |
| FloatingSegmentedControl | `FloatingSegmentedControlProps`, `FloatingSegmentedOption` |
| Bubble… | `BubbleProps`, `BubbleGroupProps`, `BubbleContentProps`, `BubbleReactionsProps` ([mensagens.md](./mensagens.md)) |
| Message… | `MessageProps`, `MessageGroupProps`, `MessageAvatarProps`, `MessageContentProps`, `MessageHeaderProps`, `MessageFooterProps`, `MessageSystemProps` ([mensagens.md](./mensagens.md)) |
| MessageScroller… | `MessageScrollerProviderProps`, `MessageScrollerProps`, `MessageScrollerViewportProps`, `MessageScrollerContentProps`, `MessageScrollerItemProps`, `MessageScrollerButtonProps` ([mensagens.md](./mensagens.md)) |

Demais (Dialog, Sheet, Tabs, ContextMenu…) usam `ComponentProps` do primitivo Radix no arquivo; configs de overlay: `ModalConfig`, `SheetConfig`, `DrawerConfig`, `AlertConfig`.

## Ações à direita

A fileira de ação fica na extrema direita. Vale para formulário, modal, sheet, drawer, alerta, notice e card.

- A fileira usa `justify-end`. Um botão sozinho na linha usa `ml-auto`.
- A ação principal é o último item, à direita. Cancelar e as demais ficam antes.
- `FormActions`, `DialogFooter` e `AlertDialogFooter` já nascem assim.
- Exceção: ação que é o conteúdo (toolbar da tabela, controle no meio do campo), não o fecho da superfície.

## Escala visual

Só tokens: `text-caption|body|label|title|display`, cores semânticas (`background` / `card` / `surface-inset` / …), `h-control-*`. Ver `DESIGN.md`, [tokens/superficies-e-tema.md](../tokens/superficies-e-tema.md) e `.cursor/rules/identidade.mdc`.

Boolean de formulário → [switch.md](./switch.md). Select → [select.md](./select.md). Listas: escalares → `ArrayInput` / `RHFArrayInput`; objetos → `RHFFieldArray` ([form/contrato.md](../form/contrato.md)).

## Attachment

Chip de arquivo, no espírito do Attachment do shadcn. Mostra mídia, nome, metadado, estado e ações. Não envia o arquivo e não abre o seletor: o `input type="file"` fica escondido na tela.

`state`: `idle` (borda tracejada), `uploading`, `processing` (o título brilha; parado com `prefers-reduced-motion`), `error`, `done`. `size`: `default`, `sm`, `xs`. `orientation`: `horizontal` ou `vertical`. Vários chips numa faixa: `AttachmentGroup`.

`FileViewer` continua sendo quem abre e mostra o arquivo. O chip só representa o item na lista ou no formulário.

## ArrayInput

Lista controlada de `string[]` ou `number[]` (`chips` | `list`). Reorder opcional no modo `list` (setas). Wrapper RHF: `RHFArrayInput`. Demo: playground **Componentes → Formulário**; Storybook `UI/ArrayInput`.

## Barra flutuante (`FloatingBar` + `FloatingSegmentedControl`)

`FloatingBar` usa `sticky bottom-4` + `mt-auto pt-4` relativo ao container rolável (`PageContainer` em `@cristian-israel/ilumea_app_kit` usa `flex min-h-full flex-col`), ficando centralizada na área de conteúdo (com sidebar aberta ou recolhida), ancorada na base em páginas curtas e sem cobrir o fim da rolagem em páginas longas. `FloatingSegmentedControl` reutiliza `ToggleGroup` e `Badge` com navegação por teclado e `aria-label` obrigatório.

## Tema e transição (`usePreferencesStore`)

A troca entre tema claro e escuro (`setPreferences({ mode }, { transitionOrigin })`) usa a **View Transitions API** para revelar o novo tema em círculo a partir do botão clicado nos dois sentidos (`1000ms`, `cubic-bezier(0.4, 0, 0.2, 1)`). Se `transitionOrigin` não for passado, a origem é inferida de `document.activeElement` (com fallback para o centro da viewport). Sem suporte à API, com `prefers-reduced-motion: reduce` ou quando o tema resolvido não muda, a troca é direta.

Para evitar piscar antes da primeira pintura, o store lê `localStorage` e aplica `.dark` na inicialização, e o pacote exporta `THEME_INIT_SCRIPT` (usando `PREFERENCES_STORAGE_KEY`) para ser inserido como `<script>` bloqueante no `<head>` do `index.html` dos apps. Ao sobrescrever tokens só do tema claro em um app (ex.: `--sidebar` e `--sidebar-border`), use `:root:not(.dark)` para não vencer `.dark` do `@cristian-israel/ilumea_tokens` na cascata.

Primary de marca e sidebar tingida: [tokens/superficies-e-tema.md](../tokens/superficies-e-tema.md). Playground **Design** tem switch de paleta natural (sem marca).
