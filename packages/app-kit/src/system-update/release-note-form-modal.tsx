import { useUIStore } from '@cristian-israel/ilumea_ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { z } from 'zod'

import { Form } from '../form/form-field'
import { FormModalLayout } from '../form/form-modal'
import { RHFArrayInput } from '../form/rhf-array-input'
import { RHFInput } from '../form/rhf-input'
import { RHFSwitch } from '../form/rhf-switch'
import { RHFTextarea } from '../form/rhf-textarea'
import { useFormWithDraft } from '../form/use-form-with-draft'
import type { CreateSystemReleaseNoteInput } from './types'

export const RELEASE_NOTE_FORM_MODAL_ID = 'system-release-note-form'
const RELEASE_NOTE_FORM_ID = 'system-release-note-create'

const releaseNoteFormSchema = z.object({
  version: z.string().trim().min(1, 'Informe a versão'),
  title: z.string().trim().min(1, 'Informe o título'),
  summary: z.string().trim().optional(),
  highlights: z.array(z.string()).superRefine((items, ctx) => {
    const filled = items.map((item) => item.trim()).filter(Boolean)
    if (filled.length === 0) {
      ctx.addIssue({ code: 'custom', message: 'Informe ao menos um tópico' })
    }
  }),
  notifyUsersModal: z.boolean(),
  cargoIds: z.array(z.number()),
  setorIds: z.array(z.number()),
  userIds: z.array(z.number()),
})

type ReleaseNoteFormValues = z.infer<typeof releaseNoteFormSchema>

function positiveIds(values: number[]) {
  return [...new Set(values.filter((value) => Number.isFinite(value) && value > 0))]
}

function ReleaseNoteForm({
  defaultVersion,
  audience = false,
  onSubmit,
}: {
  defaultVersion?: string
  audience?: boolean
  onSubmit: (input: CreateSystemReleaseNoteInput) => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const { form, clearAll } = useFormWithDraft<ReleaseNoteFormValues>({
    formId: RELEASE_NOTE_FORM_ID,
    draft: true,
    draftMode: 'persist',
    draftKey: RELEASE_NOTE_FORM_ID,
    resolver: zodResolver(releaseNoteFormSchema),
    defaultValues: {
      version: defaultVersion ?? '',
      title: '',
      summary: '',
      highlights: [],
      notifyUsersModal: false,
      cargoIds: [],
      setorIds: [],
      userIds: [],
    },
  })

  const submit = form.handleSubmit(async (values) => {
    setBusy(true)
    try {
      await onSubmit({
        version: values.version.trim(),
        title: values.title.trim(),
        summary: values.summary?.trim() || undefined,
        highlights: values.highlights.map((item) => item.trim()).filter(Boolean),
        notifyUsersModal: values.notifyUsersModal,
        cargoIds: audience ? positiveIds(values.cargoIds) : undefined,
        setorIds: audience ? positiveIds(values.setorIds) : undefined,
        userIds: audience ? positiveIds(values.userIds) : undefined,
      })
      useUIStore.getState().closeModal(RELEASE_NOTE_FORM_MODAL_ID)
    } finally {
      setBusy(false)
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={submit}>
        <FormModalLayout
          cols={1}
          actions={{
            mode: 'create',
            busy,
            onCancel: () => useUIStore.getState().closeModal(RELEASE_NOTE_FORM_MODAL_ID),
            onClear: clearAll,
          }}
        >
          <RHFInput
            formId={RELEASE_NOTE_FORM_ID}
            control={form.control}
            name="version"
            label="Versão"
            required
            placeholder="2.5.0"
          />
          <RHFInput
            formId={RELEASE_NOTE_FORM_ID}
            control={form.control}
            name="title"
            label="Título"
            required
          />
          <RHFTextarea
            formId={RELEASE_NOTE_FORM_ID}
            control={form.control}
            name="summary"
            label="Resumo"
            placeholder="Opcional"
          />
          <RHFArrayInput
            formId={RELEASE_NOTE_FORM_ID}
            control={form.control}
            name="highlights"
            label="Tópicos"
            required
            placeholder="Adicionar tópico"
          />
          <RHFSwitch
            formId={RELEASE_NOTE_FORM_ID}
            control={form.control}
            name="notifyUsersModal"
            label="Exibir modal de novidades aos usuários"
          />
          {audience ? (
            <>
              <p className="text-caption text-muted-foreground">
                Sem cargo, setor ou usuário, todo mundo que abre a tela vê a nota. O administrador sempre vê.
              </p>
              <RHFArrayInput
                formId={RELEASE_NOTE_FORM_ID}
                control={form.control}
                name="cargoIds"
                valueType="number"
                label="Cargos"
                placeholder="ID do cargo"
              />
              <RHFArrayInput
                formId={RELEASE_NOTE_FORM_ID}
                control={form.control}
                name="setorIds"
                valueType="number"
                label="Setores"
                placeholder="ID do setor"
              />
              <RHFArrayInput
                formId={RELEASE_NOTE_FORM_ID}
                control={form.control}
                name="userIds"
                valueType="number"
                label="Usuários"
                placeholder="ID do usuário"
              />
            </>
          ) : null}
        </FormModalLayout>
      </form>
    </Form>
  )
}

export function openReleaseNoteFormModal({
  defaultVersion,
  audience,
  onSubmit,
}: {
  defaultVersion?: string
  audience?: boolean
  onSubmit: (input: CreateSystemReleaseNoteInput) => Promise<void>
}): () => void {
  const open = () => {
    useUIStore.getState().openModal({
      id: RELEASE_NOTE_FORM_MODAL_ID,
      title: 'Nova nota de versão',
      description: 'O destaque da última atualização usa a nota mais recente.',
      size: 'lg',
      content: (
        <ReleaseNoteForm defaultVersion={defaultVersion} audience={audience} onSubmit={onSubmit} />
      ),
    })
  }

  const timer = window.setTimeout(open, 0)
  return () => window.clearTimeout(timer)
}
