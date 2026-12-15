# DataTable — filtragem tipada

Estado (2026-12): filtros tipados no header por `ColumnConfig.type` — ciclo MVP fechado.

Controle: `packages/app-kit/src/data-table/data-table-column-filter.tsx`  
Match: `packages/app-kit/src/data-table/column-filter-fns.ts`  
Select / DatePicker: `@cristian-israel/ilumea_ui`  
Busca (filtro global e MultiSelect): debounce 500ms — `docs/ui/busca-debounce.md`  
Select rico: `docs/ui/select.md`

---

## Mapa tipo → controle

| `ColumnConfig.type` | Controle | Valor |
| --- | --- | --- |
| `string` / `record` | Contém (texto) **ou** multiselect (`filterOptions` / `a, b`) | `string` \| `string[]` |
| `select` | **Só** `MultiSelect` (`filterOptions`) — busca + selecionar todos | `string[]` (OR) |
| `boolean` | Select tri-estado | `boolean` |
| `number` / `currency` | Min / máx | `{ min?, max? }` |
| `multiSelect` / `arrayString` / `arrayNumber` | Multiselect de opções (lista) ou texto `a, b` — não confundir com Switch de seleção de linha | `string[]` (OR) |
| `date` / `dateTime` / `dateTimeSecond` | DatePicker: específica ou período | `{ mode, date? }` / `{ mode, from?, to? }` |
| `action` | Sem filtro | — |

Extras na coluna: `filterOptions`, `defaultDateFilterMode` (`exact` \| `range`).

Persistência: `columnFilters` no storage `ds:table:…:v1`. Valores antigos só-string continuam válidos em colunas texto; filtros tipados novos serializam objetos/arrays. JSON inválido cai no default.

---

## Checklist de aceite

- [x] `string` (contém ou multiselect) / `select` (só multiselect) / `boolean`
- [x] `number` e `currency` com intervalo numérico
- [x] `array*` / `multiSelect` com multiselect e match OR
- [x] `date` / `dateTime*`: modo data única + período
- [x] sem `<input type="date">` nativo (DatePicker + Calendar)
- [x] estado persistido não quebra tables já salvas (merge + ignore inválido)
- [x] demo no playground (`/tabela`, mocks com `filterOptions`)

## Onda 1 (feito)

- [x] Filtro global da toolbar (já existia; mantido)
- [x] Faceted filter com contagem — `getFacetedUniqueValues` + `count` no MultiSelect das opções
- [x] Faceted: ocultar opções com `count === 0` (mantém as já selecionadas para desmarcar)

## Fora / próximo

Prioridade no roadmap DS: [ds-gaps-roadmap.md](../ds-gaps-roadmap.md) §4.

- Server-side / URL query — **P1**
- DateTimePicker com hora no filtro (hoje o filtro de data usa o dia) — **P1**
