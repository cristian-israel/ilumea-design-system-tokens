import {
  Form,
  FormDrawerLayout,
  FormModalLayout,
  FormPageShell,
  FormSheetLayout,
  closeFormModal,
  openFormModal,
  RHFArrayInput,
  RHFInput,
  RHFSingleSelect,
  RHFSwitch,
  useActionDialog,
  useFormWithDraft,
} from '@ilumea/app-kit'
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@ilumea/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { z } from 'zod'

const schema = z.object({
  nome: z.string().min(1, 'Informe o nome'),
  cidade: z.string().min(1, 'Informe a cidade'),
  ativo: z.boolean(),
  canal: z.string().min(1, 'Escolha o canal'),
  tags: z.array(z.string()),
})

type FormValues = z.infer<typeof schema>

type DraftKind = 'persist' | 'cache' | 'none'

const defaultValues: FormValues = {
  nome: '',
  cidade: '',
  ativo: true,
  canal: '',
  tags: [],
}

const canalOptions = [
  { label: 'Site', value: 'site' },
  { label: 'Indicação', value: 'indicacao' },
  { label: 'Feira', value: 'feira' },
]

const draftCopy: Record<DraftKind, { title: string; description: string }> = {
  persist: {
    title: 'Persist',
    description:
      'draft: true + draftMode: persist — rascunho no localStorage; sobrevive a reload.',
  },
  cache: {
    title: 'Cache',
    description:
      'draft: true + draftMode: cache — rascunho só em memória (aba/sessão); some no reload.',
  },
  none: {
    title: 'Sem rascunho',
    description: 'draft: false — só RHF; Limpar = reset; nada fica guardado.',
  },
}

function DemoFields({
  formId,
  control,
}: {
  formId: string
  control: ReturnType<typeof useFormWithDraft<FormValues>>['form']['control']
}) {
  return (
    <>
      <RHFInput formId={formId} control={control} name="nome" label="Nome" required />
      <RHFInput formId={formId} control={control} name="cidade" label="Cidade" required />
      <RHFSingleSelect
        formId={formId}
        control={control}
        name="canal"
        label="Canal"
        options={canalOptions}
        required
        placeholder="Selecione"
      />
      <RHFArrayInput
        formId={formId}
        control={control}
        name="tags"
        label="Etiquetas"
        placeholder="Digite e pressione Enter…"
      />
      <RHFSwitch formId={formId} control={control} name="ativo" label="Cliente ativo" />
    </>
  )
}

function useDemoForm(formId: string, kind: DraftKind) {
  const action = useActionDialog()
  const { form, clearAll } = useFormWithDraft<FormValues>({
    formId,
    draft: kind !== 'none',
    draftMode: kind === 'persist' ? 'persist' : 'cache',
    resolver: zodResolver(schema),
    defaultValues,
  })

  const submit = form.handleSubmit((values) =>
    action.run({ pending: 'Salvando…', success: 'Cliente salvo' }, async () => {
      await new Promise((r) => setTimeout(r, 500))
      toast.success('Salvo', { description: values.nome })
    }),
  )

  return { form, clearAll, submit, busy: action.busy }
}

function ModalDemoForm({ formId, kind, onClose }: { formId: string; kind: DraftKind; onClose: () => void }) {
  const { form, clearAll, submit, busy } = useDemoForm(formId, kind)

  return (
    <Form {...form}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void submit().then(() => onClose())
        }}
      >
        <FormModalLayout
          cols={2}
          actions={{
            busy,
            mode: 'create',
            onCancel: onClose,
            onClear: clearAll,
          }}
        >
          <DemoFields formId={formId} control={form.control} />
        </FormModalLayout>
      </form>
    </Form>
  )
}

function DraftComboPanel({ kind }: { kind: DraftKind }) {
  const pageId = `pg-form-${kind}-page`
  const modalId = `pg-form-${kind}-modal`
  const sheetId = `pg-form-${kind}-sheet`
  const drawerId = `pg-form-${kind}-drawer`
  const overlayModalId = `pg-form-overlay-${kind}`

  const [sheetOpen, setSheetOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const page = useDemoForm(pageId, kind)
  const sheet = useDemoForm(sheetId, kind)
  const drawer = useDemoForm(drawerId, kind)
  const copy = draftCopy[kind]

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body text-muted-foreground">{copy.description}</p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={() =>
            openFormModal({
              id: overlayModalId,
              title: `Novo (modal · ${copy.title})`,
              description: copy.description,
              size: 'lg',
              content: (
                <ModalDemoForm
                  formId={modalId}
                  kind={kind}
                  onClose={() => closeFormModal(overlayModalId)}
                />
              ),
            })
          }
        >
          Abrir modal
        </Button>
        <Button type="button" variant="secondary" onClick={() => setSheetOpen(true)}>
          Abrir sheet
        </Button>
        <Button type="button" variant="outline" onClick={() => setDrawerOpen(true)}>
          Abrir drawer
        </Button>
      </div>

      <Form {...page.form}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void page.submit()
          }}
        >
          <FormPageShell
            title={`Formulário (página · ${copy.title})`}
            description={copy.description}
            listPath="/formularios"
            cols={2}
            actions={{
              busy: page.busy,
              mode: 'create',
              onClear: page.clearAll,
              onCancel: () => undefined,
              showCancel: false,
            }}
          >
            <DemoFields formId={pageId} control={page.form.control} />
          </FormPageShell>
        </form>
      </Form>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>Novo (sheet · {copy.title})</SheetTitle>
            <SheetDescription>{copy.description}</SheetDescription>
          </SheetHeader>
          <Form {...sheet.form}>
            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={(event) => {
                event.preventDefault()
                void sheet.submit().then(() => setSheetOpen(false))
              }}
            >
              <FormSheetLayout
                cols={1}
                actions={{
                  busy: sheet.busy,
                  mode: 'create',
                  onCancel: () => setSheetOpen(false),
                  onClear: sheet.clearAll,
                }}
              >
                <DemoFields formId={sheetId} control={sheet.form.control} />
              </FormSheetLayout>
            </form>
          </Form>
        </SheetContent>
      </Sheet>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Novo (drawer · {copy.title})</DrawerTitle>
            <DrawerDescription>{copy.description}</DrawerDescription>
          </DrawerHeader>
          <Form {...drawer.form}>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void drawer.submit().then(() => setDrawerOpen(false))
              }}
            >
              <FormDrawerLayout
                cols={1}
                actions={{
                  busy: drawer.busy,
                  mode: 'create',
                  onCancel: () => setDrawerOpen(false),
                  onClear: drawer.clearAll,
                }}
              >
                <DemoFields formId={drawerId} control={drawer.form.control} />
              </FormDrawerLayout>
            </form>
          </Form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export function FormulariosPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-8">
      <div>
        <h1 className="font-heading text-title font-medium">Formulários</h1>
        <p className="text-body text-muted-foreground">
          Combinações de host (página, modal, sheet, drawer) × modo de rascunho. Preferências
          controlam limpar rascunho no submit.
        </p>
      </div>

      <Tabs defaultValue="persist">
        <TabsList>
          <TabsTrigger value="persist">Persist</TabsTrigger>
          <TabsTrigger value="cache">Cache</TabsTrigger>
          <TabsTrigger value="none">Sem rascunho</TabsTrigger>
        </TabsList>
        <TabsContent value="persist">
          <DraftComboPanel kind="persist" />
        </TabsContent>
        <TabsContent value="cache">
          <DraftComboPanel kind="cache" />
        </TabsContent>
        <TabsContent value="none">
          <DraftComboPanel kind="none" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
