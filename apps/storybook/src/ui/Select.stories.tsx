import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { MultiSelect, SingleSelect } from '@cristian-israel/ilumea_ui'

const options = [
  { label: 'Ativo', value: 'ativo' },
  { label: 'Pendente', value: 'pendente' },
  { label: 'Bloqueado', value: 'bloqueado' },
]

const many = Array.from({ length: 40 }, (_, index) => ({
  label: `Opção ${index + 1}`,
  value: `opt-${index + 1}`,
}))

function SingleDemo() {
  const [value, setValue] = useState('ativo')
  return (
    <div className="max-w-xs">
      <SingleSelect options={options} value={value} onChange={setValue} placeholder="Status" />
    </div>
  )
}

function MultiDemo() {
  const [value, setValue] = useState<string[]>(['opt-1'])
  return (
    <div className="max-w-sm">
      <MultiSelect
        options={many}
        value={value}
        onChange={setValue}
        maxDisplayedOptions={12}
        showSelected
      />
    </div>
  )
}

const meta = {
  title: 'UI/Select',
  component: SingleDemo,
} satisfies Meta<typeof SingleDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {}

export const Multi: Story = {
  render: () => <MultiDemo />,
}
