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
