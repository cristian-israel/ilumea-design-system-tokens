import { AlignCenter, AlignLeft, AlignRight, Bold, Italic } from 'lucide-react'
import { useState } from 'react'
import {
  Badge,
  Button,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@ilumea/ui'

import { ComponentSection } from './section'

export function BaseSections() {
  const [bold, setBold] = useState(false)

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
    </div>
  )
}
