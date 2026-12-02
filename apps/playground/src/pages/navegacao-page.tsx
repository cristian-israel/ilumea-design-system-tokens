import { Button, Card, CardContent, CardHeader, CardTitle } from '@ilumea/ui'
import { useOutletContext } from 'react-router'

import type { ShellNavContext } from './shell-layout'

export function NavegacaoPage() {
  const { mode, setMode } = useOutletContext<ShellNavContext>()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Navegação</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <p className="text-body text-muted-foreground">
          Escolha como a sidebar monta o menu neste playground: lista plana ou grupos com subrotas.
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
  )
}
