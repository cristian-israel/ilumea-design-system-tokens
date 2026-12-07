# Feedback e overlays

Mutação de negócio **não** vai para toast. Canais:

| Canal | Quando |
| --- | --- |
| `useActionDialog` | Criar / editar / excluir / salvar — pending → success/error |
| `useConfirmDialog` | “Tem certeza?” antes do `action.run` (`Promise<boolean>`) |
| `showAlert` | Aviso com conteúdo/ações livres (fila, dialog) |
| `showNotice` | Aviso em card (`bg-card`), sem dialog. Ícone e `label` marcam a severidade. Um botão (padrão Fechar; `actionVariant: 'outline'` dispensa). Fila. `closeNotice` não dispara `onClose` |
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

```ts
const { confirm } = useConfirmDialog()
const ok = await confirm({
  title: 'Excluir?',
  description: 'Não dá para desfazer.',
  confirmLabel: 'Excluir',
  destructive: true,
})
if (!ok) return
await action.run(...)
```

## File Viewer

```ts
const open = useOpenFileViewer()
open([
  { id: '1', name: 'foto.png', url: 'https://…', kind: 'imagem' },
  { id: '2', name: 'doc.pdf', url: 'https://…', kind: 'pdf' },
])
```

`FileViewerProvider` monta o manager. `fetchBlob` opcional para auth/API interna.

## Overlay store (extras)

- `redirectOnClose` + `onOverlayRedirect` no `UIProvider`
- `isModalOpen` / `isSheetOpen`, `resetAlertQueue`
- Alert: `hiddenButtonClose`
- Modal: `className` / `contentClassName`
