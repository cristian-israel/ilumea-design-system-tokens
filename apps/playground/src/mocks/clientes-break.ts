import type { Cliente } from './clientes'
import { clientes } from './clientes'

/** Datasets extremos para `/break-ui` na DataTable (só playground). */
export type BreakDataMode = 'demo' | 'worst' | 'empty' | 'one' | 'huge'

export const breakDataModes: BreakDataMode[] = ['demo', 'worst', 'empty', 'one', 'huge']

export const breakDataLabels: Record<BreakDataMode, string> = {
  demo: 'Demo',
  worst: 'Worst',
  empty: 'Empty',
  one: 'One',
  huge: 'Huge',
}

const longTag =
  'customer-feedback-from-enterprise-onboarding-and-renewal-cycle'

/** Uma linha por falha típica; misturadas como dado real. */
export const clientesWorst: Cliente[] = [
  {
    id: 'w1',
    nome: 'Aleksandra Wiśniewska-Kowalczyk Engenharia e Participações Ltda.',
    cidade: 'São José dos Pinhais',
    status: 'ativo',
    score: 1,
    limite: 12345678.9,
    desde: '2019-03-12',
    ultimaVisita: '2026-11-28T14:30:00',
    atualizadoEm: '2026-12-01T09:15:42',
    ativo: true,
    tags: [
      'vip',
      'construção',
      'contrato',
      'prioridade',
      'sul',
      'engenharia',
      'q3',
      'urgent',
      'needs-review',
      'design',
      'frontend',
      longTag,
    ],
    notas: [9, 8, 10, 7, 6, 5, 4],
    segmentos: ['B2B', 'Obras', 'Infraestrutura de Plataforma'],
    meta: {
      canal: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
      prioridade: 1,
    },
  },
  {
    id: 'w2',
    nome: 'J',
    cidade: 'Jo',
    status: 'pendente',
    score: 0,
    limite: 0,
    desde: '2024-07-01',
    ultimaVisita: '2026-10-05T11:00:00',
    atualizadoEm: '2026-11-20T16:02:11',
    ativo: true,
    tags: [],
    notas: [],
    segmentos: [],
    meta: { canal: 'a@b.test', prioridade: 0 },
  },
  {
    id: 'w3',
    nome: 'Đặng Thị Ngọc Hân',
    cidade: 'Benachrichtigungseinstellungen',
    status: 'bloqueado',
    score: -42,
    limite: -1000,
    desde: '2021-11-20',
    ultimaVisita: '2025-12-18T08:45:00',
    atualizadoEm: '2026-09-10T12:00:05',
    ativo: false,
    tags: [longTag],
    notas: [0],
    segmentos: ['Paramètres de confidentialité'],
    meta: { canal: 'telefone', prioridade: 5 },
  },
  {
    id: 'w4',
    nome: '王秀英',
    cidade: '广州市',
    status: 'ativo',
    score: 1000000,
    limite: 1000000,
    desde: '2020-05-08',
    ultimaVisita: '2026-11-02T17:20:00',
    atualizadoEm: '2026-11-30T18:44:19',
    ativo: true,
    tags: ['🦊', 'vip'],
    notas: [1284],
    segmentos: ['B2B'],
    meta: {
      canal: 'https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments',
      prioridade: 2,
    },
  },
  {
    id: 'w5',
    nome: 'نور الهدى عبد الرحمن',
    cidade: 'القاهرة',
    status: 'pendente',
    score: 55,
    limite: 95000,
    desde: '2018-09-30',
    ultimaVisita: '2026-08-22T13:05:00',
    atualizadoEm: '2026-10-14T21:11:33',
    ativo: true,
    tags: ['RTL'],
    notas: [6],
    segmentos: ['B2B'],
    meta: { canal: 'indicação', prioridade: 4 },
  },
  {
    id: 'w6',
    nome: '🦊 Fox Industries',
    cidade: 'Florianópolis',
    status: 'ativo',
    score: 88,
    limite: 35000,
    desde: '2021-06-18',
    ultimaVisita: '2026-11-10T16:00:00',
    atualizadoEm: '2026-11-29T11:22:47',
    ativo: true,
    tags: ['criativo'],
    notas: [9],
    segmentos: ['Serviços'],
    meta: { canal: '<script>alert(1)</script>', prioridade: 1 },
  },
  {
    id: 'w7',
    nome: '  Sam   Lee ',
    cidade: 'Blumenau',
    status: 'bloqueado',
    score: 34,
    limite: 120000,
    desde: '2017-02-27',
    ultimaVisita: '2025-06-03T14:15:00',
    atualizadoEm: '2026-07-01T08:00:01',
    ativo: false,
    tags: ['agro'],
    notas: [4, 5],
    segmentos: ['Agro'],
    meta: { canal: 'feira', prioridade: 5 },
  },
  {
    id: 'w8',
    nome: 'Line one\nLine two — FINAL (revised) v12',
    cidade: 'Q3 Board Deck — FINAL (revised) v12 [approved by legal]',
    status: 'ativo',
    score: 81,
    limite: 41000,
    desde: '2020-08-21',
    ultimaVisita: '2026-11-08T15:50:00',
    atualizadoEm: '2026-11-27T10:05:14',
    ativo: true,
    tags: ['educação', 'contrato', 'prioridade'],
    notas: [8, 9],
    segmentos: ['Educação'],
    meta: {
      canal:
        '9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f ' +
        'A'.repeat(120) +
        '_sem_espacos_uteis_nesta_parte',
      prioridade: 2,
    },
  },
]

export const clientesOne: Cliente[] = [clientesWorst[1]!]

function buildHugeClientes(count: number): Cliente[] {
  const base = clientesWorst.length > 0 ? clientesWorst : clientes
  return Array.from({ length: count }, (_, index) => {
    const template = base[index % base.length]!
    return {
      ...template,
      id: `h${index + 1}`,
      nome: `${template.nome} #${index + 1}`,
      score: (index % 100) + (index % 7) * 0.1,
      limite: template.limite + index * 17,
    }
  })
}

export const clientesHuge = buildHugeClientes(1000)

export function resolveClientesBreakData(mode: BreakDataMode): Cliente[] {
  switch (mode) {
    case 'worst':
      return clientesWorst
    case 'empty':
      return []
    case 'one':
      return clientesOne
    case 'huge':
      return clientesHuge
    case 'demo':
    default:
      return clientes
  }
}
