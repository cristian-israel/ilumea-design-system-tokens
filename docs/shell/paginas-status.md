# Páginas de status (`@cristian-israel/ilumea_app_kit`)

Base reutilizável para páginas de erro/status com visual "soft tech" em vidro fosco, 100% via tokens do DS (claro e escuro).

Exports: `StatusPage`, `NotFoundPage` (404), `ForbiddenPage` (403) (`packages/app-kit/src/status/`).

## Layouts

| `layout` | Uso | Comportamento |
|---|---|---|
| `embedded` (padrão) | Usuário logado dentro do `AppShell` | Ocupa 100% da área de conteúdo (`PageContainer` com `flex min-h-full flex-col`), centralizado, sem rolagem extra e sem cobrir header/sidebar |
| `fullscreen` | Fora do shell (ex.: rotas públicas) | Tela cheia (`min-h-dvh bg-background`) |

## Componentes

- **`StatusPage`:** base genérica (`code`, `title`, `description`, `path`, `illustration`, `primaryAction`, `secondaryAction`, `layout`, `waitForPreloader`). Pronta para derivar `500` e outros status sem duplicação.
- **`NotFoundPage` (404):** ações **Ir para o início** (`onGoHome`) e **Voltar** (`onGoBack`, cai em `onGoHome` sem histórico). Inclui `autoRedirectSeconds` (padrão `10`, `0` desativa) que só é interrompido ao clicar nas ações ou sair da página.
- **`ForbiddenPage` (403):** mesmas ações de navegação, sem redirecionamento automático para o usuário ler o motivo/caminho negado.

## Detalhes

- Caminhos longos na pílula `font-mono` truncam com reticências (`title={path}`) sem estourar o painel em telas estreitas.
- Com `waitForPreloader = true` (padrão), não renderiza enquanto `PreloaderProvider` estiver em `active`/`error`, revelando junto com a saída do preloader.
- Animação orbital respeita `prefers-reduced-motion: reduce`.
