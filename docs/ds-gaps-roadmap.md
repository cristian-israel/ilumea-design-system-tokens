# Ilumea — gaps e roadmap (revisão DS)

> Revisão focada só no design system (`packages/*` + lab). Consumidores de produto (`web-new`, `web-external-new`, CRM) **não** são escopo de implementação aqui. O CRM entra só como **banco de ideias** de interação — nunca como referência de layout, densidade ou cor.

**Data:** 2026-03-04  
**Identidade:** [DESIGN.md](../DESIGN.md) · **Plano:** [design-system-plano-v4.md](./design-system-plano-v4.md)

---

## 1. Estado por pacote

| Pacote | Papel | Situação |
| --- | --- | --- |
| `@cristian-israel/ilumea_tokens` | CSS vars + Tailwind theme | Estável (Public Sans, escala tipográfica, status, controls, `surface-inset`, escada clara). Storybook Foundation + [tokens/superficies-e-tema.md](./tokens/superficies-e-tema.md). |
| `@cristian-israel/ilumea_ui` | Primitivos shadcn/Radix + overlay manager + preferências | Catálogo amplo; Storybook cobre só um pedaço (Button, Input, Card, Badge, Toast, Select, ArrayInput). |
| `@cristian-israel/ilumea_app_kit` | Shell, DataTable, form draft, actions, permissões, atalhos, FileViewer, status | Contratos maduros; playground cobre shell/tabela/form/overlays; Storybook **não** documenta app-kit (de propósito). |

**Regra de camada (inalterada):** negócio, fetch e socket ficam no host. Pacote não busca dado.

---

## 2. Matriz de cobertura (resumo)

Legenda: **D** = doc/contrato · **S** = Storybook · **P** = playground · **C** = projeto consumidor

### 2.1 `@cristian-israel/ilumea_ui` — bem coberto (D+P, S parcial)

| Área | Exports | D | S | P |
| --- | --- | --- | --- | --- |
| Ação / feedback | Button, Badge, toast/Toaster, EmptyState*, Tooltip*, Skeleton, PageLoading, TableLoading | sim | parcial | sim |
| Form base | Input, Textarea, Label, FieldError, Checkbox, Switch, Radio*, Slider, Toggle*, Calendar, DatePicker, ArrayInput, Single/MultiSelect | sim | parcial | sim |
| Overlay | Dialog*, Sheet*, Drawer*, Popover*, HoverCard*, Dropdown*, ContextMenu*, Command*, `useUIStore` | sim | — | sim |
| Layout leve | Card*, Tabs*, Table*, FloatingBar*, Resizable* | parcial | parcial | sim |
| Preferências | `usePreferencesStore`, theme transition | sim | — | sim |

### 2.2 `@cristian-israel/ilumea_ui` — órfãos / ausentes

| Item | Situação |
| --- | --- |
| Avatar | **Ausente** — hosts usam iniciais ad hoc (`getUserInitials` no app-kit) |
| Progress | **Ausente** |
| Separator | **Ausente** como export (só dentro de menus) |
| Kbd | **Ausente** — atalhos formatam texto; CRM usa Kbd dedicado |
| Accordion / Collapsible | **Ausente** |
| Combobox dedicado | Parcial via Command + Select |
| TimePicker / DateTimePicker | **Ausente** (filtro de data = dia) |
| Chart* | **Ausente** (aberto no plano §19) |
| Pagination standalone | Só via DataTable |
| Breadcrumb UI | Só tipo `ShellBreadcrumb` no shell |
| Upload / Dropzone | **Ausente** |
| AlertDialog export | Existe arquivo interno; API pública = `showAlert` no store |

### 2.3 `@cristian-israel/ilumea_app_kit` — coberto no playground

