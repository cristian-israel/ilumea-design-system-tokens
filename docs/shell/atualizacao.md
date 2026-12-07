# Atualização

Painel do app-kit: `SystemUpdatePanel`. O projeto passa as notas e, na operação, os adapters de sessão e reload. O kit não chama API.

## Quem vê o quê

| `audience` | O que aparece |
| --- | --- |
| `user` | Build desta sessão e notas de versão, só leitura. Sem sessões conectadas, sem reload forçado e sem criar ou excluir nota. |
| `operator` (padrão) | O de cima, mais os blocos que o projeto passar em `sessions` e `forceReload`, e a gestão das notas quando houver `onCreate` / `onDelete`. |

A tela de usuário é a mesma do operador, com a parte de operação fora. Use `audience="user"` no host autenticado. A operação fica no mesmo painel com `audience="operator"` e permissão do projeto.

## Menu

No grupo `id: "sistema"`, o shell deixa esta cauda por último, nesta ordem:

1. `comunicados`
2. `atualizacao`
3. `preferencias`

Outros itens do grupo permanecem antes, na ordem declarada. Item ausente é pulado.

Saúde fica no grupo `id: "metricas"`, antes de `logs`. Logs é o último item desse grupo.
