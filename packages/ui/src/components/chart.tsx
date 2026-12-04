import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { cn } from '../lib/cn'

export type ChartSeries = {
  key: string
  label?: string
  /** Token CSS ou cor. Padrão: primary. */
  color?: string
}

export type ChartProps = {
  data: Record<string, string | number>[]
  series: ChartSeries[]
  xKey: string
  type?: 'line' | 'bar' | 'area'
  className?: string
  height?: number
  /** Esconde eixos. */
  hideAxes?: boolean
}

const defaultColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: { name?: string; value?: number | string; color?: string }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-caption shadow-md">
      {label != null ? <p className="mb-1 font-medium text-foreground">{label}</p> : null}
      <ul className="grid gap-0.5">
        {payload.map((entry) => (
          <li key={String(entry.name)} className="flex items-center gap-2 text-muted-foreground">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: entry.color }}
              aria-hidden
            />
            <span>{entry.name}</span>
            <span className="ml-auto font-medium text-foreground">{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Wrapper fino de Recharts tematizado com tokens. Sem fetch / agregação. */
export function Chart({
  data,
  series,
  xKey,
  type = 'line',
  className,
  height = 240,
  hideAxes = false,
}: ChartProps) {
  const commonAxis = !hideAxes ? (
    <>
      <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
      <XAxis
        dataKey={xKey}
        tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
        tickLine={false}
        axisLine={false}
      />
      <YAxis
        tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
        tickLine={false}
        axisLine={false}
        width={36}
      />
    </>
  ) : null

  const tooltip = <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)' }} />

  let body: ReactNode
  if (type === 'bar') {
    body = (
      <BarChart data={data}>
        {commonAxis}
        {tooltip}
        {series.map((s, index) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label ?? s.key}
            fill={s.color ?? defaultColors[index % defaultColors.length]}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    )
  } else if (type === 'area') {
    body = (
      <AreaChart data={data}>
        {commonAxis}
        {tooltip}
        {series.map((s, index) => {
          const color = s.color ?? defaultColors[index % defaultColors.length]
          return (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label ?? s.key}
              stroke={color}
              fill={color}
              fillOpacity={0.15}
              strokeWidth={2}
            />
          )
        })}
      </AreaChart>
    )
  } else {
    body = (
      <LineChart data={data}>
        {commonAxis}
        {tooltip}
        {series.map((s, index) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label ?? s.key}
            stroke={s.color ?? defaultColors[index % defaultColors.length]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </LineChart>
    )
  }

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {body}
      </ResponsiveContainer>
    </div>
  )
}
