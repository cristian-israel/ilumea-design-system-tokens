import type { Meta, StoryObj } from '@storybook/react-vite'
import { Kbd } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Kbd',
  component: Kbd,
  args: { children: '⌘K' },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Chord: Story = {
  render: () => (
    <p className="text-body text-muted-foreground">
      Abrir paleta <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
    </p>
  ),
}
