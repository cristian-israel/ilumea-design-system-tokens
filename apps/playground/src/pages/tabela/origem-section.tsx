import { DataTable, setLastUpdate, type OrigemDado } from '@cristian-israel/ilumea_app_kit'
import { Button } from '@cristian-israel/ilumea_ui'
import { useState } from 'react'

import { clienteColumns } from '../../mocks/cliente-columns'
import { clientes } from '../../mocks/clientes'
import { Section } from './section'

const ORIGEM_KEY = 'pg-origem'

export function consulta(lastUpdatedKey: string): OrigemDado {
  return { tipo: 'consulta', lastUpdatedKey }
}

export function OrigemSection() {
  const [tipo, setTipo] = useState<OrigemDado['tipo']>('consulta')
  const origem: OrigemDado =
    tipo === 'socket'
      ? { tipo: 'socket' }
      : tipo === 'personalizado'
        ? { tipo: 'personalizado', texto: 'Carga manual' }
        : consulta(ORIGEM_KEY)

  return (
    <Section
      title="Origem dos dados"
      description="Obrigatória em toda tabela. Só muda o texto do rodapé."
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {(
          [
            ['socket', 'Socket'],
            ['consulta', 'Consulta'],
            ['personalizado', 'Personalizado'],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            size="sm"
            variant={tipo === id ? 'default' : 'outline'}
            onClick={() => setTipo(id)}
          >
            {label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setLastUpdate(ORIGEM_KEY, new Date())}
        >
          Registrar carga
        </Button>
      </div>
      <DataTable
        tableId="pg-origem"
        columns={clienteColumns}
        data={clientes}
        preencherAltura={false}
        origem={origem}
      />
    </Section>
  )
}
