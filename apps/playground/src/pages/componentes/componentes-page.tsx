import { Tabs, TabsContent, TabsList, TabsTrigger } from '@cristian-israel/ilumea_ui'

import { BaseSections } from './base-sections'
import { FeedbackSections } from './feedback-sections'
import { FormSections } from './form-sections'
import { OverlaySections } from './overlay-sections'

export function ComponentesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-8">
      <div>
        <h1 className="font-heading text-title font-medium">Componentes</h1>
        <p className="text-body text-muted-foreground">
          Galeria das peças de `@cristian-israel/ilumea_ui` e dos managers do app-kit.
        </p>
      </div>

      <Tabs defaultValue="base">
        <TabsList>
          <TabsTrigger value="base">Base</TabsTrigger>
          <TabsTrigger value="formulario">Formulário</TabsTrigger>
          <TabsTrigger value="overlays">Overlays</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>
        <TabsContent value="base">
          <BaseSections />
        </TabsContent>
        <TabsContent value="formulario">
          <FormSections />
        </TabsContent>
        <TabsContent value="overlays">
          <OverlaySections />
        </TabsContent>
        <TabsContent value="feedback">
          <FeedbackSections />
        </TabsContent>
      </Tabs>
    </div>
  )
}
