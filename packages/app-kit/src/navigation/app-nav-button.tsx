import { Button, type ButtonProps } from '@cristian-israel/ilumea_ui'
import { Link, type To } from 'react-router'

export type AppNavButtonProps = Omit<ButtonProps, 'asChild'> & {
  /** Rota interna (React Router). Renderiza `<a href>` para o menu de contexto. */
  to: To
}

/**
 * CTA de navegação: `Button` com aparência de botão e `Link` por baixo.
 * Clique esquerdo = SPA; botão direito = Abrir em nova guia / Copiar link.
 */
export function AppNavButton({ to, children, ...props }: AppNavButtonProps) {
  return (
    <Button asChild {...props}>
      <Link to={to}>{children}</Link>
    </Button>
  )
}
