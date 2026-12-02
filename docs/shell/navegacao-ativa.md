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

Helpers: `collectNavHrefs`, exportados de `@ilumea/app-kit`.

## Visual da rota ativa

- **Rota (folha de topo):** `bg-sidebar-primary` / `sidebar-primary-foreground` (fill mais escuro/forte).
- **Subrota (folha aninhada):** `bg-sidebar-accent` / `sidebar-accent-foreground` (fill mais claro).
- Inativa: `hover:bg-sidebar-accent`.
- Ramo (pai): só `font-medium` — sem fill, para não parecer “slider” com a subrota.

No escuro, `--sidebar-primary` é superfície elevada (não alias da primary clara).
