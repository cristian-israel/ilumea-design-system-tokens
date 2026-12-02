import { useLastUpdate } from '../last-update/store'
import type { OrigemDado } from './types'

function formatUpdatedAt(stamp: number) {
  const date = new Date(stamp)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function OrigemNote({ origem }: { origem: OrigemDado }) {
  const stamp = useLastUpdate(origem.tipo === 'consulta' ? origem.lastUpdatedKey : undefined)

  if (origem.tipo === 'socket') {
    return <span>Atualizado em tempo real</span>
  }

  if (origem.tipo === 'personalizado') {
    return <span>{origem.texto}</span>
  }

  if (stamp == null) return null
  return <span>Atualizado em: {formatUpdatedAt(stamp)}</span>
}
