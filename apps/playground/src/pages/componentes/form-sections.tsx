import { useState } from 'react'
import {
  Checkbox,
  DatePicker,
  Input,
  Label,
  MultiSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SingleSelect,
} from '@ilumea/ui'

import { ComponentSection } from './section'

const statusOptions = [
  { label: 'Ativo', value: 'ativo' },
  { label: 'Pendente', value: 'pendente' },
  { label: 'Bloqueado', value: 'bloqueado' },
]

const manyCityOptions = Array.from({ length: 40 }, (_, index) => {
  const n = index + 1
  return { label: `Cidade ${String(n).padStart(2, '0')}`, value: `cidade-${n}` }
})

export function FormSections() {
  const [checked, setChecked] = useState(true)
  const [radixValue, setRadixValue] = useState('ativo')
  const [singleValue, setSingleValue] = useState('ativo')
  const [multiValue, setMultiValue] = useState<string[]>(['cidade-1', 'cidade-2'])
  const [dateValue, setDateValue] = useState('2026-03-12')

  return (
    <div className="flex flex-col gap-4">
      <ComponentSection title="Input" description="Campo de texto.">
        <div className="flex max-w-sm flex-col gap-1">
          <Label htmlFor="demo-input">Nome</Label>
          <Input id="demo-input" placeholder="Digite…" defaultValue="Ilumea" />
        </div>
      </ComponentSection>

      <ComponentSection title="Label" description="Rótulo de formulário (com Input acima).">
        <p className="text-body text-muted-foreground">Usado junto de Input, Select e Checkbox.</p>
      </ComponentSection>

      <ComponentSection title="Checkbox">
        <label className="flex items-center gap-2 text-body">
          <Checkbox checked={checked} onCheckedChange={(value) => setChecked(value === true)} />
          <span>Aceito os termos</span>
        </label>
      </ComponentSection>

      <ComponentSection
        title="Select (primitivo)"
        description="Radix — listas curtas sem busca (boolean, modo de data, etc.)."
      >
        <div className="max-w-xs">
          <Select value={radixValue} onValueChange={setRadixValue}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ativo">Ativo</SelectItem>
              <SelectItem value="pendente">Pendente</SelectItem>
              <SelectItem value="bloqueado">Bloqueado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </ComponentSection>

      <ComponentSection
        title="SingleSelect"
        description="Combobox com busca (searchable=true por padrão) e limite de itens exibidos."
      >
        <div className="max-w-xs">
          <SingleSelect
            options={statusOptions}
            value={singleValue}
            onChange={setSingleValue}
            placeholder="Status"
          />
        </div>
      </ComponentSection>

      <ComponentSection
        title="MultiSelect"
        description="Busca, selecionar/desmarcar todos (dos exibidos) e hint quando há mais dados que o limite."
      >
        <div className="max-w-sm">
          <MultiSelect
            options={manyCityOptions}
            value={multiValue}
            onChange={setMultiValue}
            placeholder="Cidades"
            maxDisplayedOptions={12}
            showSelected
          />
        </div>
      </ComponentSection>

      <ComponentSection title="DatePicker" description="Sem input nativo de data.">
        <div className="max-w-xs">
          <DatePicker value={dateValue} onChange={setDateValue} placeholder="Selecione a data" />
        </div>
      </ComponentSection>
    </div>
  )
}
