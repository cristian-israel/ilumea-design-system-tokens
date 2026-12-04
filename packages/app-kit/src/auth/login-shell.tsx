import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

export type LoginLegalLink = {
  label: string
  href?: string
  onClick?: () => void
}

export type LoginShellProps = {
  /** Nome da aplicação/marca exibido no cabeçalho e no copyright. */
  brandName: string
  /** Logo customizado (fallback: monograma com a inicial de `brandName`). */
  brandLogo?: ReactNode
  /** Título principal do card (padrão: "Entrar"). */
  title?: string
  /** Descrição abaixo do título. */
  description?: string
  /** Conteúdo do formulário (definido pelo projeto: e-mail, usuário, senha, etc.). */
  children: ReactNode
  /** Conteúdo extra opcional abaixo do formulário dentro do card (ex.: "Esqueci minha senha"). */
  cardFooter?: ReactNode
  /** Texto de copyright exibido abaixo do card (padrão: `© <ano> <brandName>`). */
  copyright?: string
  /** Link/ação de Termos de Uso exibido no rodapé. */
  termsLink?: LoginLegalLink
  /** Link/ação de Política de Privacidade exibido no rodapé. */
  privacyLink?: LoginLegalLink
}

function LegalLinkItem({ link }: { link: LoginLegalLink }) {
  if (link.href) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noreferrer"
        className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        {link.label}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={link.onClick}
      className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
    >
      {link.label}
    </button>
  )
}

export function LoginShell({
  brandName,
  brandLogo,
  title = 'Entrar',
  description,
  children,
  cardFooter,
  copyright,
  termsLink,
  privacyLink,
}: LoginShellProps) {
  const year = new Date().getFullYear()
  const copyrightText = copyright ?? `© ${year} ${brandName}. Todos os direitos reservados.`

  const mark =
    brandLogo ?? (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground">
        {brandName.slice(0, 1).toUpperCase()}
      </span>
    )

  const hasLegalLinks = Boolean(termsLink || privacyLink)

  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <Card className="w-full">
          <CardHeader className="gap-1">
            <div className="mb-2 flex items-center gap-2">
              {mark}
              <span className="font-heading text-body font-semibold text-foreground">
                {brandName}
              </span>
            </div>
            <CardTitle>{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </CardHeader>
          <CardContent className="grid gap-4">
            {children}
            {cardFooter ? <div className="pt-1">{cardFooter}</div> : null}
          </CardContent>
        </Card>

        <footer className="flex flex-col items-center gap-1.5 text-center text-caption text-muted-foreground">
          <p>{copyrightText}</p>
          {hasLegalLinks ? (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              {termsLink ? <LegalLinkItem link={termsLink} /> : null}
              {termsLink && privacyLink ? <span aria-hidden="true">·</span> : null}
              {privacyLink ? <LegalLinkItem link={privacyLink} /> : null}
            </div>
          ) : null}
        </footer>
      </div>
    </div>
  )
}

