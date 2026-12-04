# Menu de contexto (botão direito)

O `@ilumea/app-kit` substitui o menu padrão do navegador por menus contextuais construídos sobre `ContextMenu` (`@ilumea/ui`).

**Só desktop (ponteiro fino + hover).** Em touch/mobile o menu não monta — long-press não abre Voltar/Avançar nem o menu da linha; no celular as ações da tabela ficam no dropdown `_acoes`.

## Global (`AppShell`)

Envolve o shell inteiro (`AppContextMenu`):

- **Voltar / Avançar**: navega pelo histórico interno/do navegador e fica desabilitado quando não há página anterior ou próxima.
- **Copiar seleção**: aparece quando existe texto selecionado na página.
- **Copiar link da página**: copia `window.location.href`.
- **Recolher / Expandir menu**: alterna a sidebar quando ela não está oculta (`hideSidebar`).

## Na tabela (`DataTable`)

O botão direito sobre uma linha de dados interrompe a propagação para o `AppShell` e abre o menu do registro sob o cursor (ações de colunas `type: 'action'`, copiar dado da célula, copiar linha em TSV, copiar linha em JSON e selecionar/desmarcar linha quando `enableSelection` estiver ativo). Ver [data-table/contrato.md](../data-table/contrato.md).
