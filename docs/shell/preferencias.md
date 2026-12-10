# Preferências

Painel do app-kit: `PreferencesPanel`. Presente em **todo** host autenticado (internal, external, …). O que muda entre apps é quais **seções** aparecem.

## Rota e menu

- Path típico: `/preferencias` (sem `permission` — aberto a quem está logado).
- Entrada na sidebar / `userMenu` / `mobileNav.menu` — o host monta; o kit só entrega o painel.

## Seções (`sections`)

| Chave | Conteúdo | Default |
| --- | --- | --- |
| `theme` | Claro / escuro / sistema | `true` |
| `toasts` | Posição (desktop) + teste | `true` |

No mobile (`max-width: 767px`) a posição é fixa em `top-center`: o `UIProvider` ignora a preferência salva e o painel esconde os botões de direção.
| `behavior` | Rascunhos (formulários): padrão global e modal por formulário (quando `draftForms` é passado) | `true` |
| `tables` | Densidade / grade DataTable | `true` |
| `systemNotifications` | Ativar notificações do sistema (fora do site). Ver [notificacoes-sistema.md](./notificacoes-sistema.md) | `false` |

App sem DataTable e com catálogo explícito de formulários:

```tsx
<PreferencesPanel draftForms={DRAFT_FORMS_CATALOG} sections={{ tables: false }} />
```

Itens de `draftForms` (`DraftFormPreferenceItem`) aceitam `{ draftKey, label, clearDraftOnSubmitDefault?, permission? }`. Quando `permission` é informado e há `PermissionsProvider`, o painel filtra automaticamente. Se `draftForms` não for passado (ou ficar vazio), o card mostra apenas o switch global.

Preferências ficam no `localStorage` do navegador (`usePreferencesStore`). Tema: ver também [tokens/superficies-e-tema.md](../tokens/superficies-e-tema.md).

## Sincronização por conta (servidor)

O `@cristian-israel/ilumea_app_kit` **não faz requisições HTTP** nem fixa endpoints — ele fornece o contrato genérico para qualquer projeto sincronizar a configuração de interface do usuário autenticado com o seu próprio backend:

- **`snapshotIlumeaUserConfig(): IlumeaUserConfigSnapshot`**: coleta `{ preferences, favorites, tables }`:
  - `preferences`: estado atual de `usePreferencesStore` (`ilumea:preferences:v1`).
  - `favorites`: rotas favoritadas da sidebar (`ds:nav-favorites:v1`).
  - `tables`: estados das `DataTable` (`ds:table:<tableId>:v1`) que diferem do estado padrão (tabelas intactas ficam de fora para manter o payload leve).
  - **Rascunhos de formulário (`ilumea:draft:*`) não entram no snapshot** — permanecem sempre locais no navegador.
- **`applyIlumeaUserConfig(snapshot: Partial<IlumeaUserConfigSnapshot>)`**: hidrata preferências (via `usePreferencesStore.getState().hydrate(partial)`, aplicando `.dark` sem transição), favoritos da sidebar e estados das tabelas em `localStorage`, suprimindo notificações de mudança durante a hidratação (sem loop de `PATCH`).
- **`subscribeIlumeaUserConfigChanges(listener: () => void)`**: dispara quando preferências, favoritos da sidebar ou estado de qualquer `DataTable` mudam (ignorando mudanças vindas de `applyIlumeaUserConfig`), permitindo ao host agendar um `PATCH` com debounce.

Exemplo de integração no host (ex.: provider montado quando autenticado):

```tsx
import {
  applyIlumeaUserConfig,
  snapshotIlumeaUserConfig,
  subscribeIlumeaUserConfigChanges,
} from '@cristian-israel/ilumea_app_kit'

// 1) Ao autenticar: buscar do backend e aplicar
const remote = await api.get('/usuarios/configuracoes-front')
applyIlumeaUserConfig(remote)

// 2) Ao alterar qualquer preferência / favorito / tabela: enviar snapshot (com debounce)
const unsubscribe = subscribeIlumeaUserConfigChanges(() => {
  schedulePatch(() => api.patch('/usuarios/configuracoes-front', snapshotIlumeaUserConfig()))
})
```

Campos específicos de negócio (como preferências de som de um produto) podem ser anexados pelo host no mesmo payload sem alterar o contrato do Ilumea.
