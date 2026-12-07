import { Button, Card, CardContent, CardHeader, CardTitle, Label, Switch } from '@cristian-israel/ilumea_ui'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'

import { readShowPreloader, writeShowPreloader } from '../show-preloader'
import type { ShellNavContext } from './shell-layout'

const NATURAL_PALETTE_KEY = 'ilumea:playground:natural-palette'

function readNaturalPalette(): boolean {
  try {
    return localStorage.getItem(NATURAL_PALETTE_KEY) === '1'
  } catch {
    return false
  }
}

function applyNaturalPalette(on: boolean) {
  document.documentElement.classList.toggle('natural-palette', on)
  try {
    localStorage.setItem(NATURAL_PALETTE_KEY, on ? '1' : '0')
  } catch {
    /* ignore */
  }
}

export function DesignPage() {
  const { mode, setMode } = useOutletContext<ShellNavContext>()
  const [naturalPalette, setNaturalPalette] = useState(readNaturalPalette)
  const [showPreloader, setShowPreloader] = useState(readShowPreloader)

  useEffect(() => {
    applyNaturalPalette(naturalPalette)
  }, [naturalPalette])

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
          <CardTitle>Preloader</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex items-center gap-3">
            <Switch
              id="show-preloader"
              checked={showPreloader}
              onCheckedChange={(checked) => {
                setShowPreloader(checked)
                writeShowPreloader(checked)
              }}
            />
            <Label htmlFor="show-preloader">Exibir preloader</Label>
          </div>
          <p className="text-caption text-muted-foreground">
            Desligado, o splash não aparece neste navegador. Ligado de novo, o boot volta no próximo
            carregamento.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Paleta</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Por padrão o playground aplica a marca (deep/steel). Desligue para ver só os neutros de{' '}
            <code className="text-caption">@cristian-israel/ilumea_tokens</code> — como um host sem{' '}
            <code className="text-caption">theme.css</code>.
          </p>
          <div className="flex items-center gap-3">
            <Switch
              id="natural-palette"
              checked={naturalPalette}
              onCheckedChange={setNaturalPalette}
            />
            <Label htmlFor="natural-palette">Paleta natural (sem primary de marca)</Label>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm">
              Primary
            </Button>
            <Button type="button" size="sm" variant="secondary">
              Secondary
            </Button>
            <Button type="button" size="sm" variant="outline">
              Outline
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Superfícies</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <p className="text-body text-muted-foreground">
            Escada no claro: mesa cinza → card elevado →{' '}
            <code className="text-caption">surface-inset</code> entre os dois.
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { name: 'background', className: 'bg-background' },
                { name: 'card', className: 'bg-card' },
                { name: 'surface-inset', className: 'bg-surface-inset' },
              ] as const
            ).map((swatch) => (
              <div
                key={swatch.name}
                className={`flex h-20 flex-col justify-end rounded-md border border-border p-2 ${swatch.className}`}
              >
                <span className="text-caption font-medium text-foreground">{swatch.name}</span>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border bg-card p-3">
            <p className="mb-2 text-caption text-muted-foreground">Card com inset aninhado</p>
            <div className="rounded-md border border-border bg-surface-inset p-3 text-caption text-foreground">
              surface-inset
            </div>
          </div>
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
