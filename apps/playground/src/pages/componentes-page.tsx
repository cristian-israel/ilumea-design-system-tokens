import { Badge, Button, Card, CardContent, CardHeader, CardTitle, toast, useUIStore } from '@ilumea/ui'

export function ComponentesPage() {
  const openModal = useUIStore((state) => state.openModal)
  const openSheet = useUIStore((state) => state.openSheet)
  const openDrawer = useUIStore((state) => state.openDrawer)
  const showAlert = useUIStore((state) => state.showAlert)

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
                title: 'Excluir este item?',
                description: 'O alerta fecha pelos botões.',
                actions: [
                  { label: 'Cancelar', variant: 'outline', onClick: () => undefined },
                  { label: 'Excluir', variant: 'destructive', onClick: () => toast.error('Item excluído') },
                ],
              })
            }
          >
            Alerta
          </Button>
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
        <Button variant="ghost" onClick={() => toast.success('Salvo com sucesso', { description: 'O registro foi atualizado.' })}>
          Toast sucesso
        </Button>
        <Button variant="ghost" onClick={() => toast.error('Falha ao salvar', { description: 'Tente de novo em instantes.' })}>
          Toast erro
        </Button>
        <Button variant="ghost" onClick={() => toast.warning('Atenção', { description: 'Há pendências no formulário.' })}>
          Toast aviso
        </Button>
        <Button variant="ghost" onClick={() => toast.info('Informação', { description: 'A exportação começa em breve.' })}>
          Toast info
        </Button>
      </div>
    </div>
  )
}
