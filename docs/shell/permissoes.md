# Permissões (`@cristian-israel/ilumea_app_kit`)

Controle de visibilidade e acesso em 4 camadas, sem acoplar formato de JWT/roles nem biblioteca de rotas.

Exports: `PermissionsProvider`, `usePermissions`, `useOptionalPermissions`, `Can`, `RequirePermission`, `getPermissionForPath` (`packages/app-kit/src/permissions/` e `navigation/find-nav-permission.ts`).

> **Front-end ≠ segurança real:** a guarda no client evita telas quebradas e melhora a UX; o back-end continua sendo a fonte de verdade (HTTP `403`).

## Camadas

1. **Fonte (`PermissionsProvider`):** recebe `can: (permission: string) => boolean` injetada pelo app.
2. **Menu e atalhos (`AppShell`):** `can` em `AppShellProps` é opcional — quando omitido, lê automaticamente do `PermissionsProvider` para filtrar a sidebar (`filterNavGroups`) e a paleta de atalhos (`ShortcutsProvider`).
3. **Guarda de rota (`RequirePermission`):** envolve uma rota específica (`<RequirePermission permission="filiais:regioes">`) ou o `<Outlet />` com `getPermissionForPath(nav, pathname)`:
   - Suporta permissão única ou lista com `mode: 'all' | 'any'` (padrão `'all'`).
   - Aguarda `PreloaderProvider` (`waitForPreloader = true`) para nunca piscar `403` durante o boot.
   - Sem permissão: renderiza `ForbiddenPage` (403) por padrão, `fallback` customizado ou redireciona via `redirectTo` + `onNavigate`.
4. **Guarda de UI (`<Can>`):** oculta ou substitui botões/blocos dentro de uma tela permitida (`<Can permission="clientes:excluir" fallback={null}>`).
5. **Ações e colunas na `DataTable`:** `ColumnConfig`, `RowAction`, `ToolbarNovo`, `ToolbarAction` e `ToolbarDependency` aceitam `permission` (e `permissionMode`). Quando não permitido, o item some automaticamente (e se nenhuma `RowAction` restar, a coluna `Ações` inteira é ocultada).

## Herança no `nav`

`getPermissionForPath(groups, currentPath)` encontra o match mais específico via `isNavHrefActive` e acumula permissões de itens pai + filho.
