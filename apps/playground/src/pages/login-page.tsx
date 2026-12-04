import { LoginShell, usePreloader } from '@cristian-israel/ilumea_app_kit'
import { Button, Input, Label, toast } from '@cristian-israel/ilumea_ui'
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
    <LoginShell
      brandName="Ilumea"
      description="Login simulado do playground. Ao entrar, o preloader é reativado até carregar sessão, permissões e dados iniciais."
      termsLink={{
        label: 'Termos de Uso',
        onClick: () => toast.info('Termos de Uso'),
      }}
      privacyLink={{
        label: 'Política de Privacidade',
        onClick: () => toast.info('Política de Privacidade'),
      }}
    >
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
    </LoginShell>
  )
}
