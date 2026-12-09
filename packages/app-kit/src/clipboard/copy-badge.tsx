import { Badge, toast } from '@cristian-israel/ilumea_ui'
import { Check, Copy } from 'lucide-react'
import { useState, type ComponentProps } from 'react'

import { copyTextToClipboard } from '../lib/clipboard'

export type CopyBadgeProps = {
  /** Texto exibido no badge (ex.: "Contas a pagar #123"). */
  label: string
  /** Valor copiado para a área de transferência (ex.: "123"). */
  value: string | number
  variant?: ComponentProps<typeof Badge>['variant']
  /** Mensagem do toast ao copiar; passe `false` para não exibir toast. */
  copiedMessage?: string | false
}

export function CopyBadge({
  label,
  value,
  variant = 'outline',
  copiedMessage,
}: CopyBadgeProps) {
  const [copied, setCopied] = useState(false)
  const text = String(value)

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(text)
    if (!ok) {
      toast.error('Não foi possível copiar')
      return
    }
    setCopied(true)
    if (copiedMessage !== false) {
      toast.success(copiedMessage ?? `Copiado: ${text}`)
    }
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        void handleCopy()
      }}
      className="inline-flex cursor-pointer items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Copiar ${label}`}
    >
      <Badge variant={variant} className="gap-1">
        <span>{label}</span>
        {copied ? (
          <Check className="size-3 shrink-0 text-success" aria-hidden />
        ) : (
          <Copy className="size-3 shrink-0 opacity-70" aria-hidden />
        )}
      </Badge>
    </button>
  )
}
