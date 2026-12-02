# Break-ui — DataTable (playground)

Toggle fixo no rodapé da rota **Tabela** (`?data=demo|worst|empty|one|huge`). Fixtures em `apps/playground/src/mocks/clientes-break.ts`. Só a aba **Básica** troca o dataset.

## O que quebrou (antes das correções)

| # | Severity | Field | Worst-case | O que acontecia | Fix aplicado |
|---|----------|-------|------------|-----------------|--------------|
| 1 | Broken | string / meta | e-mail/URL sem espaços | Célula esticava a tabela; ações sumiam no scroll horizontal sem `min-w-0` | `TableCell`/`TableHead` com `min-w-0 max-w-xs`; `CollapsibleText` com `overflow-wrap: anywhere` |
| 2 | Ugly | tags | 12 tags + tag longa | Badges sem limite visual | `Badge` `truncate max-w-full`; array com `min-w-0` + `title` |
| 3 | Ugly | score / limite | `1000000`, `12345678.9` | Números desalinhados / largura instável | `tabular-nums` + `whitespace-nowrap` nas células numéricas |
| 4 | Fragile | number | `NaN` | Renderia lixo | `Number.isFinite` em `formatCellValue` |
| 5 | Fragile | huge | 1000 linhas | Client mode pagina (10/25/50/100); ok — virtualização fica para depois se dor real | Fixture `huge` + paginação existente |

## O que já aguentava

- Empty state (`empty`)
- Arrays vazios → `-`
- Texto longo com “ver mais” (`CollapsibleText` / `CollapsibleArray`)
- Boolean / status via Badge
- Escaping de `<script>…` (React text)

Say `fix …` só se aparecer regressão nova ao virar o toggle.
