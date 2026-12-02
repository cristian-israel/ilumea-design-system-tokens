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

Folha ativa: fundo `bg-primary` / texto `primary-foreground` (mesma escala do botão primary).

- Ativa: sem hover que mude a cor de fundo.
- Inativa: `hover:bg-sidebar-accent`.
- Ramo (pai): `sidebar-accent` + `sidebar-primary` (texto), sem pintar de primary sólido.
