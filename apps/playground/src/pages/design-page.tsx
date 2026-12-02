import type { ShellElevation } from '@ilumea/app-kit'
import { Button, Card, CardContent, CardHeader, CardTitle } from '@ilumea/ui'
import { useOutletContext } from 'react-router'

import type { ShellNavContext } from './shell-layout'

export function DesignPage() {
  const { mode, setMode, elevation, setElevation } = useOutletContext<ShellNavContext>()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Elevação</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Quem fica na frente: shell flutuante (header da mesa com fundo do shell) ou mesa inset
            sobre o fundo do shell.
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'shell' as const, label: 'Shell na frente' },
                { id: 'mesa' as const, label: 'Mesa na frente' },
              ] satisfies { id: ShellElevation; label: string }[]
            ).map((option) => (
              <Button
                key={option.id}
                type="button"
                size="sm"
                variant={elevation === option.id ? 'default' : 'outline'}
                aria-pressed={elevation === option.id}
                onClick={() => setElevation(option.id)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Navegação</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Como a sidebar monta o menu: lista plana ou grupos com subrotas.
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
