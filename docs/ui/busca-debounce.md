# Busca com debounce

Regra global: **caixa de pesquisa não filtra a cada tecla**. O texto no input é imediato; o filtro só aplica depois de uma pausa.

## Contrato

| Item | Valor |
| --- | --- |
| Hook | `useDebouncedValue` em `@cristian-israel/ilumea_ui` |
| Constante | `SEARCH_DEBOUNCE_MS` (**500**) |
| Input | valor imediato (`value` / `onChange`) |
| Filtro | consome o valor **debounced** |

```ts
import { SEARCH_DEBOUNCE_MS, useDebouncedValue } from '@cristian-israel/ilumea_ui'

const [query, setQuery] = useState('')
const debouncedQuery = useDebouncedValue(query) // 500ms
// UI: query | filtro / fetch: debouncedQuery
```

Delay customizado só quando houver motivo explícito: `useDebouncedValue(query, 300)`.

## Onde já vale

- `SingleSelect` / `MultiSelect` — busca das opções
- `DataTable` — campo **Buscar** (filtro global)
- Sidebar — **Buscar rota** (o breadcrumb escreve o rótulo nesse campo)

Paleta de comandos (`Cmd+K`) ainda usa o filtro interno do `cmdk` (lista curta de atalhos). Se ganhar catálogo grande, migrar para o mesmo padrão.

## Por quê

Evita N filtros/reflows por palavra digitada. Meio segundo equilibra resposta e custo.

## Fora de escopo

- Debounce de chamada HTTP / server-side — o projeto decide; este contrato é de **UI filter**.
- Campos que não são busca (nome, e-mail, etc.) — sem debounce por padrão.
