import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Button,
  Card,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Input,
} from '@cristian-israel/ilumea_ui'
import { AlertCircle, FolderOpen, Search, SearchX } from 'lucide-react'

const meta = {
  title: 'UI/Empty',
  component: Empty,
} satisfies Meta<typeof Empty>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Card className="max-w-lg">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderOpen />
          </EmptyMedia>
          <EmptyTitle>Nenhum arquivo vinculado</EmptyTitle>
          <EmptyDescription>
            Anexe comprovantes, relatórios técnicos ou imagens para disponibilizá-los nesta seção.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button" size="sm">
            Enviar arquivo
          </Button>
        </EmptyContent>
      </Empty>
    </Card>
  ),
}

export const NotFoundLookup: Story = {
  render: () => (
    <Card className="max-w-lg">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchX />
          </EmptyMedia>
          <EmptyTitle className="tabular-nums">CTO #99999 não localizada</EmptyTitle>
          <EmptyDescription>
            Nenhum registro foi encontrado para o identificador informado. Confira o número ou
            pesquise outro abaixo.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex w-full gap-2">
            <Input type="number" placeholder="Digite outro ID" className="flex-1 tabular-nums" />
            <Button type="button" className="shrink-0">
              <Search className="size-4" aria-hidden />
              Consultar
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </Card>
  ),
}

export const DestructiveError: Story = {
  render: () => (
    <Card className="max-w-lg">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="destructive">
            <AlertCircle />
          </EmptyMedia>
          <EmptyTitle>Não foi possível concluir a consulta</EmptyTitle>
          <EmptyDescription>
            O serviço respondeu com falha temporária. Tente novamente em instantes.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button" variant="outline" size="sm">
            Tentar novamente
          </Button>
        </EmptyContent>
      </Empty>
    </Card>
  ),
}

