import { usePreloader } from '@ilumea/app-kit'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@ilumea/ui'
import { useEffect, useRef, useState } from 'react'

import { runBootScenario, setBootScenario } from '../mocks/boot-session'

export function LoginPage() {
  const preloader = usePreloader()
  const [email, setEmail] = useState('cristian@ilumea.dev')
  const [password, setPassword] = useState('••••••••')
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => cleanupRef.current?.()
  }, [])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    cleanupRef.current?.()
    setBootScenario('authenticated')
    cleanupRef.current = runBootScenario(preloader, 'authenticated', { redirectOnSuccess: '/' })
  }

  return (
    <div className="flex h-full min-h-0 items-center justify-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="gap-1">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground">
              I
            </span>
            <span className="font-heading text-body font-semibold text-foreground">Ilumea</span>
          </div>
          <CardTitle>Entrar</CardTitle>
          <CardDescription>
            Login simulado do playground. Ao entrar, o preloader é reativado até carregar sessão,
            permissões e dados iniciais.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="login-email">E-mail</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="login-password">Senha</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Entrar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
