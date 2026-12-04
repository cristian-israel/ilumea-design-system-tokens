# Interfaces: rotas, overlays e cascas

Contrato da camada de telas no `@ilumea/app-kit`. Sem domínio, API ou socket.

Dialecto de path (giga-tools): `novo`, `:id/editar`, `:id`.  
Deep link de create/edit em modal: padrão CRM encapsulado em `RouteOverlayGate`.

---

## Três modos

| Modo | Quando usar | Como |
| --- | --- | --- |
| **1. Manager só** | Filtro, prefs, CRUD pontual sem deep link | `openModal` / `openFormModal` — URL intacta |
| **2. Rota → overlay** | **Padrão** de create/edit curto com deep link | Sub-rota + `RouteOverlayGate` (`modal` / `sheet` / `drawer`) + casca (`FormModalLayout` / `FormSheetLayout` / `FormDrawerLayout`); lista permanece montada |
| **3. Rota → página** | Exceção: formulário pesado / multi-seção | Sub-rota + `FormPageShell` + `pagePaths` (SPA via `Link`, sem reload) |

`ResourceRoutes` **não** é modal. Mantém a **lista montada** e empilha sub-rotas por cima (modo 2: modal sem “recarregar” a lista). Paths em `pagePaths` escondem a lista (modo 3). O modo 1 nem passa por ele.

---

## Peças

### Routing (`packages/app-kit/src/routing/`)

- `GenerateSubRoutes` — `{ path, element }[]` → `<Route>` + fallback.
- `createResourcePaths('/clientes')` → `{ list, novo, editar(id), detalhe(id) }`.

Folha no host: `path="clientes/*"` para a tela aninhar sub-rotas. Create/edit **não** entram no menu global.

### Overlays

- `@ilumea/ui`: `useUIStore.openModal` / `closeModal` (+ sheet/drawer/alert).
- `openFormModal` / `closeFormModal` — helper fino no app-kit.
- `RouteOverlayGate` — no mount abre `modal` / `sheet` / `drawer`; no dismiss `navigate(listPath, { replace: true })`; no unmount fecha overlay órfão (close adiado num tick para não reanimar no remount do React Strict Mode). `content` pode ser `(close) => <Form… onClose={close} />` (estado do form **dentro** do content). Drawer = sobe de baixo (mobile / campo). `openModal` / `openSheet` / `openDrawer` com o mesmo `id` atualizam o conteúdo no lugar (não empilham).

### Cascas

- `ListPageShell` — título, descrição, actions, children.
- `FormPageShell` — voltar à lista, título, campos, footer.
- `FormModalLayout` — campos + Cancelar/Salvar no footer do Dialog.
- `FormSheetLayout` / `FormDrawerLayout` — mesma ideia no sheet / drawer.
- `ResourceRoutes` — `list` + `subRoutes` + `pagePaths` (só full-page).

---

## Exemplo (playground `/clientes`)

```tsx
<ResourceRoutes
  list={<ClientesList />}
  pagePaths={['novo-pagina']}
  subRoutes={[
    { path: 'novo', element: <RouteOverlayGate … content={(close) => <Form… />} /> },
    { path: 'novo-pagina', element: <FormPageShell … /> },
  ]}
/>
```

- Toolbar Novo → `href: paths.novo` (modo 2).
- Botão “Novo (página)” → `/clientes/novo-pagina` (modo 3).
- Botão “Modal avulso” → `openFormModal` (modo 1).

---

## O que não fazer

- Colocar `/novo` no nav catalog.
- Guardar estado de formulário fora do content do gate (o overlay guarda o element no store; state precisa viver no componente montado no manager).
- Montar `Dialog`/`Sheet` na página — sempre pelo manager.
- Usar `<a href>` na toolbar da DataTable — o kit usa `Link` (reload completo quebra o modal por cima da lista).
- Misturar fetch/domínio nestas peças.
