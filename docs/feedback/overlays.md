# Feedback e overlays

Mutação de negócio **não** vai para toast. Canais:

| Canal | Quando |
| --- | --- |
| `useActionDialog` | Criar / editar / excluir / salvar — pending → success/error |
| `useConfirmDialog` | “Tem certeza?” antes do `action.run` (`Promise<boolean>`) |
| `showAlert` | Aviso com conteúdo/ações livres (fila, dialog) |
| `showNotice` | Aviso em card, sem dialog. Um botão. Fila. Ver [Notice](#notice) |
| `toast` | Erro de carga, clipboard, login/logout leve, playground. Posição via preferências no desktop; no mobile sempre `top-center`. |
| File Viewer | Abrir prévia de arquivo(s) |

Nunca `toast.success` de “salvo / criado / removido” em produto.

Ações do modal, sheet, drawer, alerta e notice ficam na extrema direita da fileira. A principal é o último botão. Ver [ui/base.md](../ui/base.md#ações-à-direita).

## ActionDialog

```ts
const action = useActionDialog()

await action.run(
  { pending: 'Salvando…', success: 'Salvo' },
  async () => {
    await api(...)
    closeForm()
  },
)

// Validação local:
action.fail('Informe o nome')
```

Enquanto `action.busy`, modals do manager não dispensam (Esc / fora). Provider: `ActionDialogProvider` fora do `UIProvider`.

## Confirm

`useConfirmDialog` usa o **Alert manager** (`showAlert`) — não monte `AlertDialog` na página.

```ts
const { confirm, confirmHardDelete } = useConfirmDialog()

// Hard delete (sem restore):
const ok = await confirmHardDelete({
  title: 'Excluir ticket de plantão',
  context: 'Plantão de 2026-12-13 · R$ 2.600,72',
})
if (!ok) return
await action.run(...)

// Confirmação genérica (cancelar, reabrir, etc.):
const ok2 = await confirm({
  title: 'Cancelar ticket',
  description: 'O ticket ficará cancelado e não poderá mais ser alterado.',
  confirmLabel: 'Cancelar ticket',
  destructive: true,
})
```

Hard delete: sempre `confirmHardDelete` (ou `confirm` com texto de permanente + `destructive: true`) **antes** do `action.run`.

## File Viewer

```ts
const open = useOpenFileViewer()
open([
  { id: '1', name: 'foto.png', url: 'https://…', kind: 'imagem' },
  { id: '2', name: 'doc.pdf', url: 'https://…', kind: 'pdf' },
])
```

`FileViewerProvider` monta o manager. `fetchBlob` opcional para auth/API interna.

## Notice

Canal próprio, montado pelo `UIProvider` (`NoticeManager`). Não é `Dialog` e não é `showAlert`.

```ts
useUIStore.getState().showNotice({
  id: 'aviso-1',
  title: 'Manutenção',
  description: 'O painel volta em alguns minutos.',
  severity: 'warning',
  label: 'Aviso',
  actionLabel: 'Entendi',
})
```

| Campo | Comportamento |
| --- | --- |
| `id` | Duplicata na fila ou no aviso aberto é ignorada |
| `severity` | `info` (padrão), `warning`, `destructive`. Ícone e badge. `info` é `role="status"`; os outros, `role="alert"` |
| `label` | Badge na mesma linha do título. Sem tarja lateral e sem texto acima do título |
| `actionLabel` | Padrão **Fechar** |
| `actionVariant` | Padrão `default`. `outline` para dispensar |
| `onClose` | Só no clique do botão. `closeNotice` não chama |

O fundo é o mesmo do modal (`bg-black/60`). Clicar nele não fecha. O card usa `bg-card`, fica logo abaixo da topbar (`--topbar-height` + `0.5rem`), centralizado, entre `18rem` e `32rem`. O botão fica sozinho na linha de baixo, na extrema direita, e recebe o foco sem rolar a página. A troca é um fade curto; `prefers-reduced-motion` deixa sem animação.

A fila mostra um por vez. `closeNotice(id)` tira esse id. Sem id, tira o aberto e mostra o próximo.

Comunicados do app-kit abrem por aqui. Notas de versão abrem em dialog. Ver [shell/comunicados.md](../shell/comunicados.md) e [shell/atualizacao.md](../shell/atualizacao.md).

## Overlay store (extras)

- `redirectOnClose` + `onOverlayRedirect` no `UIProvider`
- `isModalOpen` / `isSheetOpen`, `resetAlertQueue`
- Alert: `hiddenButtonClose`
- Modal: `className` / `contentClassName`
- Anel de foco dentro do scroll: o miolo de modal, sheet e drawer reserva 4px (`p-1 -m-1`) para `ring-2` + `ring-offset-2` dos botões. Detalhe: [form/contrato.md](../form/contrato.md#anel-de-foco).
