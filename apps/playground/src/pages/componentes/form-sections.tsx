import { Stepper } from '@cristian-israel/ilumea_app_kit'
import { useState } from 'react'
import {
  ArrayInput,
  Checkbox,
  DatePicker,
  Input,
  Label,
  MultiSelect,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SingleSelect,
  Slider,
  Switch,
  Textarea,
} from '@cristian-israel/ilumea_ui'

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
  const [enabled, setEnabled] = useState(true)
  const [radixValue, setRadixValue] = useState('ativo')
  const [singleValue, setSingleValue] = useState('ativo')
  const [multiValue, setMultiValue] = useState<string[]>(['cidade-1', 'cidade-2'])
  const [dateValue, setDateValue] = useState('2026-03-12')
  const [radioValue, setRadioValue] = useState('email')
  const [sliderValue, setSliderValue] = useState([40])
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<string[]>(['front:clientes', 'front:tickets'])
  const [ids, setIds] = useState<number[]>([12, 46])

  return (
    <div className="flex flex-col gap-4">
      <ComponentSection title="Stepper" description="Casca multi-etapa; host valida e renderiza o corpo.">
        <Stepper
          className="max-w-2xl"
          current={step}
          onCurrentChange={setStep}
          steps={[
            { id: 'dados', label: 'Dados', description: 'Identificação' },
            { id: 'revisao', label: 'Revisão' },
            { id: 'envio', label: 'Envio' },
          ]}
          onFinish={() => setStep(0)}
        >
          <p className="text-body text-muted-foreground">
            Passo atual: <strong className="text-foreground">{['Dados', 'Revisão', 'Envio'][step]}</strong>
          </p>
        </Stepper>
      </ComponentSection>

      <ComponentSection title="Input" description="Campo de texto.">
        <div className="flex max-w-sm flex-col gap-1">
          <Label htmlFor="demo-input">Nome</Label>
          <Input id="demo-input" placeholder="Digite…" defaultValue="Ilumea" />
        </div>
      </ComponentSection>

      <ComponentSection title="Textarea" description="Texto multilinha.">
        <div className="flex max-w-sm flex-col gap-1">
          <Label htmlFor="demo-textarea">Observações</Label>
          <Textarea id="demo-textarea" placeholder="Escreva aqui…" defaultValue="Notas do cliente." />
        </div>
      </ComponentSection>

      <ComponentSection title="Label" description="Rótulo de formulário (com Input acima).">
        <p className="text-body text-muted-foreground">Usado junto de Input, Select e Switch.</p>
      </ComponentSection>

      <ComponentSection
        title="Checkbox"
        description="Só para multi-select de opções. Boolean usa Switch."
      >
        <label className="flex items-center gap-2 text-body">
          <Checkbox checked={checked} onCheckedChange={(value) => setChecked(value === true)} />
          <span>Incluir na lista</span>
        </label>
      </ComponentSection>

      <ComponentSection title="Switch" description="Controle padrão para valor booleano.">
        <div className="flex items-center gap-3">
          <Switch id="demo-switch" checked={enabled} onCheckedChange={setEnabled} />
          <Label htmlFor="demo-switch">{enabled ? 'Ativo' : 'Inativo'}</Label>
          <Switch size="sm" checked={enabled} onCheckedChange={setEnabled} />
        </div>
      </ComponentSection>

      <ComponentSection title="Radio Group" description="Escolha exclusiva.">
        <RadioGroup value={radioValue} onValueChange={setRadioValue}>
          <label className="flex items-center gap-2 text-body">
            <RadioGroupItem value="email" id="radio-email" />
            <span>E-mail</span>
          </label>
          <label className="flex items-center gap-2 text-body">
            <RadioGroupItem value="sms" id="radio-sms" />
            <span>SMS</span>
          </label>
          <label className="flex items-center gap-2 text-body">
            <RadioGroupItem value="push" id="radio-push" />
            <span>Push</span>
          </label>
        </RadioGroup>
      </ComponentSection>

      <ComponentSection title="Slider" description={`Valor: ${sliderValue[0]}`}>
        <div className="max-w-sm">
          <Slider value={sliderValue} onValueChange={setSliderValue} max={100} step={1} />
        </div>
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

      <ComponentSection
        title="ArrayInput"
        description="Lista de escalares (string[] / number[]). Chips ou list; RHF via RHFArrayInput."
      >
        <div className="grid max-w-md gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="demo-array-chips">Permissões (chips)</Label>
            <ArrayInput
              id="demo-array-chips"
              value={tags}
              onChange={setTags}
              placeholder="Digite e pressione Enter…"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="demo-array-list">IDs (list + reorder)</Label>
            <ArrayInput
              id="demo-array-list"
              valueType="number"
              variant="list"
              reorderable
              value={ids}
              onChange={setIds}
              placeholder="Número + Enter…"
            />
          </div>
        </div>
      </ComponentSection>
    </div>
  )
}
