# Contratos Ilumea

Mapa do que é tipado e documentado. Pacotes: `@cristian-israel/ilumea_tokens`, `@cristian-israel/ilumea_ui`, `@cristian-israel/ilumea_app_kit`.

Regra contínua do agente: [`.cursor/rules/identidade.mdc`](../.cursor/rules/identidade.mdc).  
Configs locais (ler antes de editar a área): `packages/*/src/**/.config.md`.

## Índice

| Uso | Tipos (entrada) | Doc | Config agente |
|---|---|---|---|
| Tokens / superfícies / theme | CSS + `@theme` | [DESIGN.md](../DESIGN.md), [tokens/superficies-e-tema.md](./tokens/superficies-e-tema.md), Storybook Foundation | identidade |
| Button, Badge, Input, ArrayInput, FloatingBar… | `ButtonProps`, `ArrayInputProps`, … em `@cristian-israel/ilumea_ui` | [ui/base.md](./ui/base.md), Storybook `UI/*` | identidade |
| Mensagens / Chat (`Bubble`, `Message`, `MessageScroller`) | `BubbleProps`, `MessageProps`, `MessageSystemProps`, `MessageScrollerProps` em `@cristian-israel/ilumea_ui` | [ui/mensagens.md](./ui/mensagens.md) | identidade |
| Select / Multi / debounce | `SingleSelectProps`, `MultiSelectProps` | [ui/select.md](./ui/select.md), [ui/busca-debounce.md](./ui/busca-debounce.md) | — |
| Switch vs Checkbox | — | [ui/switch.md](./ui/switch.md) | — |
| Overlays (modal/sheet/drawer/alert/notice) | `ModalConfig`, `SheetConfig`, `DrawerConfig`, `AlertConfig`, `NoticeConfig` | [feedback/overlays.md](./feedback/overlays.md) | [overlay](../.cursor/rules/overlay.mdc) |
| Preferências / tema claro-escuro | `Preferences`, `THEME_INIT_SCRIPT` em `@cristian-israel/ilumea_ui` | [ui/base.md](./ui/base.md#tema-e-transição-usepreferencesstore), Preferências no playground | — |
| Diagnóstico (API / Socket) | `SystemHealthPanelProps`, `ApiHealthClient`, `SocketHealthClient` | [shell/health-monitor.md](./shell/health-monitor.md) | — |
| Atualização (build / notas) | `SystemUpdatePanelProps`, `AppUpdateConfig` | [shell/atualizacao.md](./shell/atualizacao.md) | — |
| Comunicados | `SystemAnnouncementsPanelProps`, `SystemAnnouncementItem` | [shell/comunicados.md](./shell/comunicados.md) | — |
| Notificações (CRUD do sino) | `SystemNotificationsPanelProps`, `SystemNotificationItem` | [shell/notificacoes.md](./shell/notificacoes.md) | — |
| Notificações do sistema (fora do site) | `NotifyNativeOptions`, `UseNativeNotificationsResult` | [shell/notificacoes-sistema.md](./shell/notificacoes-sistema.md) | — |
| Fila de avisos e reload | `SystemBroadcastControllerProps`, `SystemBroadcastModalItem` | [shell/fila-de-avisos.md](./shell/fila-de-avisos.md) | — |
| Ordem do menu (sistema / métricas) | `SYSTEM_NAV_TAIL`, `METRICS_NAV_TAIL` | [shell/ordem-do-menu.md](./shell/ordem-do-menu.md) | — |
| DataTable | `DataTableProps`, `ColumnConfig`, … | [data-table/contrato.md](./data-table/contrato.md) | [data-table](../.cursor/rules/data-table.mdc) |
| RecordInspector (detalhe dinâmico) | `RecordInspectorProps`, `RecordInspectorMapValue` | [record-inspector/.config.md](../packages/app-kit/src/record-inspector/.config.md) | — |
| Formulário / draft / RHF / listas | `UseFormWithDraftOptions`, `RHFFieldArrayProps`, … | [form/contrato.md](./form/contrato.md) | [form](../.cursor/rules/form.mdc) |
| Action / Confirm | `ActionState`, `ConfirmOptions` | [feedback/overlays.md](./feedback/overlays.md) | [action-dialog](../.cursor/rules/action-dialog.mdc) |
| Shell / nav / atalhos / menu contexto | `AppShellProps`, `NavGroup`, `Shortcut` | [shell/](./shell/), [shell/menu-contexto.md](./shell/menu-contexto.md) | — |
| Preferências (tema / toasts / tabelas / sync por conta) | `PreferencesPanelProps`, `IlumeaUserConfigSnapshot` | [shell/preferencias.md](./shell/preferencias.md) | — |
| Preloader global | `PreloaderProviderProps`, `PreloaderController` | [shell/preloader.md](./shell/preloader.md) | — |
| Permissões | `PermissionsProviderProps`, `RequirePermissionProps`, `CanProps` | [shell/permissoes.md](./shell/permissoes.md) | — |
| Páginas de status (403 / 404) | `StatusPageProps`, `NotFoundPageProps`, `ForbiddenPageProps` | [shell/paginas-status.md](./shell/paginas-status.md) | — |
| Rotas / cascas | `ResourceRoutesProps`, `FormPageShellProps` | [interfaces/rotas-overlays.md](./interfaces/rotas-overlays.md) | — |
| Stepper | `StepperProps`, `StepperStep` | [interfaces/stepper.md](./interfaces/stepper.md) | — |
| Plano geral | — | [design-system-plano-v4.md](./design-system-plano-v4.md) | — |
| Gaps / roadmap DS | — | [ds-gaps-roadmap.md](./ds-gaps-roadmap.md) | — |

## Onde olhar no código

```
packages/tokens/src/          ← variáveis CSS
packages/ui/src/index.ts      ← exports tipados da base
packages/app-kit/src/index.ts ← exports tipados do kit
packages/app-kit/src/data-table/types.ts
packages/app-kit/src/form/
packages/app-kit/src/navigation/types.ts
```

## Regra de ouro

- Contrato genérico → pacote + doc aqui.
- Regra de negócio / fetch / socket → projeto consumidor.
- Mocks → só `apps/playground` ou stories.
