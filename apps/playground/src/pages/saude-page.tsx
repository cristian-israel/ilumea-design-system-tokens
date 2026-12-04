import {
  SystemHealthPanel,
  type ApiHealthClient,
  type SocketHealthClient,
} from '@cristian-israel/ilumea_app_kit'
import { useMemo } from 'react'

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function SaudePage() {
  const apis = useMemo<ApiHealthClient[]>(
    () => [
      {
        id: 'internal',
        name: 'API Interna',
        description: 'Serviço principal de operação e autenticação',
        target: '/api/health',
        check: async () => {
          await wait(120)
          return {
            ok: true,
            statusCode: 200,
            message: 'Banco e filas respondendo normalmente.',
            details: { postgres: 'ok', redis: 'ok', versao: '2.4.1' },
          }
        },
      },
      {
        id: 'external',
        name: 'API Externa',
        description: 'Gateway público e integrações de parceiros',
        target: '/v1/status',
        check: async () => {
          await wait(240)
          return {
            ok: true,
            statusCode: 200,
            details: { uptime: '99.98%' },
          }
        },
      },
      {
        id: 'worker',
        name: 'API de Relatórios',
        description: 'Geração assíncrona de exportações',
        target: 'https://reports.local/healthz',
        check: async () => {
          await wait(180)
          return {
            ok: false,
            statusCode: 503,
            message: 'Serviço temporariamente indisponível (503).',
          }
        },
      },
    ],
    [],
  )

  const sockets = useMemo<SocketHealthClient[]>(
    () => [
      {
        id: 'app',
        name: 'Socket Principal',
        description: 'Eventos em tempo real de sessão, permissões e notificações',
        target: '/app',
        connectionStatus: 'connected',
        check: async () => {
          await wait(65)
          return {
            ok: true,
            message: 'Heartbeat confirmado.',
            details: { transporte: 'websocket' },
          }
        },
      },
      {
        id: 'operacao',
        name: 'Socket Operação',
        description: 'Atualizações da mesa de operação em tempo real',
        target: '/operacao',
        connectionStatus: 'disconnected',
        check: async () => {
          await wait(150)
          return {
            ok: false,
            message: 'Timeout aguardando resposta do servidor.',
          }
        },
      },
    ],
    [],
  )

  return <SystemHealthPanel apis={apis} sockets={sockets} />
}

