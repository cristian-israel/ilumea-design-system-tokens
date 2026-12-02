# Formulários (app-kit)

Tipos: `UseFormWithDraftOptions`, `FormActionsProps`, `FormBodyProps`, adapters — ver `@ilumea/app-kit`.  
Config agente: `packages/app-kit/src/form/.config.md`. Índice: [docs/README.md](../README.md).

## Camadas

| Peça | Papel |
|---|---|
| `FormBody` / `FormFieldSlot` | Grid (`cols` 1–3) — agnóstico de host |
| `FormActions` | Cancelar · Limpar · Submit (única fileira) |
| Adapters | `FormModalLayout`, `FormSheetLayout`, `FormDrawerLayout`, `FormPageShell` |
| `useFormWithDraft` | RHF + rascunho Zustand (`draft` default `true`) |
| `RHF*` | Wrappers dos controles `@ilumea/ui` |

O host (modal/sheet/…) **não** traz botões de gerenciamento. Só o adapter embute `FormActions`.

## Draft

- `draft: true` (padrão): store por `formId`; `draftMode: 'cache' | 'persist'`
- `draft: false`: só `useForm` + `clearAll` = reset
- Preferência `clearDraftOnSubmit` (padrão `true`): limpa rascunho e volta aos defaults no submit válido; `false` mantém valores
- Create / filtro: `persist`; edit populado: `cache`

## Create vs edit

- Labels via `mode: 'create' | 'edit'` ou `submitLabel`
- Limpar chama `clearAll()` do hook

## Controles booleanos

- Valor ligado/desligado: **`Switch`** / **`RHFSwitch`** (padrão).
- `Checkbox` só para seleção múltipla de opções em listas/filtros — não use para um único boolean de formulário.
- Detalhe e contraste com Radio/ToggleGroup: [`docs/ui/switch.md`](../ui/switch.md).
