import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Card, CardContent, CardHeader, CardTitle } from '@cristian-israel/ilumea_ui'

const meta = {
  title: 'UI/Card',
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Card</CardTitle>
        <p className="text-caption text-muted-foreground">Superfície padrão de conteúdo.</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-body">Corpo do card com texto body.</p>
        <Button size="sm">Ação</Button>
      </CardContent>
    </Card>
  ),
}
