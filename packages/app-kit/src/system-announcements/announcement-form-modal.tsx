import { useUIStore } from '@cristian-israel/ilumea_ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { z } from 'zod'

import { Form } from '../form/form-field'
import { FormFieldSlot } from '../form/form-body'
import { FormModalLayout } from '../form/form-modal'
import { RHFArrayInput } from '../form/rhf-array-input'
import { RHFInput } from '../form/rhf-input'
import { RHFMultiSelect } from '../form/rhf-multi-select'
import { RHFRadioGroup } from '../form/rhf-radio-group'
import { RHFTextarea } from '../form/rhf-textarea'
import { useFormWithDraft } from '../form/use-form-with-draft'
import {
  SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT,
  SYSTEM_ANNOUNCEMENT_TITLE_LIMIT,
  type CreateSystemAnnouncementInput,
  type SystemAnnouncementDeliveryMode,
  type SystemAnnouncementSeverity,
  type SystemAnnouncementTargetOption,
} from './types'

export const ANNOUNCEMENT_FORM_MODAL_ID = 'system-announcement-form'
export const SYSTEM_ANNOUNCEMENT_FORM_ID = 'system-announcement-create'

const announcementFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.min, `O título precisa ter pelo menos ${SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.min} caracteres`)
    .max(SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.max, `O título pode ter no máximo ${SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.max} caracteres`),
  message: z
    .string()
    .trim()
    .min(
      SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.min,
      `A mensagem precisa ter pelo menos ${SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.min} caracteres`,
    )
    .max(
      SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.max,
      `A mensagem pode ter no máximo ${SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.max} caracteres`,
    ),
  severity: z.enum(['info', 'warning', 'destructive']),
  deliveryMode: z.enum(['instant', 'persistent']),
  durationMinutes: z.string().trim(),
  targets: z.array(z.string()),
  cargoIds: z.array(z.number()),
  setorIds: z.array(z.number()),
  userIds: z.array(z.number()),
})

type AnnouncementFormValues = z.infer<typeof announcementFormSchema>

function parseDuration(value: string): number | null {
  if (!value) return null
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  return Math.round(parsed)
}

function positiveIds(values: number[]) {
  return [...new Set(values.filter((value) => Number.isFinite(value) && value > 0))]
}

export type SystemAnnouncementFormProps = {
  supportsInstantOnly?: boolean
  targetOptions?: SystemAnnouncementTargetOption[]
  audience?: boolean
  onSubmit: (input: CreateSystemAnnouncementInput) => Promise<void>
  onClose: () => void
}

