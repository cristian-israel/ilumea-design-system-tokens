import { useLastUpdate } from '../last-update/store'
import type { DataSource } from './types'

function formatUpdatedAt(stamp: number) {
  const date = new Date(stamp)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function DataSourceNote({ source }: { source: DataSource }) {
  const stamp = useLastUpdate(source.lastUpdatedKey)

  if (source.kind === 'socket') {
    return <span>Atualizado em tempo real</span>
  }

  if (source.kind === 'other') {
    if (source.label) return <span>{source.label}</span>
    if (stamp == null) return null
    return <span>Atualizado em: {formatUpdatedAt(stamp)}</span>
  }

  if (stamp == null) return null
  return <span>Atualizado em: {formatUpdatedAt(stamp)}</span>
}
