import type { Meta, StoryObj } from '@storybook/react-vite'
import { Timeline } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Timeline',
  component: Timeline,
} satisfies Meta<typeof Timeline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    className: 'max-w-md',
    items: [
      { id: '1', title: 'Criado', meta: '09:00', description: 'Registro aberto.' },
      { id: '2', title: 'Em análise', meta: '09:40', description: 'Atribuído à fila.' },
      { id: '3', title: 'Concluído', meta: '11:15' },
    ],
  },
}
