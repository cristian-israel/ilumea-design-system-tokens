import { FloatingBar, FloatingSegmentedControl, type FloatingSegmentedOption } from '@cristian-israel/ilumea_ui'

import { breakDataLabels, breakDataModes, type BreakDataMode } from '../../mocks/clientes-break'

type BreakDataToggleProps = {
  value: BreakDataMode
  onChange: (mode: BreakDataMode) => void
}

const breakDataOptions: readonly FloatingSegmentedOption<BreakDataMode>[] = breakDataModes.map(
  (mode) => ({
    value: mode,
    label: breakDataLabels[mode],
  }),
)

/** Chrome de laboratório — usa FloatingBar + FloatingSegmentedControl do @cristian-israel/ilumea_ui. */
export function BreakDataToggle({ value, onChange }: BreakDataToggleProps) {
  return (
    <FloatingBar aria-label="Dataset da tabela">
      <FloatingSegmentedControl
        aria-label="Dataset da tabela"
        options={breakDataOptions}
        value={value}
        onValueChange={onChange}
      />
    </FloatingBar>
  )
}
