import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  FileText,
  History,
  Inbox,
  Italic,
  MessageSquare,
  UserPlus,
} from 'lucide-react'
import { useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Chart,
  FloatingBar,
  FloatingSegmentedControl,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Item,
  Kbd,
  Progress,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Separator,
  Timeline,
  toast,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type FloatingSegmentedOption,
} from '@cristian-israel/ilumea_ui'

import { ComponentSection } from './section'

type DatasetDemo = 'demo' | 'worst' | 'empty' | 'one' | 'huge'
type TicketTab = 'detalhes' | 'comentarios' | 'historico'

const datasetOptions: readonly FloatingSegmentedOption<DatasetDemo>[] = [
  { value: 'demo', label: 'Demo' },
  { value: 'worst', label: 'Worst' },
  { value: 'empty', label: 'Empty' },
  { value: 'one', label: 'One' },
  { value: 'huge', label: 'Huge' },
]

const ticketTabOptions: readonly FloatingSegmentedOption<TicketTab>[] = [
  { value: 'detalhes', label: 'Detalhes', icon: FileText },
  { value: 'comentarios', label: 'Comentários', icon: MessageSquare, badge: 4 },
  { value: 'historico', label: 'Histórico', icon: History },
]

export function BaseSections() {
  const [bold, setBold] = useState(false)
  const [dataset, setDataset] = useState<DatasetDemo>('demo')
  const [ticketTab, setTicketTab] = useState<TicketTab>('detalhes')
  const [ticketResolved, setTicketResolved] = useState(false)

  return (
    <div className="flex flex-col gap-4">
      <ComponentSection title="Button" description="Variantes e tamanhos base.">
        <div className="flex flex-wrap gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
        </div>
      </ComponentSection>

      <ComponentSection title="Badge" description="Status e rótulos compactos.">
        <div className="flex flex-wrap gap-2">
          <Badge>Padrão</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="info">Sim</Badge>
          <Badge variant="destructive">Não</Badge>
        </div>
      </ComponentSection>

      <ComponentSection title="Tooltip" description="Dica ao passar o mouse.">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">Passar o mouse</Button>
          </TooltipTrigger>
          <TooltipContent>Ação disponível</TooltipContent>
        </Tooltip>
      </ComponentSection>

      <ComponentSection
        title="HoverCard"
        description="Conteúdo ao pairar — útil quando o texto truncado precisa do valor completo."
      >
        <div className="max-w-28">
          <HoverCard>
            <HoverCardTrigger asChild>
              <button
                type="button"
                className="block w-full truncate text-left text-body text-foreground underline-offset-2 hover:underline"
              >
                12/03/2026 14:30:00
              </button>
            </HoverCardTrigger>
            <HoverCardContent>12/03/2026 14:30:00</HoverCardContent>
          </HoverCard>
        </div>
      </ComponentSection>

      <ComponentSection title="Toggle" description="Botão com estado ligado/desligado.">
        <div className="flex flex-wrap gap-2">
          <Toggle pressed={bold} onPressedChange={setBold} aria-label="Negrito">
            <Bold />
          </Toggle>
          <Toggle variant="outline" aria-label="Itálico">
            <Italic />
          </Toggle>
          <Toggle size="sm" variant="outline">
            Compacto
          </Toggle>
        </div>
      </ComponentSection>

      <ComponentSection title="Toggle Group" description="Grupo de opções exclusivas ou múltiplas.">
        <ToggleGroup type="single" defaultValue="left" variant="outline">
          <ToggleGroupItem value="left" aria-label="Alinhar à esquerda">
            <AlignLeft />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Centralizar">
            <AlignCenter />
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Alinhar à direita">
            <AlignRight />
          </ToggleGroupItem>
        </ToggleGroup>
      </ComponentSection>

      <ComponentSection
        title="FloatingBar & FloatingSegmentedControl"
        description="Barra flutuante ancorada ao rodapé da área de conteúdo (sticky), reutilizável para controles segmentados e barras de ação contextuais."
      >
        <div className="grid gap-5">
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2 text-caption text-muted-foreground">
              <span>Alternância de dataset</span>
              <span>
                Ativo: <strong className="font-medium text-foreground">{dataset}</strong>
              </span>
            </div>
            <div className="rounded-md border border-border bg-background p-4">
              <FloatingBar sticky={false} aria-label="Alternância de dataset">
                <FloatingSegmentedControl
                  aria-label="Selecionar dataset"
                  options={datasetOptions}
                  value={dataset}
                  onValueChange={setDataset}
                />
              </FloatingBar>
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2 text-caption text-muted-foreground">
              <span>Barra de ações de um ticket (role o painel para ver o sticky)</span>
              <span>
                Seção: <strong className="font-medium text-foreground">{ticketTab}</strong>
              </span>
            </div>
            <div className="flex h-44 flex-col overflow-y-auto rounded-md border border-border bg-background p-4">
              <div className="grid gap-2 text-body text-muted-foreground">
                <p className="font-medium text-foreground">Ticket #1042 — Ajuste de integração</p>
                <p>
                  Cliente reportou lentidão na sincronização do webhook em horários de pico. A
                  barra abaixo acompanha a área de conteúdo sem cobrir o fim do texto.
                </p>
                <p>
                  Última atualização há 12 minutos por Marina Costa. Prioridade alta com SLA
                  previsto para hoje às 18h.
                </p>
                <p>
                  Anexos verificados e logs anexados na aba de comentários para revisão técnica.
                </p>
              </div>
              <FloatingBar aria-label="Ações do ticket #1042">
                <Badge variant={ticketResolved ? 'success' : 'warning'} className="shrink-0">
                  {ticketResolved ? 'Resolvido' : 'Em aberto'}
                </Badge>
                <FloatingSegmentedControl
                  aria-label="Seções do ticket"
                  options={ticketTabOptions}
                  value={ticketTab}
                  onValueChange={setTicketTab}
                />
                <span className="h-5 w-px shrink-0 bg-border" aria-hidden />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => toast.info('Ticket atribuído à sua fila')}
                >
                  <UserPlus />
                  Atribuir
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setTicketResolved((current) => !current)
                    toast.success(ticketResolved ? 'Ticket reaberto' : 'Ticket marcado como resolvido')
                  }}
                >
                  <Check />
                  {ticketResolved ? 'Reabrir' : 'Resolver'}
                </Button>
              </FloatingBar>
            </div>
          </div>
        </div>
      </ComponentSection>

      <ComponentSection title="Resizable" description="Painéis com divisória arrastável.">
        <div className="h-40 overflow-hidden rounded-md border border-border">
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize={40} className="bg-muted/40 p-3 text-body">
              Esquerda
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={60} className="p-3 text-body">
              Direita
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </ComponentSection>

      <ComponentSection title="Avatar / Kbd / Separator / Progress" description="Átomos onda 1.">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Avatar>
              <AvatarFallback>CG</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>IL</AvatarFallback>
            </Avatar>
            <Separator orientation="vertical" className="h-8" />
            <p className="text-body text-muted-foreground">
              Paleta <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
            </p>
          </div>
          <div className="max-w-sm space-y-2">
            <Progress value={62} />
            <Progress indeterminate />
          </div>
        </div>
      </ComponentSection>

      <ComponentSection title="Item / Timeline" description="Item genérico; a caixa de entrada do shell usa linha própria (avatar + remetente + assunto).">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-lg border border-border">
            <Item
              icon={<Inbox className="size-4" />}
              title="Entrada"
              meta="3"
              description="Atalhos de pasta — o host monta."
              className="rounded-none border-b border-border"
            />
            <Item
              icon={<Inbox className="size-4" />}
              title="Arquivados"
              meta="12"
              description="Histórico fora da fila ativa."
              className="rounded-none"
            />
          </div>
          <Timeline
            items={[
              { id: '1', title: 'Aberto', meta: '09:00', description: 'Registro criado.' },
              { id: '2', title: 'Em andamento', meta: '09:40' },
              { id: '3', title: 'Fechado', meta: '11:15' },
            ]}
          />
        </div>
      </ComponentSection>

      <ComponentSection title="Chart" description="Recharts via tokens (--chart-*).">
        <Chart
          className="max-w-xl"
          type="line"
          xKey="mes"
          data={[
            { mes: 'Jan', a: 12, b: 9 },
            { mes: 'Fev', a: 18, b: 14 },
            { mes: 'Mar', a: 15, b: 13 },
            { mes: 'Abr', a: 22, b: 19 },
          ]}
          series={[
            { key: 'a', label: 'Abertos' },
            { key: 'b', label: 'Resolvidos' },
          ]}
        />
      </ComponentSection>
    </div>
  )
}
