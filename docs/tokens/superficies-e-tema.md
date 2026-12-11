# Superfícies e tema

Contrato visual de fundos e da cor principal opcional. Fonte dos valores: [`packages/tokens/src/tokens.css`](../../packages/tokens/src/tokens.css), [`theme.css`](../../packages/tokens/src/theme.css) e [`brand.template.css`](../../packages/tokens/src/brand.template.css). Identidade: [`DESIGN.md`](../../DESIGN.md).

## Escada de superfícies (claro)

No tema claro, **não empilhar off-whites quase iguais**. A mesa é cinza legível; o painel sobe; o recuo fica entre os dois.

| Token | Papel | Utilitário |
| --- | --- | --- |
| `background` | Mesa de operação (canvas do shell) | `bg-background` |
| `card` | Modal, painel e Card | `bg-card` |
| `control-surface` | Controles (`Button outline`, `Input`, `Select`, `Textarea`): usa `card` sobre a mesa e adapta automaticamente dentro de `data-surface="card"` (`surface-inset` no claro, `background` no escuro) | `bg-control-surface` |
| `surface-inset` | Recuo **dentro** de card/modal (listas, linhas compostas) e superfície suave da `DataTable` (`bg-surface-inset/60` no corpo, `bg-surface-inset/95` no header sticky) | `bg-surface-inset` |
| `muted` / `accent` | Hover, chips de chrome, estados — mais escuros que a mesa | `bg-muted` |
| `border` / `input` | Contornos (`gray-300` no claro, para ler sobre card claro) | `border-border` |

**Regra de aninhamento:** se o pai é `card`, o filho composto usa `surface-inset` (não `card` de novo). Ex.: linhas do `RHFFieldArray`.

No escuro a hierarquia já era contrastada (`card` acima da mesa); `surface-inset` continua entre `card` e `background`.

Demo: playground **Sistema → Design → Superfícies**; Storybook **Foundation/Tokens**.

## Override de marca (host)

A marca do **produto** fica no CSS do app — não se republica `ilumea_tokens` por cliente.

### O que pode editar

- `--primary`, `--primary-hover`, `--primary-subtle`, `--primary-foreground`, `--primary-ink`
- `--ring`, `--brand`, `--brand-foreground`
- Sidebar de marca: `--sidebar`, `--sidebar-border`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-ring` (quando precisar)

Extras opcionais (`--brand-deep`, mist, steel…): conveniência do produto; não fazem parte do contrato mínimo.

### O que não mexer no host

`--gray-*`, `--background`, `--card`, `--surface-inset`, `--muted*`, `--border`, status (`success` / `destructive` / …), tipografia, radius — sistema Ilumea.

Nunca primary verde ou vermelha (confundem com status).

Overrides só do claro: `:root:not(.dark) { … }` para não vencer `.dark` dos tokens.

### Três modos

| Modo | Quando | Como |
| --- | --- | --- |
| **Neutro** | Sem marca | Só `@import "…/tailwind"` — primary cinza |
| **theme** | Marca mínima rápida | `@import "…/theme"` depois do tailwind |
| **brand.css** (recomendado pra produto) | Marca documentada + liberdade | Comando abaixo → arquivo separado |

### Gerar `brand.css`

Na raiz do app Vite (com `@cristian-israel/ilumea_tokens` instalado):

```bash
pnpm exec ilumea-brand-css
# → src/styles/brand.css
# pnpm exec ilumea-brand-css ./outro/caminho.css
# pnpm exec ilumea-brand-css --force   # sobrescreve
```

No monorepo do DS (cwd = app alvo ou path explícito):

```bash
pnpm brand-css
pnpm brand-css -- ./apps/playground/src/styles/brand.css
```

Link no `index.css`:

```css
@import "tailwindcss";
@import "@cristian-israel/ilumea_tokens/tailwind";
@import "./styles/brand.css";
/* fonts, @source, @layer base… */
```

O arquivo gerado traz o header com essa instrução e a paleta de partida deep / mist / steel (exemplo do playground). Troque esses valores pela marca do seu projeto.

## Primary opcional (`theme.css`)

Import mínimo sem arquivo separado. Mesmas variáveis de sempre (`--primary*`, `--ring`, `--brand*`, no claro `--sidebar` / `--sidebar-border`), com a paleta de partida deep / mist / steel (igual ao playground / `brand.template`).

```css
@import "@cristian-israel/ilumea_tokens/tailwind";
@import "@cristian-israel/ilumea_tokens/theme";
```

Para esqueleto comentado e CSS separado, use `ilumea-brand-css` (acima).

## Playground — paleta natural

O playground embute uma paleta rica no próprio `index.css` (exemplo de produto; novos apps preferem `brand.css` gerado).

Em **Design**, o switch **Paleta natural (sem primary de marca)** aplica a classe `html.natural-palette` e persiste em `localStorage` (`ilumea:playground:natural-palette`). Restaura primary/brand/sidebar aos cinzas dos tokens — como um host sem marca.
