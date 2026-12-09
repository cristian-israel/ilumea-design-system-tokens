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
