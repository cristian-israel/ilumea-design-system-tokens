import { Card, CardContent, CardHeader, CardTitle } from '@ilumea/ui'

export function HomePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Playground</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2 text-body text-muted-foreground">
        <p>
          A shell recebe a navegação por props. Em Sistema → Navegação você troca entre “Só rotas” e
          “Grupos”.
        </p>
        <p>
          Itens com permissão que o usuário não tem (`financeiro:ver`, `admin:ver`) somem. `clientes:ver`
          permanece.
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
