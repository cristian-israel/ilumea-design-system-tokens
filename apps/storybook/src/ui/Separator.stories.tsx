import type { Meta, StoryObj } from '@storybook/react-vite'
import { Separator } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Separator',
  component: Separator,
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <div className="max-w-sm space-y-3">
      <p className="text-body">Acima</p>
      <Separator />
      <p className="text-body">Abaixo</p>
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <div className="flex h-10 items-center gap-3">
      <span>A</span>
      <Separator orientation="vertical" />
      <span>B</span>
    </div>
  ),
}
