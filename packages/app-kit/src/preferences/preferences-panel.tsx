import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  toast,
  toastPositions,
  usePreferencesStore,
  type PreferencesMode,
  type TableDensity,
  type ToastPosition,
} from '@ilumea/ui'

const modeOptions: { id: PreferencesMode; label: string; hint: string }[] = [
  { id: 'system', label: 'Sistema', hint: 'Segue o sistema operacional' },
  { id: 'light', label: 'Claro', hint: 'Fundo claro' },
  { id: 'dark', label: 'Escuro', hint: 'Fundo escuro' },
]

const densityOptions: { id: TableDensity; label: string }[] = [
  { id: 'comfortable', label: 'Confortável' },
  { id: 'compact', label: 'Compacta' },
]

const toastLabels: Record<ToastPosition, string> = {
  'top-left': 'Superior esquerdo',
  'top-center': 'Superior centro',
  'top-right': 'Superior direito',
  'bottom-left': 'Inferior esquerdo',
  'bottom-center': 'Inferior centro',
  'bottom-right': 'Inferior direito',
}

export function PreferencesPanel() {
  const preferences = usePreferencesStore((state) => state.preferences)
  const setPreferences = usePreferencesStore((state) => state.setPreferences)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div>
        <h1 className="font-heading text-title font-medium">Preferências</h1>
        <p className="text-body text-muted-foreground">
          Aparência, toasts e tabelas. As escolhas ficam neste navegador.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tema</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {modeOptions.map((option) => (
            <Button
              key={option.id}
              type="button"
              size="sm"
              variant={preferences.mode === option.id ? 'default' : 'outline'}
              aria-pressed={preferences.mode === option.id}
              onClick={() => setPreferences({ mode: option.id })}
            >
              {option.label}
            </Button>
          ))}
          <p className="w-full text-caption text-muted-foreground">
            {modeOptions.find((option) => option.id === preferences.mode)?.hint}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Posição dos toasts</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex flex-wrap gap-2">
            {toastPositions.map((position) => (
              <Button
                key={position}
                type="button"
                size="sm"
                variant={preferences.toastPosition === position ? 'default' : 'outline'}
                aria-pressed={preferences.toastPosition === position}
                onClick={() => setPreferences({ toastPosition: position })}
              >
                {toastLabels[position]}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-fit"
            onClick={() => toast.success('Toast de teste')}
          >
            Testar toast
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Comportamento</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={preferences.clearDraftOnSubmit ? 'default' : 'outline'}
              aria-pressed={preferences.clearDraftOnSubmit}
              onClick={() => setPreferences({ clearDraftOnSubmit: true })}
            >
              Limpar rascunho no submit
            </Button>
            <Button
              type="button"
              size="sm"
              variant={!preferences.clearDraftOnSubmit ? 'default' : 'outline'}
              aria-pressed={!preferences.clearDraftOnSubmit}
              onClick={() => setPreferences({ clearDraftOnSubmit: false })}
            >
              Manter rascunho após submit
            </Button>
          </div>
          <p className="text-caption text-muted-foreground">
            Vale para formulários com draft. Padrão: limpar no submit.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tabelas</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {densityOptions.map((option) => (
              <Button
                key={option.id}
                type="button"
                size="sm"
                variant={preferences.tableDensity === option.id ? 'default' : 'outline'}
                aria-pressed={preferences.tableDensity === option.id}
                onClick={() => setPreferences({ tableDensity: option.id })}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={preferences.tableGridVertical ? 'default' : 'outline'}
              aria-pressed={preferences.tableGridVertical}
              onClick={() =>
                setPreferences({ tableGridVertical: !preferences.tableGridVertical })
              }
            >
              Linhas verticais
            </Button>
            <Button
              type="button"
              size="sm"
              variant={preferences.tableGridHorizontal ? 'default' : 'outline'}
              aria-pressed={preferences.tableGridHorizontal}
              onClick={() =>
                setPreferences({ tableGridHorizontal: !preferences.tableGridHorizontal })
              }
            >
              Linhas horizontais
            </Button>
          </div>
          <p className="text-caption text-muted-foreground">
            Densidade e grade valem para todas as tabelas. Padrão: confortável, só linhas verticais.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
