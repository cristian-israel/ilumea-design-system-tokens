import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Badge',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Padrão</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
    </div>
  ),
}

export const BooleanLike: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="info">Sim</Badge>
      <Badge variant="destructive">Não</Badge>
    </div>
  ),
}
