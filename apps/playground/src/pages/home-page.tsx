import { Card, CardContent, CardHeader, CardTitle } from '@cristian-israel/ilumea_ui'

export function HomePage() {
  return (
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
