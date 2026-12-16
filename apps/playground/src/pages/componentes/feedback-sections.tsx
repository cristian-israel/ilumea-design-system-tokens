import {
  Can,
  RecordInspector,
  useActionDialog,
  useConfirmDialog,
  useOpenFileViewer,
} from '@cristian-israel/ilumea_app_kit'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyState,
  EmptyStateAction,
  EmptyTitle,
  PageLoading,
  Switch,
  TableLoading,
  toast,
  type AttachmentState,
} from '@cristian-israel/ilumea_ui'
import { FileText, FileWarning, Inbox, SearchX, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { usePlaygroundBoot, usePlaygroundPermissions } from '../../app'
import { demoPermissionCatalog } from '../../mocks/nav'
import { ComponentSection } from './section'

const sampleSvg = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect fill="#1c3753" width="100%" height="100%"/><text x="50%" y="50%" fill="#dce8f2" font-size="32" text-anchor="middle" dominant-baseline="middle">Ilumea</text></svg>`,
)}`

const sampleAssuntoById = new Map<number, string>([
  [42, 'Queda de energia'],
  [7, 'Instalação'],
])

const sampleAlertaAssunto = {
  _id: '65f0a1b2c3d4e5f678901234',
  assunto: 'Queda de energia',
  id_assunto: 42,
  status: 'ativo',
  descricao:
    'Olá ##nome_cliente##, identificamos queda de sinal após tempestade na região. ' +
    'Meio de contato: ##meio_de_contato##. Data: ##dia_atual##. ' +
    'Valor de referência: ##valor_a_pagar##. Equipe NOC em atendimento. '.repeat(6),
  ativo: true,
  pendente_flag: 'false',
  usuarios: [12, 34, 56],
  cargos: ['Operador', 'Supervisor'],
  acoes: ['abrir_ticket', 'notificar_noc'],
  revisao_segundos: 300,
  tma_segundos: 1800,
  acoes_pos_tma: ['escalar_gerente'],
  formulario: {
    campos: [
      { nome: 'endereco', obrigatorio: true },
      { nome: 'observacao', obrigatorio: false },
    ],
    versao: 2,
  },
  contato: 'noc@exemplo.com',
  portal: 'https://exemplo.com/alerta',
  createdAt: '2024-03-12T14:30:00.000Z',
  UPDATED_AT: '2024-03-12T18:05:22.000Z',
  __v: 0,
  vazio: null,
}

/** Poucos campos + 1 texto enorme — pack lights | heavy (columns=auto). */
const sampleOsAssuntoLongDesc = {
  _id: '68488f8ebf364b5c635b30c3',
  assunto: 'INSTALAÇÃO DE INTERNET',
  id_assunto_ixc: 1,
  descricao:
    'Olá ##nome_cliente##, segue o roteiro de instalação. Contato: ##meio_de_contato##. ' +
    'Hoje: ##dia_atual##. Valor: ##valor_a_pagar##. '.repeat(12),
}

export function FeedbackSections() {
  const action = useActionDialog()
  const { confirm, confirmHardDelete } = useConfirmDialog()
  const openFiles = useOpenFileViewer()
  const { triggerScenario } = usePlaygroundBoot()
  const { permissions, togglePermission, grantAll, resetDefault } = usePlaygroundPermissions()
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-4">
      <ComponentSection
        title="RecordInspector"
        description="Auditoria PT (createdAt/UPDATED_AT), boolean=DataTable, badges de status, lookup id→nome. Scroll no host."
      >
        <div className="max-h-[28rem] overflow-auto pr-1">
          <RecordInspector
            data={sampleAlertaAssunto}
            excludeKeys={['__v']}
            excludeInvalids
            mapValues={[
              { key: 'assunto', label: 'Assunto' },
              { key: 'descricao', label: 'Descrição' },
              { key: 'tma_segundos', label: 'TMA (s)' },
              { key: 'revisao_segundos', label: 'Revisão (s)' },
            ]}
            badges={{
              pendente: { label: 'Pendente', variant: 'warning' },
              ativo: { label: 'Ativo', variant: 'success' },
            }}
            lookups={[
              {
                matchKey: (k) => /id_assunto|assunto_id/i.test(k),
                label: 'Assunto (FK)',
                resolve: (value) => {
                  const id = typeof value === 'number' ? value : Number(value)
                  if (!Number.isFinite(id)) return null
                  return sampleAssuntoById.get(id) ?? null
                },
              },
            ]}
          />
        </div>
      </ComponentSection>

      <ComponentSection
        title="RecordInspector · texto longo"
        description="Uma coluna; descrição em prosa (rótulo acima), demais campos na ordem."
      >
        <div className="max-h-[22rem] overflow-auto pr-1">
          <RecordInspector
            data={sampleOsAssuntoLongDesc}
            excludeKeys={['__v']}
            excludeInvalids
          />
        </div>
      </ComponentSection>

      <ComponentSection title="Toast" description="Só carga, clipboard e feedback leve — não mutação.">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.error('Falha ao carregar lista')}>
            Erro de carga
          </Button>
          <Button
            variant="outline"
            onClick={() => toast.info('Copiado', { description: 'Chave na área de transferência.' })}
          >
            Clipboard
          </Button>
          <Button variant="ghost" onClick={() => toast.success('Ok')}>
            Success
          </Button>
        </div>
      </ComponentSection>

      <ComponentSection
        title="ActionDialog"
        description="Feedback de mutação (pending / success / error). Bloqueia dismiss enquanto busy."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={action.busy}
            onClick={() =>
              void action.run({ pending: 'Salvando…', success: 'Salvo' }, async () => {
                await new Promise((resolve) => setTimeout(resolve, 800))
              })
            }
          >
            Sucesso
          </Button>
          <Button
            variant="outline"
            disabled={action.busy}
            onClick={() =>
              void action.run({ pending: 'Salvando…', success: 'Salvo' }, async () => {
                await new Promise((resolve) => setTimeout(resolve, 400))
                throw new Error('API indisponível')
              })
            }
          >
            Erro
          </Button>
        </div>
      </ComponentSection>

      <ComponentSection
        title="ConfirmDialog"
        description="Alert manager (showAlert). Hard delete: confirmHardDelete."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={action.busy}
            onClick={async () => {
              const ok = await confirm({
                title: 'Cancelar item?',
                description: 'O item ficará cancelado.',
                confirmLabel: 'Cancelar item',
                destructive: true,
              })
              if (!ok) return
              await action.run({ pending: 'Cancelando…', success: 'Cancelado' }, async () => {
                await new Promise((resolve) => setTimeout(resolve, 500))
              })
            }}
          >
            Confirm genérico
          </Button>
          <Button
            variant="destructive"
            disabled={action.busy}
            onClick={async () => {
              const ok = await confirmHardDelete({
                title: 'Excluir item',
                context: 'Item de demonstração #42',
              })
              if (!ok) return
              await action.run({ pending: 'Excluindo…', success: 'Excluído' }, async () => {
                await new Promise((resolve) => setTimeout(resolve, 700))
              })
            }}
          >
            Hard delete
          </Button>
        </div>
      </ComponentSection>

      <ComponentSection
        title="Preloader global"
        description="Simula os 3 fluxos do preloader (2s): redirecionamento para login, múltiplas pendências autenticadas e erro por timeout com tentar novamente."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => triggerScenario('unauthenticated')}>
            Não autenticado → Login
          </Button>
          <Button variant="outline" onClick={() => triggerScenario('authenticated')}>
            Autenticado (3 pendências)
          </Button>
          <Button variant="destructive" onClick={() => triggerScenario('timeout')}>
            Falha por timeout
          </Button>
        </div>
      </ComponentSection>

      <ComponentSection
        title="Permissões e 403 (ForbiddenPage)"
        description="Alterne permissões simuladas para ver a sidebar reagir em tempo real e teste o acesso direto via URL protegida por RequirePermission."
      >
        <div className="grid gap-4">
          <div className="grid gap-2">
            {demoPermissionCatalog.map((item) => {
              const active = permissions.has(item.key)
              return (
                <div
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={active}
                      onCheckedChange={() => togglePermission(item.key)}
                      aria-label={`Alternar permissão ${item.key}`}
                    />
                    <span className="text-body text-foreground">{item.label}</span>
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-caption text-muted-foreground">
                      {item.key}
                    </code>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(item.route)}
                  >
                    Abrir {item.route}
                  </Button>
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={grantAll}>
              Liberar todas
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={resetDefault}>
              Restaurar padrão
            </Button>
            <Can
              permission="filiais:regioes"
              fallback={<Badge variant="destructive">Sem permissão filiais:regioes</Badge>}
            >
              <Badge variant="success">Com permissão filiais:regioes</Badge>
            </Can>
          </div>
        </div>
      </ComponentSection>

      <ComponentSection
        title="NotFound (404)"
        description="Tela de rota não encontrada sobre StatusPage: embutida dentro do shell (usuário logado) ou em tela cheia fora do shell."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => navigate('/ordens/rota-inexistente/detalhe-404')}
          >
            404 no shell (embedded)
          </Button>
          <Button variant="outline" onClick={() => navigate('/404-publico')}>
            404 tela cheia (fullscreen)
          </Button>
        </div>
      </ComponentSection>

      <AttachmentDemo />

      <ComponentSection
        title="File Viewer"
        description="Galeria: SVG local + imagem remota; navegação entre itens no viewer."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              openFiles([
                { id: '1', name: 'marca.svg', url: sampleSvg, kind: 'imagem' },
                {
                  id: '2',
                  name: 'amostra.png',
                  url: 'https://picsum.photos/seed/ilumea/800/500',
                  kind: 'imagem',
                },
                {
                  id: '3',
                  name: 'paisagem.jpg',
                  url: 'https://picsum.photos/seed/ilumea-b/1200/800',
                  kind: 'imagem',
                },
              ])
            }
          >
            Abrir galeria (3)
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              openFiles([{ id: 'solo', name: 'marca.svg', url: sampleSvg, kind: 'imagem' }])
            }
          >
            Um arquivo
          </Button>
        </div>
      </ComponentSection>

      <ComponentSection title="Empty / EmptyState / Loading" description="Primitivo composto Empty (shadcn), EmptyState compacto e esqueletos de página/tabela.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card md:col-span-2">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX />
                </EmptyMedia>
                <EmptyTitle>Registro não localizado</EmptyTitle>
                <EmptyDescription>
                  Nenhum item corresponde ao identificador consultado. Confira o código ou realize uma nova busca.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" size="sm" variant="outline">
                  Nova consulta
                </Button>
              </EmptyContent>
            </Empty>
          </div>
          <div className="rounded-lg border border-border">
            <EmptyState
              icon={<Inbox className="size-6" />}
              title="Nada por aqui"
              description="Quando a lista estiver vazia, oriente o próximo passo."
              action={<EmptyStateAction type="button">Criar item</EmptyStateAction>}
            />
          </div>
          <div className="rounded-lg border border-border">
            <EmptyState
              icon={<FileWarning className="size-6" />}
              title="Falha ao carregar"
              description="Erro de carga: toast + empty com retry."
              action={<EmptyStateAction type="button" variant="outline">Tentar de novo</EmptyStateAction>}
            />
          </div>
          <div className="rounded-lg border border-border p-4">
            <p className="mb-2 text-caption text-muted-foreground">PageLoading</p>
            <div className="relative h-28 overflow-hidden rounded-md border border-border">
              <PageLoading />
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <p className="mb-2 text-caption text-muted-foreground">TableLoading</p>
            <TableLoading rows={4} />
          </div>
        </div>
      </ComponentSection>
    </div>
  )
}

