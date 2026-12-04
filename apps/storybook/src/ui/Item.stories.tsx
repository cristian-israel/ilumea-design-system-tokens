import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar, AvatarFallback, Item, ItemGroup } from '@cristian-israel/ilumea_ui'
import { Inbox } from 'lucide-react'

const meta = {
  title: 'UI/Item',
  component: Item,
} satisfies Meta<typeof Item>

export default meta
type Story = StoryObj<typeof meta>

export const Group: Story = {
  render: () => (
    <ItemGroup label="Pastas" className="max-w-md">
      <Item icon={<Inbox className="size-4" />} title="Caixa de entrada" meta="3" description="Não lidas" />
      <Item icon={<Inbox className="size-4" />} title="Arquivados" meta="12" />
    </ItemGroup>
  ),
}

export const WithSubtitle: Story = {
  render: () => (
    <Item
      className="max-w-md border border-border"
      icon={
        <Avatar size="md">
          <AvatarFallback>MC</AvatarFallback>
        </Avatar>
      }
      title="Marina Costa"
      subtitle="Orçamento — ajuste no item 3"
      description="Cliente pediu revisão do valor antes do reenvio."
      meta="09:41"
    />
  ),
}
