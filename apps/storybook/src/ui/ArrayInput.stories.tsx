import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrayInput, FieldError, Label } from '@cristian-israel/ilumea_ui'
import { useState } from 'react'

const meta = {
  title: 'UI/ArrayInput',
  component: ArrayInput,
} satisfies Meta<typeof ArrayInput>

export default meta
type Story = StoryObj<typeof meta>

export const ChipsText: Story = {
  args: {
    value: [],
    onChange: () => undefined,
  },
  render: () => {
    const [items, setItems] = useState<string[]>(['page:home', 'page:permissions'])
    return (
      <div className="flex max-w-md flex-col gap-1.5">
        <Label htmlFor="story-array-text">Permissões Web</Label>
        <ArrayInput
          id="story-array-text"
          value={items}
          onChange={setItems}
          placeholder="Ex.: page:relatorios (Enter ou vírgula)"
        />
      </div>
    )
  },
}

export const ChipsNumber: Story = {
  args: {
    value: [],
    onChange: () => undefined,
  },
  render: () => {
    const [items, setItems] = useState<number[]>([12, 46, 1024])
    return (
      <div className="flex max-w-md flex-col gap-1.5">
        <Label htmlFor="story-array-number">IDs de cargo</Label>
        <ArrayInput
          id="story-array-number"
          valueType="number"
          value={items}
          onChange={setItems}
        />
      </div>
    )
  },
}

export const ListReorderable: Story = {
  args: {
    value: [],
    onChange: () => undefined,
  },
  render: () => {
    const [items, setItems] = useState<string[]>([
      'Conferir sinal óptico da ONU',
      'Validar porta na CTO',
      'Registrar protocolo no atendimento',
    ])
    return (
      <div className="flex max-w-md flex-col gap-1.5">
        <Label htmlFor="story-array-list">Etapas do checklist</Label>
        <ArrayInput
          id="story-array-list"
          variant="list"
          reorderable
          splitOnComma={false}
          value={items}
          onChange={setItems}
        />
      </div>
    )
  },
}

export const InvalidAndDisabled: Story = {
  args: {
    value: [],
    onChange: () => undefined,
  },
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="story-array-invalid">Permissões obrigatórias</Label>
        <ArrayInput
          id="story-array-invalid"
          value={[]}
          onChange={() => undefined}
          aria-invalid
          aria-describedby="story-array-invalid-msg"
        />
        <FieldError id="story-array-invalid-msg">Adicione ao menos uma permissão.</FieldError>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="story-array-disabled">Somente leitura</Label>
        <ArrayInput
          id="story-array-disabled"
          disabled
          value={['api-keys:read', 'api-keys:write']}
          onChange={() => undefined}
        />
      </div>
    </div>
  ),
}

