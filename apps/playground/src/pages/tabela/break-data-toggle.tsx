import { breakDataLabels, breakDataModes, type BreakDataMode } from '../../mocks/clientes-break'

type BreakDataToggleProps = {
  value: BreakDataMode
  onChange: (mode: BreakDataMode) => void
}

/** Chrome de laboratório — não faz parte do design sob teste. */
export function BreakDataToggle({ value, onChange }: BreakDataToggleProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center">
      <div
        role="group"
        aria-label="Dataset da tabela"
        className="pointer-events-auto flex gap-0.5 rounded-md border border-border bg-muted p-0.5 font-sans text-caption shadow-md"
      >
        {breakDataModes.map((mode) => {
          const active = mode === value
          return (
            <button
              key={mode}
              type="button"
              className={
                active
                  ? 'rounded-sm bg-card px-2.5 py-1 text-foreground shadow-sm'
                  : 'rounded-sm px-2.5 py-1 text-muted-foreground hover:text-foreground'
              }
              onClick={() => onChange(mode)}
            >
              {breakDataLabels[mode]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
