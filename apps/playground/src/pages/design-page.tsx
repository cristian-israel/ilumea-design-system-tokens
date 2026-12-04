import { Button, Card, CardContent, CardHeader, CardTitle } from '@ilumea/ui'
import { useOutletContext } from 'react-router'

import type { ShellNavContext } from './shell-layout'

export function DesignPage() {
  const { mode, setMode } = useOutletContext<ShellNavContext>()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Layout do shell</CardTitle>
        </CardHeader>
        <CardContent className="text-body text-muted-foreground">
          Identidade fixa: shell na frente (sidebar flutuante). Mesa flat — header e conteúdo sem
          encapsulamento. Não é preferência do usuário.
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Superfícies</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Escada de fundo: mesa → card (modal) →{' '}
            <code className="text-caption">surface-inset</code> (recuo dentro do card).
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { name: 'background', className: 'bg-background' },
                { name: 'card', className: 'bg-card' },
                { name: 'surface-inset', className: 'bg-surface-inset' },
              ] as const
            ).map((swatch) => (
              <div
                key={swatch.name}
                className={`flex h-20 flex-col justify-end rounded-md border border-border p-2 ${swatch.className}`}
              >
                <span className="text-caption font-medium text-foreground">{swatch.name}</span>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border bg-card p-3">
            <p className="mb-2 text-caption text-muted-foreground">Card com inset aninhado</p>
            <div className="rounded-md border border-border bg-surface-inset p-3 text-caption text-foreground">
              surface-inset
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Navegação</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Como a sidebar monta o menu neste playground: lista plana ou grupos com subrotas.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={mode === 'simples' ? 'default' : 'outline'}
              onClick={() => setMode('simples')}
            >
              Só rotas
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'grupos' ? 'default' : 'outline'}
              onClick={() => setMode('grupos')}
            >
              Grupos
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
