import { Button, useUIStore } from '@cristian-israel/ilumea_ui'

import { ComponentSection } from './section'

export function OverlaySections() {
  const openModal = useUIStore((state) => state.openModal)
  const openSheet = useUIStore((state) => state.openSheet)
  const openDrawer = useUIStore((state) => state.openDrawer)
  const showAlert = useUIStore((state) => state.showAlert)
  const showNotice = useUIStore((state) => state.showNotice)

  return (
    <div className="flex flex-col gap-4">
      <ComponentSection
        title="Modal"
        description="Casca via useUIStore.openModal — o conteúdo vem da tela."
      >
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
          Abrir Modal
        </Button>
      </ComponentSection>

      <ComponentSection title="Sheet" description="Painel lateral via openSheet.">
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
          Abrir Sheet
        </Button>
      </ComponentSection>

      <ComponentSection title="Drawer" description="Painel de baixo para cima via openDrawer.">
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
          Abrir Drawer
        </Button>
      </ComponentSection>

      <ComponentSection title="Alert" description="Alerta livre com ações (fila). Mutação usa ActionDialog.">
        <Button
          variant="destructive"
          onClick={() =>
            showAlert({
              id: 'exemplo-alerta',
              title: 'Aviso',
              description: 'Alerta livre com ações (fila). Mutação usa ActionDialog.',
              actions: [{ label: 'Ok', variant: 'default', onClick: () => undefined }],
            })
          }
        >
          Abrir Alert
        </Button>
      </ComponentSection>

      <ComponentSection
        title="Aviso"
        description="Card no topo, sem dialog. Um botão. Comunicados usam este canal."
      >
        <Button
          variant="secondary"
          onClick={() =>
            showNotice({
              id: 'exemplo-aviso',
              title: 'Manutenção hoje à noite',
              description: 'O sistema pode ficar indisponível por alguns minutos.',
              severity: 'warning',
              label: 'Aviso',
              actionLabel: 'Entendi',
            })
          }
        >
          Abrir aviso
        </Button>
      </ComponentSection>
    </div>
  )
}
