# Ordem do menu

O shell reordena dois grupos depois de filtrar permissão. A ordem declarada no `nav` do projeto vale para o restante. Item da cauda que não existir é pulado.

Código: `filterNavGroups`, `orderSystemNavItems`, `orderMetricsNavItems`, `SYSTEM_NAV_TAIL`, `METRICS_NAV_TAIL` em `packages/app-kit/src/navigation/filter-nav.ts`.

O `id` do grupo e o `id` do item precisam ser estes. `href` e rótulo ficam com o projeto.

## Grupo `sistema`

Cauda, de cima para baixo:

1. `comunicados`
2. `notificacoes`
3. `atualizacao`
4. `preferencias`

Qualquer outro item do grupo fica antes, na ordem em que o projeto declarou.

## Grupo `metricas`

`logs` é o último item. Saúde e o restante ficam antes, na ordem declarada. O shell não reserva um `id` para saúde: ela é um item comum desse grupo.

## Fora desses grupos

`filterNavGroups` mantém a ordem declarada.
