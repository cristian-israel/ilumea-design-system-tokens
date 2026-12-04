import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chart } from '@cristian-israel/ilumea_ui'

const data = [
  { mes: 'Jan', tickets: 12, resolvidos: 9 },
  { mes: 'Fev', tickets: 18, resolvidos: 14 },
  { mes: 'Mar', tickets: 15, resolvidos: 13 },
  { mes: 'Abr', tickets: 22, resolvidos: 19 },
]

const meta = {
  title: 'UI/Chart',
  component: Chart,
  args: {
    data,
    xKey: 'mes',
    series: [
      { key: 'tickets', label: 'Abertos' },
      { key: 'resolvidos', label: 'Resolvidos' },
    ],
  },
} satisfies Meta<typeof Chart>

export default meta
type Story = StoryObj<typeof meta>

export const Line: Story = { args: { type: 'line' } }
export const Bar: Story = { args: { type: 'bar' } }
export const Area: Story = { args: { type: 'area' } }
