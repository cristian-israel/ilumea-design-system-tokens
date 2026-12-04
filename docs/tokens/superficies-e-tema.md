# Superfícies e tema

Contrato visual de fundos e da cor principal opcional. Fonte dos valores: [`packages/tokens/src/tokens.css`](../../packages/tokens/src/tokens.css) e [`theme.css`](../../packages/tokens/src/theme.css). Identidade: [`DESIGN.md`](../../DESIGN.md).

## Escada de superfícies (claro)

No tema claro, **não empilhar off-whites quase iguais**. A mesa é cinza legível; o painel sobe; o recuo fica entre os dois.

| Token | Papel | Utilitário |
| --- | --- | --- |
| `background` | Mesa de operação (canvas do shell) | `bg-background` |
| `card` | Modal, painel, Card | `bg-card` |
| `surface-inset` | Recuo **dentro** de card/modal (listas, linhas compostas) | `bg-surface-inset` |
| `muted` / `accent` | Hover, chips de chrome, estados — mais escuros que a mesa | `bg-muted` |
| `border` / `input` | Contornos (`gray-300` no claro, para ler sobre card claro) | `border-border` |

**Regra de aninhamento:** se o pai é `card`, o filho composto usa `surface-inset` (não `card` de novo). Ex.: linhas do `RHFFieldArray`.

No escuro a hierarquia já era contrastada (`card` acima da mesa); `surface-inset` continua entre `card` e `background`.

Demo: playground **Sistema → Design → Superfícies**; Storybook **Foundation/Tokens**.

## Primary opcional (`theme.css`)

Sem marca, os tokens já definem primary neutra (cinzas). Com marca, o host importa `@cristian-israel/ilumea_tokens/theme` (ou o `theme.css` do projeto) **depois** dos tokens.

O exemplo em `packages/tokens/src/theme.css` define:

- `--primary`, `--primary-hover`, `--primary-subtle`, `--primary-foreground`, `--ring`, `--brand*`
- No **claro**, também `--sidebar` e `--sidebar-border`: sidebar **sobe da mesa** (tinta sobre `card`), sem colar em `--background`
- No **escuro**, o fundo da sidebar permanece nos neutros dos tokens; só estados (`sidebar-primary` / `accent`) usam a marca

Nunca primary verde ou vermelha (confundem com status).

Ordem no `index.css` do app:

```css
@import "@cristian-israel/ilumea_tokens/tailwind";
/* opcional: */
@import "@cristian-israel/ilumea_tokens/theme"; /* ou theme do projeto */
```

Overrides só do claro: `:root:not(.dark) { … }` para não vencer `.dark` dos tokens.

## Playground — paleta natural

Em **Design**, o switch **Paleta natural (sem primary de marca)** aplica a classe `html.natural-palette` e persiste em `localStorage` (`ilumea:playground:natural-palette`). Restaura primary/brand/sidebar aos cinzas dos tokens — como um host sem `theme.css`.
