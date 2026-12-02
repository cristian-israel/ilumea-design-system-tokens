# Storybook

App: `apps/storybook`. Peças isoladas de `@ilumea/ui` (não shell/DataTable — isso fica no playground).

## Comandos

```bash
pnpm storybook          # http://localhost:6006
pnpm build:storybook    # saída em apps/storybook/storybook-static
```

## Tema

Toolbar **Tema** (Light / Dark) aplica `.dark` no `documentElement`.

## Stories atuais

| Grupo | Stories |
| --- | --- |
| Foundation/Tokens | Overview (cinzas, status, tipografia, controles, superfícies) |
| UI/Button | Default, Variants, Sizes, Disabled |
| UI/Input | Default, WithLabel, Disabled |
| UI/Card | Basic |
| UI/Badge | Variants, BooleanLike |
| UI/Toast | Triggers |
| UI/Select | Single, Multi |

Paleta de preview alinhada ao playground (primary pastel).
