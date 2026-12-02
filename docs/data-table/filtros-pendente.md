# DataTable — filtragem tipada (pendente)

Documento de volta: o que falta na filtragem por coluna da `@ilumea/app-kit` DataTable.

Estado atual (2026-03): filtro de coluna é um `Input` de texto genérico no popover do header. Serve só como placeholder.

Referência de produto: `giga-tools` (`apps/web/src/components/customs/data-table`), sem copiar código — só o contrato de UX.

---

## Objetivo

O controle de filtro no header (ícone filtrar) deve seguir o `type` da coluna (e flags opcionais). Sem inventar UI solta na tela consumidora.

---

## Mapa tipo → controle

| `ColumnConfig.type` (alvo) | Controle de filtro | Valor do filtro | Observação |
| --- | --- | --- | --- |
| `string` | Input texto | `string` | Já existe de fato; manter |
| `select` | Select / combobox (opções da coluna ou domínio) | `string` \| `null` | Opções precisam vir na coluna ou via lookup |
| `array` | **Multiselect** | `string[]` | Match: valor da célula (array) intersecta seleção |
| `number` | Input numérico | `number` \| intervalo? | Ver “número / currency” abaixo |
| `currency` | Input numérico (máscara/moeda na exibição) | idem number | Novo tipo de coluna |
| `boolean` | Select tri-estado (todos / sim / não) ou toggle | `boolean` \| `null` | |
| `date` | Controles de data (ver seção dedicada) | ver abaixo | |
| `datetime` | Igual date + hora, se habilitado | ver abaixo | Flag ou tipo próprio |
| `action` | Sem filtro | — | Já desligado |

Tipos ainda **não** existem no `ColumnConfig` atual e precisam entrar no ciclo: `array`, `currency`, `datetime` (ou `date` + `enableTime`).

Arquivo de tipos hoje: `packages/app-kit/src/data-table/types.ts`.

---

## Número e currency

- Input só aceita número (step adequado; currency pode usar 2 casas na UI).
- Operadores mínimos a decidir no ciclo:
  - **igual** (MVP), ou
  - **intervalo** min/max (preferível para listas densas — alinhar com Tools se já existir).
- Filtro aplica na célula renderizada pelo valor bruto (`number`), não na string formatada.

---

## Date e datetime

Suportar no mesmo popover (modo escolhido pelo usuário ou tabs/segmento):

1. **Data específica** — um dia (início/fim do dia no fuso local, a menos que a coluna diga UTC).
2. **Período** — de / até (range inclusivo).
3. **Data e hora** — só se a coluna habilitar:
   - opção A: `type: 'datetime'`
   - opção B: `type: 'date'` + `enableDateTime?: boolean`

Campos sugeridos na coluna:

```ts
// rascunho — validar no ciclo
type DateColumnExtras = {
  enableDateTime?: boolean
  /** Se true, período é o padrão do popover */
  defaultDateFilterMode?: 'exact' | 'range'
}
```

UI: usar componentes do DS (DatePicker / DateTimePicker / Range), **nunca** `<input type="date">` nativo (regra de identidade).

Se DatePicker ainda não existir no `@ilumea/ui`, o ciclo de filtros inclui criá-lo antes (ou no mesmo PR) — não improvisar na DataTable.

---

## Array → multiselect

- Célula tipada como lista (ids, tags, enums).
- Filtro: multiselect com opções explícitas na coluna, ex.:

```ts
type ArrayColumnExtras = {
  filterOptions?: { label: string; value: string }[]
}
```

- Semântica de match (fixar no ciclo, default sugerido): **qualquer** valor selecionado presente no array da linha (`OR`). Opcional depois: modo `AND`.

---

## Contrato técnico (quando implementar)

1. Estender `ColumnConfig.type` e extras tipados por família.
2. Extrair o popover atual para algo como `data-table-column-filter.tsx` com switch por tipo.
3. Tipar `ColumnFiltersState` / valor por coluna (evitar `string` único para tudo).
4. Persistência em `storage` (`ilumea:table:…`) deve serializar os novos formatos sem quebrar estado antigo (migração ou ignore inválido).
5. Playground: uma coluna de cada tipo com filtro demonstrável em `/tabela`.
6. Preferências de grade (`tableGridVertical` / `tableGridHorizontal`) e chrome de ícones **não** fazem parte deste ciclo.

---

## Fora de escopo deste retorno

- Filtro global da toolbar (buscar) — continua texto em todas as colunas visíveis, a menos que outro doc peça.
- Filtros server-side / URL query — projeto consumidor; a DataTable só emite valor tipado.
- Faceted filter com contagem por opção — nice-to-have depois do MVP tipado.

---

## Checklist de aceite

- [ ] `string` / `select` / `boolean` com controle certo
- [ ] `number` e `currency` com input numérico
- [ ] `array` com multiselect e match definido
- [ ] `date`: modo data única + período
- [ ] datetime só com flag/tipo na coluna
- [ ] sem input nativo de data
- [ ] estado persistido não quebra tables já salvas
- [ ] demo no playground
