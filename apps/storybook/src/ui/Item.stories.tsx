import type { Meta, StoryObj } from '@storybook/react-vite'
import { Item, ItemGroup } from '@ilumea/ui'
import { Inbox } from 'lucide-react'

const meta = {
  title: 'UI/Item',
  component: Item,
} satisfies Meta<typeof Item>

export default meta
type Story = StoryObj<typeof meta>

export const Group: Story = {
  render: () => (
    <ItemGroup label="Recentes" className="max-w-md">
      <Item icon={<Inbox className="size-4" />} title="Caixa de entrada" meta="3" description="Não lidas" />
      <Item icon={<Inbox className="size-4" />} title="Arquivados" meta="12" />
    </ItemGroup>
  ),
}
