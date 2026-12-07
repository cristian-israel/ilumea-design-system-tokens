import { useUIStore } from '@cristian-israel/ilumea_ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { z } from 'zod'

import { Form } from '../form/form-field'
import { FormFieldSlot } from '../form/form-body'
import { FormModalLayout } from '../form/form-modal'
import { RHFArrayInput } from '../form/rhf-array-input'
import { RHFInput } from '../form/rhf-input'
import { RHFTextarea } from '../form/rhf-textarea'
import { useFormWithDraft } from '../form/use-form-with-draft'
import {
  SYSTEM_NOTIFICATION_MESSAGE_LIMIT,
  SYSTEM_NOTIFICATION_TITLE_LIMIT,
  type CreateSystemNotificationInput,
} from './types'

export const NOTIFICATION_FORM_MODAL_ID = 'system-notification-form'
export const SYSTEM_NOTIFICATION_FORM_ID = 'system-notification-create'

function emptyToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

const notificationFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(SYSTEM_NOTIFICATION_TITLE_LIMIT.min, `O título precisa ter pelo menos ${SYSTEM_NOTIFICATION_TITLE_LIMIT.min} caracteres`)
      .max(SYSTEM_NOTIFICATION_TITLE_LIMIT.max, `O título pode ter no máximo ${SYSTEM_NOTIFICATION_TITLE_LIMIT.max} caracteres`),
    message: z
      .string()
      .trim()
      .min(
        SYSTEM_NOTIFICATION_MESSAGE_LIMIT.min,
        `A mensagem precisa ter pelo menos ${SYSTEM_NOTIFICATION_MESSAGE_LIMIT.min} caracteres`,
      )
      .max(
        SYSTEM_NOTIFICATION_MESSAGE_LIMIT.max,
        `A mensagem pode ter no máximo ${SYSTEM_NOTIFICATION_MESSAGE_LIMIT.max} caracteres`,
      ),
    hrefInternal: z.string(),
    hrefExternal: z.string(),
    cargoIds: z.array(z.number()),
    setorIds: z.array(z.number()),
    userIds: z.array(z.number()),
  })
  .superRefine((values, ctx) => {
    const internal = values.hrefInternal.trim()
    if (internal) {
      if (!internal.startsWith('/') || internal.startsWith('//')) {
        ctx.addIssue({
          code: 'custom',
          path: ['hrefInternal'],
          message: 'Use um path absoluto da app, ex. /preferencias',
        })
      }
    }
    const external = values.hrefExternal.trim()
    if (external) {
      try {
        const url = new URL(external)
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          throw new Error('protocol')
        }
      } catch {
        ctx.addIssue({
          code: 'custom',
          path: ['hrefExternal'],
          message: 'Informe uma URL http(s) válida',
        })
      }
    }
  })

type NotificationFormValues = z.infer<typeof notificationFormSchema>

function positiveIds(values: number[]) {
  return [...new Set(values.filter((value) => Number.isFinite(value) && value > 0))]
}

export type SystemNotificationFormProps = {
  audience?: boolean
  onSubmit: (input: CreateSystemNotificationInput) => Promise<void>
  onClose: () => void
}

