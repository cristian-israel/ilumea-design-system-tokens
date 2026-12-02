import { useActionDialog, useConfirmDialog, useOpenFileViewer } from '@ilumea/app-kit'
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, toast, useUIStore } from '@ilumea/ui'

const sampleSvg = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect fill="#1c3753" width="100%" height="100%"/><text x="50%" y="50%" fill="#dce8f2" font-size="32" text-anchor="middle" dominant-baseline="middle">Ilumea</text></svg>`,
)}`

export function ComponentesPage() {
  const openModal = useUIStore((state) => state.openModal)
  const openSheet = useUIStore((state) => state.openSheet)
  const openDrawer = useUIStore((state) => state.openDrawer)
  const showAlert = useUIStore((state) => state.showAlert)
  const action = useActionDialog()
  const { confirm } = useConfirmDialog()
  const openFiles = useOpenFileViewer()

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Overlays</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              openModal({
                id: 'exemplo-modal',
                title: 'Novo registro',
                description: 'O conteúdo vem da tela. O manager só desenha a casca.',
                content: <p className="text-body">Campo de exemplo dentro do modal.</p>,
              })
            }
          >
            Modal
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              openSheet({
                id: 'exemplo-sheet',
                title: 'Detalhe',
                content: <p className="text-body">Painel lateral.</p>,
              })
            }
          >
            Sheet
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              openDrawer({
                id: 'exemplo-drawer',
                title: 'Ações',
                content: <p className="text-body">Drawer de baixo para cima.</p>,
              })
            }
          >
            Drawer
          </Button>
          <Button
            variant="destructive"
            onClick={() =>
              showAlert({
                id: 'exemplo-alerta',
                title: 'Aviso',
                description: 'Alerta livre com ações (fila). Mutação usa ActionDialog.',
                actions: [
                  { label: 'Ok', variant: 'default', onClick: () => undefined },
                ],
              })
            }
          >
            Alerta
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Feedback (não é toast)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Mutação → ActionDialog. Confirmação → ConfirmDialog. Toast só para carga/clipboard/leve.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={action.busy}
              onClick={() =>
                void action.run({ pending: 'Salvando…', success: 'Salvo' }, async () => {
                  await new Promise((resolve) => setTimeout(resolve, 800))
                })
              }
            >
              ActionDialog ok
            </Button>
            <Button
              variant="outline"
              disabled={action.busy}
              onClick={() =>
                void action.run({ pending: 'Salvando…', success: 'Salvo' }, async () => {
                  await new Promise((resolve) => setTimeout(resolve, 400))
                  throw new Error('API indisponível')
                })
              }
            >
              ActionDialog erro
            </Button>
            <Button
              variant="destructive"
              disabled={action.busy}
              onClick={async () => {
                const ok = await confirm({
                  title: 'Excluir item?',
                  description: 'Não dá para desfazer.',
                  confirmLabel: 'Excluir',
                  destructive: true,
                })
                if (!ok) return
                await action.run({ pending: 'Excluindo…', success: 'Excluído' }, async () => {
                  await new Promise((resolve) => setTimeout(resolve, 700))
                })
              }}
            >
              Confirm + Action
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                openFiles([
                  { id: '1', name: 'marca.svg', url: sampleSvg, kind: 'imagem' },
                  {
                    id: '2',
                    name: 'amostra.png',
                    url: 'https://picsum.photos/seed/ilumea/800/500',
                    kind: 'imagem',
                  },
                ])
              }
            >
              File Viewer
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Badge>Padrão</Badge>
        <Badge variant="success">Ok</Badge>
        <Badge variant="warning">Pendente</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="destructive">Erro</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => toast.error('Falha ao carregar lista')}>
          Toast (carga)
        </Button>
        <Button variant="ghost" onClick={() => toast.info('Copiado', { description: 'Chave na área de transferência.' })}>
          Toast (clipboard)
        </Button>
      </div>
    </div>
  )
}
