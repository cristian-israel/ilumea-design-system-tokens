import type { Meta, StoryObj } from '@storybook/react-vite'
import { FieldError, Input, Label } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Input',
  component: Input,
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { placeholder: 'Digite…', defaultValue: 'Ilumea' },
}

export const WithLabel: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-1">
      <Label htmlFor="story-input">Nome</Label>
      <Input id="story-input" placeholder="Digite…" />
      <p className="text-caption text-muted-foreground">Ajuda curta do campo.</p>
    </div>
  ),
}

export const WithError: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-1">
      <Label htmlFor="story-input-error">Nome</Label>
      <Input
        id="story-input-error"
        defaultValue=""
        aria-invalid
        aria-describedby="story-input-error-msg"
        placeholder="Digite…"
      />
      <FieldError id="story-input-error-msg">Informe o nome do cliente.</FieldError>
    </div>
  ),
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Somente leitura' },
}
