# Formulários (app-kit)

Tipos: `UseFormWithDraftOptions`, `FormActionsProps`, `FormBodyProps`, adapters, `RHFFieldArrayProps` — ver `@cristian-israel/ilumea_app_kit`.  
Config agente: `packages/app-kit/src/form/.config.md`. Índice: [docs/README.md](../README.md).  
Superfícies aninhadas: [tokens/superficies-e-tema.md](../tokens/superficies-e-tema.md).

## Camadas

| Peça | Papel |
|---|---|
| `FormBody` / `FormFieldSlot` | Grid (`cols` 1–3) — agnóstico de host; `colSpan` para largura cheia |
| `FormActions` | Cancelar · Limpar · Submit, numa fileira só, na extrema direita |
| Adapters | `FormModalLayout`, `FormSheetLayout`, `FormDrawerLayout`, `FormPageShell` |
| `useFormWithDraft` | RHF + rascunho Zustand (`draft` default `true`) |
| `RHF*` | Wrappers dos controles `@cristian-israel/ilumea_ui` |
| `RHFArrayInput` | Lista de escalares (`string[]` / `number[]`) — chips ou list |
| `RHFFieldArray` | Lista de objetos — casca add/reorder/remove + render prop da linha |

O host (modal/sheet/…) **não** traz botões de gerenciamento. Só o adapter embute `FormActions`.

## Anel de foco

Botão usa `ring-2` e `ring-offset-2` (4px para fora). Input usa só `ring-2` (2px). O miolo rolável do modal, do sheet e do drawer reserva esses 4px (`p-1 -m-1`): o anel cabe no overflow e a margem negativa não aumenta o layout. A fileira `FormActions` usa o mesmo respiro. O scroll interno de campos no sheet e no drawer usa `p-1`.

Não tire esse padding para “colar” o conteúdo na borda. O anel do Criar, Salvar, Limpar e Cancelar corta. A fileira fica na extrema direita; a ação principal é o último botão. O mesmo vale para modal, card e alerta: [ui/base.md](../ui/base.md#ações-à-direita).

## Listas no formulário

| Precisa de | Peça | Camada |
| --- | --- | --- |
| `string[]` / `number[]` (tags, IDs) | `ArrayInput` → `RHFArrayInput` | ui / app-kit |
| Array de objetos (defs `chave`/`rótulo`/…, itens compostos) | `RHFFieldArray` | app-kit |

### `RHFFieldArray`

- Props principais: `control`, `name`, `title`, `description?`, `addLabel`, `defaultItem`, `itemLabel?` (só `aria-label`), `emptyMessage?`, `reorderable?` (default `true`), `disabled?`, `children({ index, path, id })`.
- Reordenar: **grip** (arrastar). Teclado: `↑`/`↓` no handle. Sem botões de seta na UI.
- Linha em repouso: `bg-surface-inset` (pai modal/página = `card`). Arraste: sobe para `bg-card` + sombra; alvo: `border-ring` + `bg-muted`. Motion: `--duration-fast` / `--ease-out`; `motion-reduce` sem scale.
- O miolo da linha (inputs) fica no consumidor — o kit não conhece domínio.

Demo: playground **Formulários** (campo “Campos”) e **Componentes → Formulário → ArrayInput**.

## Draft

- `draft: true` (padrão): store por `formId`; `draftMode: 'cache' | 'persist'`
- `draft: false`: só `useForm` + `clearAll` = reset
- `draftKey` (default = `formId`): chave estável para preferências; em edit com id na chave, passe a base sem o id
- Limpar no submit — resolução: override do usuário (`clearDraftOnSubmitByForm[draftKey]`) → `clearDraftOnSubmitDefault` do form → preferência global `clearDraftOnSubmit` (padrão `true`)
- Filtros: `clearDraftOnSubmitDefault: false` (mantém após Aplicar, independente do global). Alias legado: `clearDraftOnSubmit`
- Catálogo em Preferências: explícito do projeto via `<PreferencesPanel draftForms={...} />` (`DraftFormPreferenceItem[]`, com `label` e `permission?` opcional) — o `app-kit` não descobre nem grava catálogo automático
- Create / filtro: `persist`; edit populado: `cache`
- Hidratação fora do modal (ex.: badge de filtros ativos + `Recarregar` após F5 sem autoload): use `readPersistedDraft(formId, schema?)`, `hydratePersistedFilter({ formId, emptyFilter, schema })`, `useDraftData` ou `useDraftStoreMethods` exportados por `@cristian-israel/ilumea_app_kit` — nunca leia `localStorage` manualmente nos projetos consumidores

## Create vs edit

- Labels via `mode: 'create' | 'edit'` ou `submitLabel`
- Limpar chama `clearAll()` do hook — `clearAll` reseta o form para `defaultValues` e zera o rascunho
- **Filtros:** `defaultValues` deve ser o empty do schema (`emptyFilter()` / campos vazios). Não passe o filtro já aplicado da página como `defaultValues`; senão o Limpar “não limpa” visualmente (volta ao aplicado). Os valores aplicados voltam pelo rascunho (`clearDraftOnSubmitDefault: false`) ao reabrir o modal.
- **Badge “Filtrar”:** a contagem é do host (produto). Compare com o empty (`countAppliedFilterFields` no giga-tools) ou omita arrays multi-select vazios na serialização (CRM). O Ilumea só exibe o número em `extras[].badge`.

## Controles booleanos

- Valor ligado/desligado: **`Switch`** / **`RHFSwitch`** (padrão).
- `Checkbox` só para seleção múltipla de opções em listas/filtros — não use para um único boolean de formulário.
- Detalhe e contraste com Radio/ToggleGroup: [`docs/ui/switch.md`](../ui/switch.md).
