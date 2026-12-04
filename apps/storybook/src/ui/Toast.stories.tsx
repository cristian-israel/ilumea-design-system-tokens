import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, toast, Toaster } from '@cristian-israel/ilumea_ui'

function ToastDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Toaster />
      <p className="text-caption text-muted-foreground">
        Toast só para carga, clipboard e feedback leve — não mutação.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => toast.success('Salvo')}>
          Success
        </Button>
        <Button variant="outline" onClick={() => toast.error('Falha ao carregar lista')}>
          Error
        </Button>
        <Button variant="outline" onClick={() => toast.warning('Atenção')}>
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.info('Copiado', { description: 'Chave na área de transferência.' })}
        >
          Info
        </Button>
      </div>
    </div>
  )
}

const meta = {
  title: 'UI/Toast',
  component: ToastDemo,
} satisfies Meta<typeof ToastDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Triggers: Story = {}
