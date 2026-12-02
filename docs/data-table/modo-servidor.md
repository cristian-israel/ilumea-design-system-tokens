# DataTable — modo servidor

Contrato §12.4–12.5. A tabela **não** busca nem abre socket.

## Uso

```tsx
<DataTable
  tableId="ordens"
  mode="server"
  columns={colunas}
  data={pagina}
  rowCount={total}
  isLoading={carregando}
  onStateChange={(estado) => buscar(estado)}
  origem={{ tipo: 'consulta', lastUpdatedKey: 'ordens' }}
/>
```

## `DataTableQueryState`

| Campo | Notas |
| --- | --- |
| `pageIndex` / `pageSize` / `pageSizeMode` | Paginação |
| `sorting` | TanStack `SortingState` |
| `columnFilters` | TanStack + valores tipados |
| `globalFilter` | Já debounced (500ms) |

## Comportamento

- `manualPagination` / `manualSorting` / `manualFiltering`
- Host filtra, ordena e fatia; devolve `data` + `rowCount`
- Baixar exporta só a página atual (`data`)
- Origem típica: `consulta` — o **host** chama `setLastUpdate(lastUpdatedKey)` após carga bem-sucedida (a tabela não faz isso sozinha)
- Demo: playground `/tabela` → aba **Servidor**
