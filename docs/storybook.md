# Storybook

App: `apps/storybook`. Peças isoladas de `@cristian-israel/ilumea_ui` (não shell/DataTable — isso fica no playground).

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
| Foundation/Tokens | Overview (cinzas, status, tipografia, controles, superfícies incl. `surface-inset`) |
| UI/Button | Default, Variants, Sizes, Disabled |
| UI/Input | Default, WithLabel, Disabled |
| UI/Card | Basic |
| UI/Badge | Variants, BooleanLike |
| UI/Toast | Triggers |
| UI/Select | Single, Multi |
| UI/ArrayInput | Chips / list / number |

Paleta de preview alinhada ao playground (primary de marca). Superfícies e theme: [`docs/tokens/superficies-e-tema.md`](./tokens/superficies-e-tema.md). `RHFFieldArray` vive no playground (`/formularios`), não no Storybook.