export function SystemNotificationForm({
  audience = false,
  onSubmit,
  onClose,
}: SystemNotificationFormProps) {
  const [busy, setBusy] = useState(false)
  const { form, clearAll } = useFormWithDraft<NotificationFormValues>({
    formId: SYSTEM_NOTIFICATION_FORM_ID,
    draft: true,
    draftMode: 'persist',
    draftKey: SYSTEM_NOTIFICATION_FORM_ID,
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      title: '',
      message: '',
      hrefInternal: '',
      hrefExternal: '',
      cargoIds: [],
      setorIds: [],
      userIds: [],
    },
  })

  const submit = form.handleSubmit(async (values) => {
    setBusy(true)
    try {
      await onSubmit({
        title: values.title.trim(),
        message: values.message.trim(),
        hrefInternal: emptyToNull(values.hrefInternal),
        hrefExternal: emptyToNull(values.hrefExternal),
        cargoIds: audience ? positiveIds(values.cargoIds) : undefined,
        setorIds: audience ? positiveIds(values.setorIds) : undefined,
        userIds: audience ? positiveIds(values.userIds) : undefined,
      })
      onClose()
    } finally {
      setBusy(false)
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={submit}>
        <FormModalLayout
          cols={2}
          actions={{
            mode: 'create',
            busy,
            onCancel: onClose,
            onClear: clearAll,
          }}
        >
          <FormFieldSlot colSpan={2}>
            <RHFInput
              formId={SYSTEM_NOTIFICATION_FORM_ID}
              control={form.control}
              name="title"
              label="Título"
              required
              maxLength={SYSTEM_NOTIFICATION_TITLE_LIMIT.max}
              description={`De ${SYSTEM_NOTIFICATION_TITLE_LIMIT.min} a ${SYSTEM_NOTIFICATION_TITLE_LIMIT.max} caracteres`}
            />
          </FormFieldSlot>
          <FormFieldSlot colSpan={2}>
            <RHFTextarea
              formId={SYSTEM_NOTIFICATION_FORM_ID}
              control={form.control}
              name="message"
              label="Mensagem"
              required
              maxLength={SYSTEM_NOTIFICATION_MESSAGE_LIMIT.max}
              description={`De ${SYSTEM_NOTIFICATION_MESSAGE_LIMIT.min} a ${SYSTEM_NOTIFICATION_MESSAGE_LIMIT.max} caracteres`}
            />
          </FormFieldSlot>
          <RHFInput
            formId={SYSTEM_NOTIFICATION_FORM_ID}
            control={form.control}
            name="hrefInternal"
            label="Rota interna"
            placeholder="/preferencias"
            description="Opcional. Path absoluto da app."
          />
          <RHFInput
            formId={SYSTEM_NOTIFICATION_FORM_ID}
            control={form.control}
            name="hrefExternal"
            label="Link externo"
            placeholder="https://…"
            description="Opcional. Pode coexistir com a rota interna."
          />
          {audience ? (
            <>
              <FormFieldSlot colSpan={2}>
                <p className="text-caption text-muted-foreground">
                  Sem cargo, setor ou usuário, todo mundo recebe. Com algum id, só quem coincide recebe.
                </p>
              </FormFieldSlot>
              <RHFArrayInput
                formId={SYSTEM_NOTIFICATION_FORM_ID}
                control={form.control}
                name="cargoIds"
                valueType="number"
                label="Cargos"
                placeholder="ID do cargo"
              />
              <RHFArrayInput
                formId={SYSTEM_NOTIFICATION_FORM_ID}
                control={form.control}
                name="setorIds"
                valueType="number"
                label="Setores"
                placeholder="ID do setor"
              />
              <FormFieldSlot colSpan={2}>
                <RHFArrayInput
                  formId={SYSTEM_NOTIFICATION_FORM_ID}
                  control={form.control}
                  name="userIds"
                  valueType="number"
                  label="Usuários"
                  placeholder="ID do usuário"
                />
              </FormFieldSlot>
            </>
          ) : null}
        </FormModalLayout>
      </form>
    </Form>
  )
}

export function openSystemNotificationFormModal({
  audience,
  onSubmit,
}: {
  audience?: boolean
  onSubmit: (input: CreateSystemNotificationInput) => Promise<void>
}): () => void {
  const open = () => {
    useUIStore.getState().openModal({
      id: NOTIFICATION_FORM_MODAL_ID,
      title: 'Nova notificação',
      size: 'lg',
      content: (
        <SystemNotificationForm
          audience={audience}
          onSubmit={onSubmit}
          onClose={() => useUIStore.getState().closeModal(NOTIFICATION_FORM_MODAL_ID)}
        />
      ),
    })
  }

  const timer = window.setTimeout(open, 0)
  return () => window.clearTimeout(timer)
}
