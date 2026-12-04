# Atalhos e paleta

Contrato §10.4 do plano. Implementação em `@cristian-israel/ilumea_app_kit`.

Rota ativa na sidebar: `docs/shell/navegacao-ativa.md`.

## Uso

`AppShell` já monta `ShortcutsProvider` com built-ins:

| Atalho | Ação |
| --- | --- |
| `mod+k` | Paleta de comandos |
| `mod+b` | Alternar sidebar |
| `shift+?` | Ajuda de atalhos |

Projeto registra os seus:

```tsx
useRegisterShortcuts([
  {
    id: 'novo-cliente',
    keys: 'g c',
    label: 'Ir para clientes',
    group: 'Navegação',
    run: () => navigate('/clientes'),
  },
])
```

- `mod` = Cmd (Mac) / Ctrl.
- Sequências: `g c` (janela ~800ms).
- Por padrão **não** dispara em input/textarea (`allowInInput: true` libera).
- `permission` + `can` filtram paleta, ajuda e hotkeys.
- Escopos: `setActiveScopes` / prop `activeScopes` (sempre inclui `global` se o provider estiver no shell).