export function SystemAnnouncementForm({
  supportsInstantOnly = true,
  targetOptions,
  audience = false,
  onSubmit,
  onClose,
}: SystemAnnouncementFormProps) {
  const [busy, setBusy] = useState(false)
  const { form, clearAll } = useFormWithDraft<AnnouncementFormValues>({
    formId: SYSTEM_ANNOUNCEMENT_FORM_ID,
    draft: true,
    draftMode: 'persist',
    draftKey: SYSTEM_ANNOUNCEMENT_FORM_ID,
    resolver: zodResolver(announcementFormSchema),
    defaultValues: {
      title: '',
      message: '',
      severity: 'info',
      deliveryMode: supportsInstantOnly ? 'instant' : 'persistent',
      durationMinutes: '',
      targets: [],
      cargoIds: [],
      setorIds: [],
      userIds: [],
    },
  })

  const deliveryMode = useWatch({ control: form.control, name: 'deliveryMode' })
  const showDuration = !supportsInstantOnly || deliveryMode === 'persistent'

  const submit = form.handleSubmit(async (values) => {
    const duration = parseDuration(values.durationMinutes)
    if (showDuration && values.durationMinutes.trim() && duration == null) {
      form.setError('durationMinutes', { message: 'Informe um número de minutos maior que zero' })
      return
    }

    const mode: SystemAnnouncementDeliveryMode = supportsInstantOnly ? values.deliveryMode : 'persistent'
    setBusy(true)
    try {
      await onSubmit({
        title: values.title.trim(),
        message: values.message.trim(),
        severity: values.severity as SystemAnnouncementSeverity,
        deliveryMode: mode,
        durationMinutes: mode === 'persistent' ? duration : null,
        targets: Array.isArray(values.targets) && values.targets.length > 0 ? values.targets : undefined,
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
              formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
              control={form.control}
              name="title"
              label="Título"
              required
              maxLength={SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.max}
              description={`De ${SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.min} a ${SYSTEM_ANNOUNCEMENT_TITLE_LIMIT.max} caracteres`}
            />
          </FormFieldSlot>
          <FormFieldSlot colSpan={2}>
            <RHFTextarea
              formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
              control={form.control}
              name="message"
              label="Mensagem"
              required
              maxLength={SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.max}
              description={`De ${SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.min} a ${SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT.max} caracteres`}
            />
          </FormFieldSlot>
          <RHFRadioGroup
            formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
            control={form.control}
            name="severity"
            label="Severidade"
            required
            options={[
              { value: 'info', label: 'Informativo' },
              { value: 'warning', label: 'Aviso / Manutenção' },
              { value: 'destructive', label: 'Urgente' },
            ]}
          />
          {supportsInstantOnly ? (
            <RHFRadioGroup
              formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
              control={form.control}
              name="deliveryMode"
              label="Entrega"
              required
              options={[
                { value: 'instant', label: 'Instantâneo (somente online)' },
                { value: 'persistent', label: 'Por vigência' },
              ]}
            />
          ) : (
            <p className="self-end text-caption text-muted-foreground">
              Este projeto não tem socket. O comunicado fica vigente até expirar ou ser encerrado.
            </p>
          )}
          {showDuration ? (
            <RHFInput
              formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
              control={form.control}
              name="durationMinutes"
              label="Vigência em minutos"
              type="number"
              placeholder="Vazio não expira sozinho"
            />
          ) : null}
          {targetOptions && targetOptions.length > 0 ? (
            <RHFMultiSelect
              formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
              control={form.control}
              name="targets"
              label="Alvos"
              options={targetOptions}
              placeholder="Todos, se nenhum for escolhido"
              showSelected
            />
          ) : null}
          {audience ? (
            <>
              <FormFieldSlot colSpan={2}>
                <p className="text-caption text-muted-foreground">
                  Sem cargo, setor ou usuário, todo mundo que pode ver o aviso vê. O administrador sempre vê.
                </p>
              </FormFieldSlot>
              <RHFArrayInput
                formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
                control={form.control}
                name="cargoIds"
                valueType="number"
                label="Cargos"
                placeholder="ID do cargo"
              />
              <RHFArrayInput
                formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
                control={form.control}
                name="setorIds"
                valueType="number"
                label="Setores"
                placeholder="ID do setor"
              />
              <FormFieldSlot colSpan={2}>
                <RHFArrayInput
                  formId={SYSTEM_ANNOUNCEMENT_FORM_ID}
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

export function openSystemAnnouncementFormModal({
  supportsInstantOnly = true,
  targetOptions,
  audience,
  onSubmit,
}: {
  supportsInstantOnly?: boolean
  targetOptions?: SystemAnnouncementTargetOption[]
  audience?: boolean
  onSubmit: (input: CreateSystemAnnouncementInput) => Promise<void>
}): () => void {
  const open = () => {
    useUIStore.getState().openModal({
      id: ANNOUNCEMENT_FORM_MODAL_ID,
      title: 'Novo comunicado',
      size: 'lg',
      content: (
        <SystemAnnouncementForm
          supportsInstantOnly={supportsInstantOnly}
          targetOptions={targetOptions}
          audience={audience}
          onSubmit={onSubmit}
          onClose={() => useUIStore.getState().closeModal(ANNOUNCEMENT_FORM_MODAL_ID)}
        />
      ),
    })
  }

  const timer = window.setTimeout(open, 0)
  return () => window.clearTimeout(timer)
}
