import { Tabs, TabsContent, TabsList, TabsTrigger } from '@cristian-israel/ilumea_ui'
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  breakDataModes,
  resolveClientesBreakData,
  type BreakDataMode,
} from '../../mocks/clientes-break'
import { BasicaSections } from './basica-sections'
import { BreakDataToggle } from './break-data-toggle'
import { EstadoSections } from './estado-sections'
import { OrigemSection } from './origem-section'
import { ServidorSection } from './servidor-section'
import { ToolbarSections } from './toolbar-sections'

function parseBreakMode(raw: string | null): BreakDataMode {
  if (raw && (breakDataModes as string[]).includes(raw)) return raw as BreakDataMode
  return 'demo'
}

export function TabelaPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [mode, setMode] = useState<BreakDataMode>(() => parseBreakMode(searchParams.get('data')))

  const rows = useMemo(() => resolveClientesBreakData(mode), [mode])

  const onModeChange = useCallback(
    (next: BreakDataMode) => {
      setMode(next)
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          if (next === 'demo') params.delete('data')
          else params.set('data', next)
          return params
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6">
      <div>
        <h1 className="font-heading text-title font-medium">Galeria de tabelas</h1>
        <p className="text-body text-muted-foreground">
          Variações padronizadas da DataTable. A tabela não busca dado; os botões só disparam
          callbacks. Toggle Demo/Worst no rodapé (laboratório).
        </p>
      </div>

      <Tabs defaultValue="basica">
        <TabsList>
          <TabsTrigger value="basica">Básica</TabsTrigger>
          <TabsTrigger value="toolbar">Toolbar</TabsTrigger>
          <TabsTrigger value="origem">Origem</TabsTrigger>
          <TabsTrigger value="estados">Estados</TabsTrigger>
          <TabsTrigger value="servidor">Servidor</TabsTrigger>
        </TabsList>
        <TabsContent value="basica">
          <BasicaSections data={rows} />
        </TabsContent>
        <TabsContent value="toolbar">
          <div className="flex flex-col gap-4">
            <ToolbarSections />
          </div>
        </TabsContent>
        <TabsContent value="origem">
          <OrigemSection />
        </TabsContent>
        <TabsContent value="estados">
          <EstadoSections />
        </TabsContent>
        <TabsContent value="servidor">
          <ServidorSection />
        </TabsContent>
      </Tabs>

      <BreakDataToggle value={mode} onChange={onModeChange} />
    </div>
  )
}
