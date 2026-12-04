# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Engenheiros e times de produto da consultoria Ilumea que constroem (ou reconstroem) fronts Vite + React com Tailwind. Consumidores secundários: agentes no Cursor que devem seguir a identidade e os pacotes `@ilumea/*`.

## Product Purpose

Laboratório e pacotes do design system da consultoria: padronizar visual e peças de interface (tokens, `ui`, `app-kit`) para reutilizar nos projetos pesados e leves, sem embutir regra de negócio, requisição ou socket.

## Positioning

Um único DS monocromático (light/dark), shadcn como base, duas camadas (`tokens`+`ui` para todos; `app-kit` para shells/tabelas/atalhos), testado em Storybook + playground antes de publicar.

## Capabilities

- Tokens CSS + preset Tailwind v4 (escada `background` / `card` / `surface-inset`; theme opcional)
- Componentes base `@cristian-israel/ilumea_ui` (Button, Input, Card, Badge, ArrayInput, Toast, overlays…)
- App-kit: AppShell, DataTable, form draft + `RHFFieldArray`, rotas/overlays, atalhos/paleta
- Storybook (peças isoladas) e playground (integração com mocks; Design = superfícies + paleta natural)

## Constraints

- Só tokens; sem valor solto de cor/espaço/fonte/raio/sombra
- Sem elementos nativos onde existe componente da lib
- Mocks nunca em `packages/*`
- Primary nunca verde nem vermelho
- `prefers-reduced-motion` em animações
- Publicação: só `packages/*`; registry privado da org ainda em aberto

## Terminology

- Ilumea — marca dos pacotes (`@cristian-israel/ilumea_tokens`, `@cristian-israel/ilumea_ui`, `@cristian-israel/ilumea_app_kit`)
- Playground — app Vite de laboratório
- app-kit — camada pesada (shell, DataTable, atalhos)

## Accessibility

WCAG AA como alvo (contraste, foco visível, labels em formulários). Mobile first.

## Open decisions

- Projeto piloto entre os 4 pesados
- Organização no registry privado
- Glass em overlays: manter discreto ou abandonar
