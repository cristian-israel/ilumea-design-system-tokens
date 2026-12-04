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
- **Rota pai (ramo com filho ativo):** `bg-sidebar-accent` / `sidebar-accent-foreground` (destaque secundário) + `font-medium`; permanece expandida automaticamente, inclusive ao recarregar a página.
- **Sidebar recolhida (`--sidebar-width-collapsed`):** ícone da rota folha ativa usa `bg-sidebar-primary` e o ícone do pai com subrota ativa aparece destacado com `bg-sidebar-accent`.
- Inativa: `hover:bg-sidebar-accent`.

No escuro, `--sidebar-primary` é superfície elevada (não alias da primary clara).
