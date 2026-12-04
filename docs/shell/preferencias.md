# Preferências

Painel do app-kit: `PreferencesPanel`. Presente em **todo** host autenticado (internal, external, …). O que muda entre apps é quais **seções** aparecem.

## Rota e menu

- Path típico: `/preferencias` (sem `permission` — aberto a quem está logado).
- Entrada na sidebar / `userMenu` / `mobileNav.menu` — o host monta; o kit só entrega o painel.

## Seções (`sections`)

| Chave | Conteúdo | Default |
| --- | --- | --- |
| `theme` | Claro / escuro / sistema | `true` |
| `toasts` | Posição + teste | `true` |
| `behavior` | Limpar rascunho no submit | `true` |
| `tables` | Densidade / grade DataTable | `true` |

App sem DataTable:

```tsx
<PreferencesPanel sections={{ tables: false }} />
```

Preferências ficam no `localStorage` do navegador (`usePreferencesStore`). Tema: ver também [tokens/superficies-e-tema.md](../tokens/superficies-e-tema.md).
