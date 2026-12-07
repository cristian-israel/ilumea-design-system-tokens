# Notificações

`SystemNotificationsPanel` lista os avisos enviados ao sino. O formulário de criação pode ir por rota (padrão CRUD) ou pelo manager. O kit não busca, não grava e não escolhe quem recebe.

A posição no menu está em [ordem-do-menu.md](./ordem-do-menu.md): `notificacoes` fica entre `comunicados` e `atualizacao`.

## Painel

A tabela mostra o que o projeto passou em `items`. Recarregar, criar e excluir só aparecem se o callback / href existir. `permissions.create` e `permissions.delete` escondem a ação de quem não pode.

| Ação | Efeito no kit |
| --- | --- |
| Excluir | `onDelete(item)` |
| Nova notificação | Com `createHref`: navega (host monta `RouteOverlayGate` + `SystemNotificationForm`). Sem href e com `onCreate`: `openSystemNotificationFormModal` |

`fillHeight` (padrão `true`) estica a página.

## Título e mensagem

`SYSTEM_NOTIFICATION_TITLE_LIMIT` e `SYSTEM_NOTIFICATION_MESSAGE_LIMIT`. Os limites são os mesmos dos comunicados: título 3–80, mensagem 10–500, contados depois do `trim`.

## Público

`audience: true` mostra três listas de ids numéricos: cargos, setores e usuários. As três vazias significam “todo mundo”. Com algum id, só quem coincide entra no envio. O kit não filtra a lista e não sabe o que o id representa. O projeto resolve os destinatários e grava o sino. Com `audience`, a tabela ganha a coluna **Público** (`Todos` quando as três listas estão vazias).

`CreateSystemNotificationInput` sai do formulário com título e mensagem já sem espaço nas pontas.

## Links (opcionais)

O formulário aceita `hrefInternal` (path absoluto, ex. `/preferencias`) e/ou `hrefExternal` (URL `http(s)`). Podem os dois. O kit não navega: o host usa esses campos no `onSelect` do sino.

Fronteira com a caixa (arquivos/exportações, retenção): [inbox-vs-notificacoes.md](./inbox-vs-notificacoes.md).
