import type { ExportFormat } from './types'

export type ExportColumn = {
  key: string
  title: string
  type: 'string' | 'number' | 'date' | 'boolean' | 'select' | 'action'
}

function cellValue(value: unknown, type: ExportColumn['type']) {
  if (value == null) return ''
  if (type === 'boolean') return value ? 'Sim' : 'Não'
  if (value instanceof Date) return value.toLocaleString('pt-BR')
  if (type === 'date') {
    const date = new Date(String(value))
    if (!Number.isNaN(date.getTime())) return date.toLocaleString('pt-BR')
  }
  return String(value)
}

function escapeCsv(value: string) {
  if (/[",\n\r;]/.test(value)) return `"${value.replaceAll('"', '""')}"`
  return value
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function saveFile(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function toCsv(columns: ExportColumn[], rows: Record<string, unknown>[]) {
  const header = columns.map((column) => escapeCsv(column.title)).join(';')
  const body = rows.map((row) =>
    columns.map((column) => escapeCsv(cellValue(row[column.key], column.type))).join(';'),
  )
  return `\uFEFF${[header, ...body].join('\n')}`
}

function toExcel(columns: ExportColumn[], rows: Record<string, unknown>[]) {
  const cell = (value: string, type: ExportColumn['type']) => {
    const numeric = type === 'number' && value !== '' && Number.isFinite(Number(value))
    const excelType = numeric ? 'Number' : 'String'
    return `<Cell><Data ss:Type="${excelType}">${escapeXml(value)}</Data></Cell>`
  }
  const line = (values: string[], types: ExportColumn['type'][]) =>
    `<Row>${values.map((value, index) => cell(value, types[index] ?? 'string')).join('')}</Row>`
  const types = columns.map((column) => column.type)
  const header = line(
    columns.map((column) => column.title),
    columns.map(() => 'string'),
  )
  const body = rows.map((row) =>
    line(
      columns.map((column) => cellValue(row[column.key], column.type)),
      types,
    ),
  )
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="Dados"><Table>
${header}
${body.join('\n')}
</Table></Worksheet></Workbook>`
}

export function downloadTable(
  format: ExportFormat,
  filename: string,
  columns: ExportColumn[],
  rows: Record<string, unknown>[],
) {
  const safeName = filename.replace(/[^\w.-]+/g, '-') || 'tabela'
  if (format === 'json') {
    const payload = rows.map((row) =>
      Object.fromEntries(columns.map((column) => [column.title, cellValue(row[column.key], column.type)])),
    )
    saveFile(
      `${safeName}.json`,
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    )
    return
  }
  if (format === 'csv') {
    saveFile(`${safeName}.csv`, new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' }))
    return
  }
  saveFile(`${safeName}.xls`, new Blob([toExcel(columns, rows)], { type: 'application/vnd.ms-excel' }))
}
