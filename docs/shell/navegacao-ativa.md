# Navegação ativa (sidebar)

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
