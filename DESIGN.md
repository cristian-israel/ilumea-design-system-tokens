# Design

<!-- impeccable:design-schema 1 -->

## World

Minimalista, limpo e elegante (referência: Claude web). Base monocromática em cinzas frios (hue ~260), light e dark, muito respiro, bordas finas, sombra quase imperceptível. Cor só para status e, opcionalmente, primary do projeto consumidor.

## Typography

- Corpo e UI: Public Sans (`--font-sans`)
- Escala: `text-caption` · `text-label` · `text-body` · `text-title` · `text-display`
- Títulos de card/página: `font-heading` + `text-title`

## Color

Semânticos: `background`, `foreground`, `card`, `surface-inset`, `muted`, `border`, `primary`, `destructive`, `success`, `warning`, `info` (+ variantes `-subtle` / `-foreground`). No claro, mesa (`background`) é cinza legível e `card` sobe; `surface-inset` fica entre os dois — não empilhar off-whites quase iguais. Controles usam `ring` no foco. Status nunca se misturam com primary de marca. Hover de controle no claro: `muted`/`accent` um degrau abaixo do fundo. Nav: rota/subrota ativa = `sidebar-primary`; rota pai com filho ativo = `sidebar-accent`. Unread de inbox usa `brand` no indicador (primary pastel não serve de bolinha). Primary de marca é opcional (`theme.css` / host); sem ela, primary = cinza neutro dos tokens.

## Spacing and controls

- Controles: `--control-xs|sm|md|lg` → utilitários `h-control-*` / `size-control-*`
- Ícones: `--icon-xs|sm|md|lg`
- Raio: `--radius` e derivados sm–4xl
- Sombras: `--shadow-sm|md|lg`

## Components (base)

Button (`sm`/`md`/`lg`/`icon*`, default `md`), Input + Label + FieldError, Card, Badge (status), Toast (Sonner tematizado). Overlays e form avançado seguem os mesmos tokens.

Onda 1 entregue (Avatar, Progress, Separator, Kbd, Timeline, Item, Chart/Recharts, Stepper, faceted DataTable): [`docs/ds-gaps-roadmap.md`](./docs/ds-gaps-roadmap.md).

## App shell

Shell **na frente**: sidebar flutuante (`rounded-xl` + borda + sombra). Mesa flat — header e conteúdo sem encapsulamento. Não é preferência do usuário — identidade fixa do produto. Com marca (`theme.css`), no claro `--sidebar` deve subir da mesa (tinta sobre `card`), não repetir `--background`.
