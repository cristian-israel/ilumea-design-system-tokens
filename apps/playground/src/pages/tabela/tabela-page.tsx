import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ilumea/ui'

import { BasicaSections } from './basica-sections'
import { EstadoSections } from './estado-sections'
import { OrigemSection } from './origem-section'
import { ServidorSection } from './servidor-section'
import { ToolbarSections } from './toolbar-sections'

export function TabelaPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-8">
      <div>
        <h1 className="font-heading text-title font-medium">Galeria de tabelas</h1>
        <p className="text-body text-muted-foreground">
          Variações padronizadas da DataTable. A tabela não busca dado; os botões só disparam
          callbacks.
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
          <BasicaSections />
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
    </div>
  )
}
