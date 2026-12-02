import { Badge, Button } from '@ilumea/ui'

import { ComponentSection } from './section'

export function BaseSections() {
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
    </div>
  )
}
