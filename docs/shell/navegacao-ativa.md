# Navegação ativa (sidebar e mobile)

## Match de rota

- `isPathActive` — match bruto: igual ou prefixo (`/filiais` casa com `/filiais/regioes`).
- `isNavHrefActive` — usado na sidebar: prefixo **só** se nenhuma outra href do menu for um match **mais específico**.

Assim, no mesmo nível:

| Item | href | Em `/filiais/regioes` |
| --- | --- | --- |
| Lista | `/filiais` | inativo |
| Regiões | `/filiais/regioes` | ativo |

Pai com `children` continua destacado via `itemOrChildActive` quando algum filho está ativo.

Helpers: `collectNavHrefs`, exportados de `@cristian-israel/ilumea_app_kit`.

## Visual da rota ativa

- **Rota / subrota ativa (folha):** `bg-sidebar-primary` / `sidebar-primary-foreground` (destaque principal).
- **Rota pai (ramo com filho ativo):** `bg-sidebar-accent` / `sidebar-accent-foreground` (destaque secundário) + `font-medium`; permanece expandida automaticamente, inclusive ao recarregar a página. **Recolher rotas** (botão direito) fecha esse ramo junto com os demais até a próxima troca de rota. O grupo em volta não fecha por esse atalho.
- **Sidebar recolhida (`--sidebar-width-collapsed`):** ícone da rota folha ativa usa `bg-sidebar-primary` e o ícone do pai com subrota ativa aparece destacado com `bg-sidebar-accent`.
- Inativa: `hover:bg-sidebar-accent`.

### Trilho colapsado e profundidade ≥ 2

No trilho de ícones, um item com `children` abre um popover. Filhos que também são ramo (sem `href`, com `children`) entram na mesma cadeia via `PopoverBranchItem` — o painel não usa só `LeafLink`, senão nós intermediários somem e sobra só o título do pai.

`forcePopover` no render do trilho ignora `childrenPresentation: 'inline'`, para não abrir accordion dentro do popover estreito. `childrenPresentation: 'popover'` continua valendo sobretudo na sidebar expandida.

No escuro, `--sidebar-primary` é superfície elevada (não alias da primary clara).

## MobileBottomNav (aba Menu)

- Aba da `bar`: ativa por `pathMatches` no `href` (`end: true` = exato; senão prefixo).
- Aba **Menu**: ativa se o drawer estiver aberto **ou** a rota atual casar com algum `mobileNav.menu[].href` **ou** com `userMenu[].href` (quando o host informar `href`).
- Itens do drawer (`menu` e `userMenu` com `href`) usam o mesmo destaque de linha ativa (`bg-muted text-primary`).
- Se uma aba da barra também casar, a barra ganha o indicador (prioridade sobre Menu).
