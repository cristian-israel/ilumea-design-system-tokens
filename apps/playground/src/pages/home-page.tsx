import { formatBuildLabel, shortBuildId, useOptionalAppUpdate } from '@cristian-israel/ilumea_app_kit'
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, toast } from '@cristian-israel/ilumea_ui'
import { RefreshCw } from 'lucide-react'

export function HomePage() {
  const appUpdate = useOptionalAppUpdate()

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Playground</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-body text-muted-foreground">
          <p>
            A shell recebe a navegação por props. Em Sistema → Design você troca o menu entre “Só rotas”
            e “Grupos”. Layout: shell na frente (identidade fixa).
          </p>
          <p>
            Itens com permissão que o usuário não tem (`financeiro:ver`, `admin:ver`) somem. `clientes:ver`
            permanece.
          </p>
          <p>
            Atalhos: <kbd className="rounded border border-border bg-muted px-1">⌘/Ctrl+K</kbd> paleta,{' '}
            <kbd className="rounded border border-border bg-muted px-1">⌘/Ctrl+B</kbd> sidebar,{' '}
            <kbd className="rounded border border-border bg-muted px-1">⇧?</kbd> ajuda,{' '}
            <kbd className="rounded border border-border bg-muted px-1">g h</kbd> /{' '}
            <kbd className="rounded border border-border bg-muted px-1">g c</kbd> /{' '}
            <kbd className="rounded border border-border bg-muted px-1">g t</kbd> navegação.
          </p>
        </CardContent>
      </Card>

      {appUpdate ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <CardTitle>Atualização suave de versão</CardTitle>
            {appUpdate.hasUpdate ? (
              <Badge variant="warning">Nova build pendente</Badge>
            ) : (
              <Badge variant="secondary">Atualizado</Badge>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-body text-muted-foreground">
            <p>
              Build atual:{' '}
              <strong className="font-mono font-medium text-foreground">
                {formatBuildLabel(appUpdate.current) || 'indisponível'}
              </strong>
              {appUpdate.hasUpdate && appUpdate.remote ? (
                <>
                  {' '}
                  · Nova build simulada:{' '}
                  <strong className="font-mono font-medium text-warning-subtle-foreground">
                    {shortBuildId(appUpdate.remote.buildId)}
                  </strong>
                </>
              ) : null}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  appUpdate.simulateUpdate()
                  toast.warning('Nova build simulada! Confira a sidebar, título da aba e Preferências.')
                }}
              >
                <RefreshCw className="size-4" />
                Simular nova versão
              </Button>
              {appUpdate.hasUpdate ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => appUpdate.clearSimulatedUpdate()}
                >
                  Limpar simulação
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={appUpdate.isChecking}
                onClick={() => {
                  void appUpdate.checkNow({ force: true }).then((remote) => {
                    toast.info(
                      remote
                        ? `Manifesto /version.json respondeu: ${formatBuildLabel(remote)}`
                        : 'Manifesto não disponível',
                    )
                  })
                }}
              >
                Testar /version.json
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-body text-muted-foreground">Rota falsa do playground.</CardContent>
    </Card>
  )
}
