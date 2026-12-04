import type { Meta, StoryObj } from '@storybook/react-vite'
import { Progress } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Progress',
  component: Progress,
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

export const Determinate: Story = {
  args: { value: 45, className: 'max-w-sm' },
}

export const Indeterminate: Story = {
  args: { indeterminate: true, className: 'max-w-sm' },
}
