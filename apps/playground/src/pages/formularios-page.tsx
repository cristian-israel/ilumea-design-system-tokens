import {
  Form,
  FormDrawerLayout,
  FormModalLayout,
  FormPageShell,
  FormSheetLayout,
  closeFormModal,
  openFormModal,
  RHFCheckbox,
  RHFInput,
  RHFSingleSelect,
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
  toast,
} from '@ilumea/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { z } from 'zod'

const FORM_ID = 'pg-form-demo'
const schema = z.object({
  nome: z.string().min(1, 'Informe o nome'),
  cidade: z.string().min(1, 'Informe a cidade'),
  ativo: z.boolean(),
  canal: z.string().min(1, 'Escolha o canal'),
})

type FormValues = z.infer<typeof schema>

const defaultValues: FormValues = {
  nome: '',
  cidade: '',
  ativo: true,
  canal: '',
}

const canalOptions = [
  { label: 'Site', value: 'site' },
  { label: 'Indicação', value: 'indicacao' },
  { label: 'Feira', value: 'feira' },
]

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
      <RHFCheckbox formId={formId} control={control} name="ativo" label="Cliente ativo" />
    </>
  )
}

function useDemoForm(formId: string) {
  const action = useActionDialog()
  const { form, clearAll } = useFormWithDraft<FormValues>({
    formId,
    draft: true,
    draftMode: 'persist',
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

function PageDemo() {
  const { form, clearAll, submit, busy } = useDemoForm(`${FORM_ID}-page`)

  return (
    <Form {...form}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <FormPageShell
          title="Formulário (página)"
          description="FormBody + FormActions + useFormWithDraft (persist)."
          listPath="/"
          cols={2}
          actions={{
            busy,
            mode: 'create',
            onClear: clearAll,
            onCancel: () => undefined,
            showCancel: false,
          }}
        >
          <DemoFields formId={`${FORM_ID}-page`} control={form.control} />
        </FormPageShell>
      </form>
    </Form>
  )
}

function ModalDemoForm({ onClose }: { onClose: () => void }) {
  const { form, clearAll, submit, busy } = useDemoForm(`${FORM_ID}-modal`)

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
          <DemoFields formId={`${FORM_ID}-modal`} control={form.control} />
        </FormModalLayout>
      </form>
    </Form>
  )
}

export function FormulariosPage() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const sheetForm = useDemoForm(`${FORM_ID}-sheet`)
  const drawerForm = useDemoForm(`${FORM_ID}-drawer`)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-8">
      <div>
        <h1 className="font-heading text-title font-medium">Formulários</h1>
        <p className="text-body text-muted-foreground">
          Mesmo miolo (RHF + draft) em página, modal, sheet e drawer. Preferências controlam limpar
          rascunho no submit.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={() =>
            openFormModal({
              id: 'pg-form-modal',
              title: 'Novo (modal)',
              description: 'FormModalLayout — uma fileira de ações.',
              size: 'lg',
              content: <ModalDemoForm onClose={() => closeFormModal('pg-form-modal')} />,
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

      <PageDemo />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>Novo (sheet)</SheetTitle>
            <SheetDescription>FormSheetLayout</SheetDescription>
          </SheetHeader>
          <Form {...sheetForm.form}>
            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={(event) => {
                event.preventDefault()
                void sheetForm.submit().then(() => setSheetOpen(false))
              }}
            >
              <FormSheetLayout
                cols={1}
                actions={{
                  busy: sheetForm.busy,
                  mode: 'create',
                  onCancel: () => setSheetOpen(false),
                  onClear: sheetForm.clearAll,
                }}
              >
                <DemoFields formId={`${FORM_ID}-sheet`} control={sheetForm.form.control} />
              </FormSheetLayout>
            </form>
          </Form>
        </SheetContent>
      </Sheet>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Novo (drawer)</DrawerTitle>
            <DrawerDescription>FormDrawerLayout</DrawerDescription>
          </DrawerHeader>
          <Form {...drawerForm.form}>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void drawerForm.submit().then(() => setDrawerOpen(false))
              }}
            >
              <FormDrawerLayout
                cols={1}
                actions={{
                  busy: drawerForm.busy,
                  mode: 'create',
                  onCancel: () => setDrawerOpen(false),
                  onClear: drawerForm.clearAll,
                }}
              >
                <DemoFields formId={`${FORM_ID}-drawer`} control={drawerForm.form.control} />
              </FormDrawerLayout>
            </form>
          </Form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