const ATTACHMENT_STATES: { state: AttachmentState; title: string; description: string }[] = [
  { state: 'idle', title: 'selecionado.pdf', description: 'Pronto para enviar' },
  { state: 'uploading', title: 'enviando.zip', description: 'Enviando' },
  { state: 'processing', title: 'processando.xlsx', description: 'Processando' },
  { state: 'error', title: 'falhou.pdf', description: 'Não foi possível enviar' },
  { state: 'done', title: 'enviado.pdf', description: 'PDF · 1,8 MB' },
]

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function AttachmentDemo() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)

  return (
    <ComponentSection
      title="Attachment"
      description="Chip de arquivo. O seletor fica escondido; o chip não envia nada."
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {ATTACHMENT_STATES.map((item) => (
            <Attachment key={item.state} state={item.state} size="sm">
              <AttachmentMedia>
                <FileText />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{item.title}</AttachmentTitle>
                <AttachmentDescription>{item.description}</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null)
              event.target.value = ''
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
            Escolher arquivo
          </Button>
          {file ? (
            <Attachment state="idle" size="sm">
              <AttachmentMedia>
                <FileText />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{file.name}</AttachmentTitle>
                <AttachmentDescription>{formatBytes(file.size)}</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction aria-label={`Remover ${file.name}`} onClick={() => setFile(null)}>
                  <X />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ) : null}
        </div>
      </div>
    </ComponentSection>
  )
}
