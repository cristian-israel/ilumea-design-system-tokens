# DataTable (`@ilumea/app-kit`)

Tipos: `packages/app-kit/src/data-table/types.ts` (`DataTableProps`, `ColumnConfig`, `DataTableQueryState`, …).  
Config agente: `packages/app-kit/src/data-table/.config.md`.

## Papel

A tabela **não busca dado**. Recebe `data`, mostra chrome (toolbar, filtros, paginação, origem). O host decide REST/socket/`api`.

## Props essenciais

| Prop | Função |
|---|---|
| `tableId` | Chave de persistência (filtros, colunas, page size) — não é id da linha |
| `columns` | `ColumnConfig<T>[]` |
| `data` | Linhas já resolvidas |
| `origem` | Texto do rodapé (`socket` \| `consulta` + `lastUpdatedKey` \| `personalizado`) |
| `mode` | `client` (padrão) ou `server` + `onStateChange` + `rowCount` |
| `reload` / `novo` / `dependencies` / `extras` / `download` / `info` | Toolbar |
| `enableSelection` / `idKey` | Seleção de linhas |

## Coluna

`accessorKey`, `title`, `type`. Célula custom: `onRenderCell`. Ações: `type: 'action'`, `accessorKey: '_acoes'`.

Tipos de coluna: `string`, `number`, `select`, `multiSelect`, `currency`, `date`, `dateTime`, `dateTimeSecond`, `boolean`, `arrayString`, `arrayNumber`, `record`, `action`.

Filtros tipados: [filtros-pendente.md](./filtros-pendente.md). Modo servidor: [modo-servidor.md](./modo-servidor.md). Stress: [break-ui.md](./break-ui.md).

## Carga

No playground/piloto: lista pode abrir vazia; Recarregar dispara o fetch do host. Depois de mutação, o mesmo fetch.
