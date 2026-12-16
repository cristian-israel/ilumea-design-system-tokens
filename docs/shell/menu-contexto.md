# Menu de contexto (botão direito)

O `@cristian-israel/ilumea_app_kit` substitui o menu padrão do navegador por menus contextuais construídos sobre `ContextMenu` (`@cristian-israel/ilumea_ui`).

**Só desktop (ponteiro fino + hover).** Em touch/mobile o menu não monta — long-press não abre Voltar/Avançar nem o menu da linha; no celular as ações da tabela ficam no dropdown `_acoes`.

## Global (`AppShell`)

Envolve o shell inteiro (`AppContextMenu`):

- **Aba anterior / Próxima aba** (quando o clique ocorre dentro de um bloco `<Tabs>`): exibe o nome da aba destino e a dica de atalho `Ctrl+←` / `Ctrl+→`, omitindo automaticamente a anterior na primeira aba e a próxima na última. O atalho `Ctrl+←` / `Ctrl+→` também funciona diretamente pelo teclado no `<Tabs>` focado, sob o mouse (`hover`) ou último interagido (ignorando campos editáveis como `input` e `textarea`).
- **Voltar / Avançar**: navega pelo histórico interno/do navegador e fica desabilitado quando não há página anterior ou próxima.
- **Abrir em nova guia**: aparece quando o clique é sobre um alvo de rota — `<a href>` (ex.: `Link` do React Router) ou elemento com `data-ilumea-href="/rota"`. Abre a URL absoluta em `_blank`.
- **Copiar seleção**: aparece quando existe texto selecionado na página.
- **Copiar link** / **Copiar link da página**: com alvo de rota, copia esse link; senão, copia `window.location.href`.
- **Recolher rotas**: só no botão direito **dentro da sidebar** (não na mesa). Fecha todo ramo de rota aberto (incluindo o pai da rota ativa). Grupos não entram: cada grupo só abre e fecha no clique do próprio rótulo. O item só aparece com alguma rota aberta, e some no trilho de ícones ou com a sidebar oculta. A rota ativa volta a expandir o pai na próxima navegação.
- **Recolher / Expandir menu**: alterna a sidebar quando ela não está oculta (`hideSidebar`).

**Contrato de CTA de rota (telas do app):**

| Caso | Use |
|------|-----|
| Botão/atalho que leva a outra rota | `AppNavButton` (`to`) ou `Link` / `Button asChild` + `Link` |
| Ação sem URL (tema, submit, abrir modal) | `Button` + handler |
| Fallback raro (tem que ser `<button>` + `navigate`) | `data-ilumea-href` (`ILUMEA_NAV_HREF_ATTR`) |

O shell já marca a sidebar e o voltar do `FormPageShell`. O clique no breadcrumb preenche **Buscar rota** com o rótulo do trecho. Não use `onClick` + `navigate` em CTAs de rota — o menu de “Abrir em nova guia” só enxerga `<a href>` / `data-ilumea-href`.

## Na tabela (`DataTable`)

O botão direito sobre uma linha de dados **substitui** o menu global do `AppShell` (a tabela interrompe a propagação) e abre o menu do registro:

- ações de colunas `type: 'action'`
- **Abrir em nova guia** / **Copiar link** — quando o clique foi em um alvo de rota dentro da célula (`Link`, `AppNavButton` ou `data-ilumea-href`) — típico em colunas de **referência** / **FK** / dependência que levam a outra tela
- copiar dado da célula, linha em TSV/JSON, selecionar/desmarcar quando `enableSelection` estiver ativo
- **Recarregar** quando aplicável

### Referência / dependência na célula

Para um valor que navega para outra rota (ex.: nome do veículo → ficha, assunto → cadastro):

```tsx
{
  accessorKey: 'veiculo_nome',
  title: 'Veículo',
  type: 'string',
  onRenderCell: (_value, row) =>
    row.veiculo_id ? (
      <Link to={`/despesas/frotas/veiculos/${row.veiculo_id}`} className="text-primary underline-offset-2 hover:underline">
        {row.veiculo_nome}
      </Link>
    ) : (
      '—'
    ),
}
```

Alternativas: `AppNavButton` (quando o visual for botão) ou `data-ilumea-href` em um `<button>`. **Não** use só `onClick={() => navigate(...)}` — o menu não enxerga a rota.

Toolbar `novo` / `extras` com `href` já usam `Link` e entram no menu global (estão fora do trigger da linha). Lookups de `dependencies` são recarga de domínio, não navegação.

Ver [data-table/contrato.md](../data-table/contrato.md).
