# @cristian-israel/ilumea_app_kit

## 0.1.13

- `app-update`: `AppUpdateProvider` / `useAppUpdate` integrado ao `AppKitProvider` (detecção Event-Driven + `ETag 304`, deduplicação entre abas via `BroadcastChannel` e atualização manual sob escolha do usuário)
- `./vite`: plugin `ilumeaAppVersionPlugin` (`@cristian-israel/ilumea_app_kit/vite`) com injeção de `window.__ILUMEA_BUILD_INFO__` e emissão de `version.json`
- UI de atualização suave integrada em `SidebarBrand` (expandida e recolhida), `MobileBottomNav` e `PreferencesPanel`

## 0.1.0

- AppShell: `mobileNav` — barra inferior (até 3 rotas + Menu/drawer), padrão Keeptime; desktop mantém sidebar/mesa
- AppShell (sidebar duas formas, topbar, preferências)
- DataTable (persistência, filtros tipados, `mode="server"`, break-ui harden)
- Interfaces de rota/overlay, atalhos e paleta de comandos
- Formulários: `FormBody`/`FormActions`, adapters modal/sheet/drawer/página, `useFormWithDraft`, wrappers `RHF*`
- Draft: catálogo automático (`draftKey`/`draftLabel`/`clearDraftOnSubmitDefault`) + overrides por form nas Preferências
