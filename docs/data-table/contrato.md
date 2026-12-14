# DataTable (`@cristian-israel/ilumea_app_kit`)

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
| `reload` / `novo` / `dependencies` / `extras` / `download` / `info` | Toolbar. Da esquerda para a direita: Baixar, extras, Novo, Dependências, Recarregar, informações. Seção vazia não aparece. Em consultas com Filtrar obrigatório: `reload.requireFilter` + `filterApplied` + `onRequireFilter` mantêm **Recarregar** clicável (tooltip `"Aplique um filtro para recarregar"`) e navegam para `/filtrar` quando `!filterApplied` (sem `onRequireFilter`, cai no bloqueio legado). Omitir `requireFilter` em CRUD e em consultas que aceitam filtro vazio. Para sobreviver ao F5 sem autoload no mount, hidrate o filtro do rascunho persistido com `hydratePersistedFilter` / `readPersistedDraft`. `extras[].badge` = `CountBadge` no canto (primary); `0`/vazio some. Sino/caixa usam o mesmo componente com `variant="destructive"`. |
| `download.customItems` | Itens extras no dropdown Baixar (host `onClick`; não misturar com json/csv/excel) |
| `enableSelection` / `idKey` | Seleção de linhas (`Checkbox` na coluna `_selecao`) |
| `getRowBgClass` / `rowBgOpacity` | Pinta o fundo da linha sem afetar a opacidade do texto. Habilita o botão **Cores** na toolbar (liga/desliga + slider de opacidade; padrão `10%`), persistido em `rowBgEnabled` e `rowBgOpacity` por `tableId`. |
| `getRowHref` | Rota do registro (ex.: `/consultas/ticket/:id`). Usar apenas quando o próprio registro tem página de detalhe: clique com o botão do scroll (meio) na linha abre em nova guia (bloqueando autoscroll) e alimenta **Abrir em nova guia** / **Copiar link** no menu de contexto. |

## Coluna

`accessorKey`, `title`, `type`. Badges declarativos: `badges`. Célula custom: `onRenderCell`. Ações: `type: 'action'`, `accessorKey: '_acoes'`.

### Badges declarativos (`ColumnConfig.badges`)

Para status, categorias ou etiquetas **não** monte `<Badge>` em `onRenderCell`. Use `badges` (precedência: `onRenderCell` > `badges` > render padrão por `type`). Reserve `onRenderCell` para célula composta (HoverCard, dois badges, lookup de nome, formatação especial).

- **Mapa estático** (`Record<string, ColumnBadgeItem>`): faz lookup exato em `String(value)` (com fallback case-insensitive em `toLowerCase()`).
- **Função dinâmica** (`(value, row) => ColumnBadgeItem | null | undefined`): útil quando a cor/ícone depende de outro campo da linha ou de uma faixa numérica (ex.: distância em metros).
- **`ColumnBadgeItem`**: `label?` (padrão: valor formatado), `variant?` (`'default' | 'secondary' | 'success' | 'destructive' | 'warning' | 'info' | 'outline'`, padrão `'secondary'`), `icon?` (ícone à esquerda) e `color?` (CSS/`var(--token)`/oklch para etiquetas dinâmicas do domínio).
- **`color`**: fundo sutil via `color-mix` + texto/ícone na cor — **sem borda** (mesmo padrão dos badges semânticos; não usa `variant: 'outline'`). Preferir tokens (`var(--chart-2)`, `var(--warning)`, …) a hex solto.
- Também funciona em colunas de array (`arrayString`, `arrayNumber`, `multiSelect`). Quando `label` é definido, busca global, cópia e exportação usam o texto resolvido.
- Contagem do badge do botão **Filtrar** (`extras[].badge`) é **do host**: a DataTable só exibe o número. Arrays vazios de multi-select **não** devem contar como filtro aplicado no produto.

```ts
{
  accessorKey: 'status',
  title: 'Status',
  type: 'select',
  badges: {
    aberto: { label: 'Aberto', variant: 'info', icon: CircleDot },
    fechado: { label: 'Fechado', variant: 'success', icon: CheckCircle2 },
    cancelado: { label: 'Cancelado', variant: 'destructive' },
  },
}

// Faixa numérica + cor de domínio (sem borda)
{
  accessorKey: 'distancia_metros',
  title: 'Distância (m)',
  type: 'number',
  badges: (value) => {
    const n = Number(value)
    if (!Number.isFinite(n)) return null
    if (n <= 50) return { label: String(n), variant: 'info' }
    if (n <= 100) return { label: String(n), variant: 'warning' }
    if (n <= 150) return { label: String(n), color: 'oklch(0.65 0.16 50)' }
    return { label: String(n), variant: 'destructive' }
  },
}
```

`RowAction.hidden(row)` omite aquela ação na linha, no menu da coluna e no botão direito. A coluna continua se outra ação da mesma linha ficar visível. `permission` continua valendo para todas as linhas; `hidden` é o recorte por dado (por exemplo, encerrar vigência só enquanto o comunicado está vigente).

`RowAction.href(row)` renderiza o item como `<Link to={href}>` tanto no dropdown `_acoes` quanto no menu de contexto — clique normal navega na aba atual, enquanto clique com o botão do scroll ou `Ctrl/Cmd+clique` abre em nova guia nativamente (ideal para ações de referência como *Abrir cliente* / *Abrir OS* em relatórios que não possuem página própria de registro).

Tipos de coluna: `string`, `number`, `select`, `multiSelect`, `currency`, `date`, `dateTime`, `dateTimeSecond`, `boolean`, `arrayString`, `arrayNumber`, `record` (objetos chave/valor colapsáveis), `action`.

Filtros tipados: [filtros-pendente.md](./filtros-pendente.md). Modo servidor: [modo-servidor.md](./modo-servidor.md). Stress: [break-ui.md](./break-ui.md).

## Menu de contexto (botão direito)

Clicar com o botão direito em qualquer célula de uma linha de dados destaca o registro e abre um menu próprio (interrompendo a propagação para o menu global do `AppShell`):

- **Ações do registro**: lista as ações definidas em colunas `type: 'action'` executando para `row.original`. Ação com `hidden(row)` não entra.
- **Abrir em nova guia** / **Copiar link**: só se o clique foi em um alvo de rota na célula (`Link`, `AppNavButton` ou `data-ilumea-href`) — use isso em colunas de referência/FK que levam a outra tela.
- **Cópia**: copiar o dado formatado da célula clicada, copiar a linha inteira (colunas visíveis separadas por tabulação) ou copiar a linha em JSON.
- **Seleção**: alternar seleção da linha quando `enableSelection` estiver ativo.
- **Recarregar**: quando `reload` / origem consulta permitir.

Contrato de navegação a partir da célula: [shell/menu-contexto.md](../shell/menu-contexto.md) (seção “Referência / dependência na célula”). Clique esquerdo no `Link` = SPA; botão direito = menu da linha com abrir em nova guia.

## Carga

No playground/piloto: lista pode abrir vazia; Recarregar dispara o fetch do host. Depois de mutação, o mesmo fetch.