| Área | Exports | Doc | Playground |
| --- | --- | --- | --- |
| Shell | AppShell, PageContainer, MobileBottomNav, LoginShell | navigation `.config.md`, shell/* | `/`, login, design |
| Data | DataTable, storage, last-update | data-table/* | `/tabela` |
| Form | useFormWithDraft, FormBody/Actions, adapters, RHF*, `RHFFieldArray` | form/* | `/formularios`, Componentes → Form |
| Actions | useActionDialog, useConfirmDialog | actions `.config.md` | Componentes → Feedback |
| Permissões | Can, RequirePermission, PermissionsProvider | shell/permissoes.md | Feedback + filiais |
| Atalhos | ShortcutsProvider, useRegisterShortcuts | shell/atalhos.md | shell shortcuts hook |
| Status | StatusPage, NotFound, Forbidden | shell/paginas-status.md | 404 / gates |
| File viewer | FileViewerProvider, useOpenFileViewer | feedback/overlays.md | demo mínima (SVG) |
| Health / prefs | SystemHealthPanel, PreferencesPanel | shell/* | `/saude`, `/preferencias` |
| Comunicados | SystemAnnouncementsPanel, SystemBroadcastController | shell/comunicados.md | `/comunicados` |
| Atualização | SystemUpdatePanel (`audience`) | shell/atualizacao.md | `/atualizacao` |
| Ordem do menu | filterNavGroups | shell/ordem-do-menu.md | sidebar sistema / métricas |
| Preloader | PreloaderProvider `enabled` | shell/preloader.md | Design |
| Rotas | ResourceRoutes, RouteOverlayGate, GenerateSubRoutes | interfaces/* | `/clientes` |

### 2.4 Docs defasados (corrigidos nesta revisão)

| Antes | Agora |
| --- | --- |
| Plano §4.2: `src/shortcuts/` “(pendente)” | Atalhos **feitos** — ver `docs/shell/atalhos.md` |
| Plano §13: “navegação inferior (mobile first)” como futuro | `mobileNav` **existe** (barra ícone-only + Menu drawer) |
| Fonte “em aberto” §19 | **Public Sans** fechada em DESIGN.md / tokens |
| Off-whites do claro se misturando | Escada `background` / `card` / `surface-inset` + doc tokens |
| Sem input de array de objetos | `RHFFieldArray` + contrato form |
| Theme só primary | Theme também define sidebar clara distinta da mesa |

---

## 3. Ideias CRM → destino Ilumea

Só padrões de interação. Sem portar chrome, Antd, cores ou domínio de ticket.

| Ideia (CRM) | Destino | Prioridade | Nota |
| --- | --- | --- | --- |
| Filtro global toolbar + faceted com contagem | **app-kit** (DataTable) | P0 | Já em `filtros-pendente.md` “Fora / próximo” |
| Sync filtro ↔ URL / server query | **app-kit** | P1 | Host passa estado; kit emite |
| DateTimePicker (hora) em filtros | **ui** + uso na DataTable | P1 | |
| Avatar / iniciais padronizados | **ui** | P0 | |
| Progress (determinístico / indeterminado) | **ui** | P0 | |
| Separator | **ui** | P0 | |
| Kbd | **ui** | P0 | Ajuda de atalhos / hints |
| Stepper / wizard multi-etapa (casca) | **app-kit** | P0 | Sem perguntas de negócio |
| Timeline (feed neutro) | **ui** | P0 | |
| Item list (linha agrupável) | **ui** | P0 | |
| Charts (wrapper fino) | **ui** (ou app-kit se precisar de casca de relatório) | P0 decisão / P1 build | Escolher lib no doc |
| File viewer rico (zoom, PDF, vizinhos) | **app-kit** (já existe; enriquecer + demo) | P1 | Demo playground hoje é mínima |
| Empty / loading system | **ui** (já existe) | P1 demo | Ampliar playground |
| Multi-sheet / workbook table | **app-kit** | P2 | Esperar 2º consumidor |
| Row tint / selection lock por FK | **app-kit** | P2 | |
| View-mode registry (table/card/fila) | **host** (+ preferência opcional depois) | P2 / host | Preferência de tela ≠ primitivo |
| Map (markers, polygons) | **adiar** | P2 | Dependência pesada; 2º host |
| Release / feature tours | **adiar** | P2 | |
| Notification inbox avançada | **host** UI + slots shell | host | Shell já tem inbox/notifs tipados |
| Schedule editors / schema field builders | **host** | host | Domínio forte |
| Questionnaire de OS / tickets | **host** | host | Usar Stepper genérico |
| Socket / lastUpdated dots | **host** | host | Kit só expõe `setLastUpdate` |

---

## 4. Gaps priorizados

### P0 — onda 1 (**feita**)

| # | Entrega | Camada | Status |
| --- | --- | --- | --- |
| 1 | DataTable: filtro global + faceted com contagem | app-kit | feito |
| 2 | `Avatar`, `Progress`, `Separator`, `Kbd` | ui | feito |
| 3 | `Stepper` | app-kit | feito |
| 4 | `Chart` (Recharts) | ui | feito |
| 5 | Playground FileViewer + Empty/Loading | playground | feito |
| 6 | `Timeline` + `Item` | ui | feito |

### P1 — em seguida

| Item | Camada |
| --- | --- |
| DataTable: sync URL / server filter query | app-kit |
| DateTimePicker (hora) para filtros e forms | ui |
| Accordion / Collapsible | ui |
| Enriquecer FileViewer (PDF/imagem/áudio) alinhado ao contrato atual | app-kit |
| Ampliar Storybook para átomos críticos sem story (Switch, Tabs, EmptyState, Avatar…) | storybook |

### P2 — quando houver 2º consumidor real

| Item | Camada |
| --- | --- |
| Multi-sheet DataTable | app-kit |
| Row background tint + selection lock | app-kit |
| Map primitive | ui ou pacote opcional |
| Release tours | app-kit |
| Upload / Dropzone | ui |
| View-mode switcher genérico | app-kit (só se 2 hosts pedirem o mesmo contrato) |

---

## 5. Anti-padrões (não subir do CRM)

- Copiar layout, densidade, Antd `Steps`/`Table`, ou paleta do CRM.
- Colocar fetch, socket ou permissão de domínio dentro de `packages/*`.
- “Questionnaire de OS”, board de escala, workspace de ticket como componente Ilumea.
- Um DS por projeto — continua **um** Ilumea, duas camadas.
- Storybook de AppShell/DataTable no lugar do playground (padrão atual permanece).

---

## 6. Charts — decisão de onda 1

**Escolha fechada para o DS:** [Recharts](https://recharts.org/) atrás de um wrapper fino em `@cristian-israel/ilumea_ui` (tema via tokens CSS; sem cor solta).

Motivos: JSX/React idiomático, light/dark via CSS variables, já familiar em stacks shadcn, suficiente para dashboards Operate sem virar motor de BI.

Fora de escopo do wrapper: queries, agregação, export PDF — host.

Se na implementação a dependência pesar demais no bundle do `ui`, mover o wrapper para `@cristian-israel/ilumea_app_kit` e manter `ui` sem charts; registrar a mudança neste doc.

---

## 7. Gate de implementação

- **Onda 1 implementada** (2026-03-04): Avatar, Progress, Separator, Kbd, Timeline, Item, Chart (Recharts), Stepper, faceted counts na DataTable, demos playground/storybook.
- Produto (`web-new`, `web-external-new`, CRM) consome via bump/link do pacote — fora desta trilha de DS.
- Próximo: P1 em §4 (URL sync filtros, DateTimePicker, Accordion, FileViewer rico, mais stories).

---

## 8. Referências rápidas

- Filtros DataTable: [data-table/filtros-pendente.md](./data-table/filtros-pendente.md)
- Overlays / FileViewer: [feedback/overlays.md](./feedback/overlays.md)
- Nav mobile: [packages/app-kit/src/navigation/.config.md](../packages/app-kit/src/navigation/.config.md)
- Índice de contratos: [README.md](./README.md)
