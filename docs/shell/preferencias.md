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
| `behavior` | Rascunhos (formulários): padrão global e modal por formulário | `true` |
| `tables` | Densidade / grade DataTable | `true` |

App sem DataTable:

```tsx
<PreferencesPanel sections={{ tables: false }} />
```

Preferências ficam no `localStorage` do navegador (`usePreferencesStore`). Tema: ver também [tokens/superficies-e-tema.md](../tokens/superficies-e-tema.md).
