# Comunicados

`SystemAnnouncementsPanel` lista avisos. O formulário de criação pode ir por rota (padrão CRUD) ou pelo manager. O aviso para quem está usando o sistema é um notice, não um dialog. O kit não busca, não grava e não escolhe o canal de entrega.

A fila que abre o aviso sozinho está em [fila-de-avisos.md](./fila-de-avisos.md). O card está em [feedback/overlays.md](../feedback/overlays.md#notice). A posição no menu está em [ordem-do-menu.md](./ordem-do-menu.md). Create/edit em rota: [interfaces/rotas-overlays.md](../interfaces/rotas-overlays.md).

Playground: **Comunicados**.

## Painel

A tabela mostra o que o projeto passou em `items`. Recarregar, criar, encerrar e excluir só aparecem se o callback / href existir. `permissions.create`, `permissions.close` e `permissions.delete` escondem a ação de quem não pode.

| Ação | Efeito no kit |
| --- | --- |
| Ver prévia | `showNotice`, botão **Fechar**, sem confirmar leitura |
| Encerrar vigência | `onClose(item)`. Some no menu da linha e no botão direito quando o item não está vigente |
| Excluir | `onDelete(item)` |
| Novo aviso | Com `createHref`: navega (host monta `RouteOverlayGate` + `SystemAnnouncementForm`). Sem href e com `onCreate`: `openSystemAnnouncementFormModal` |

`fillHeight` (padrão `true`) estica a página. Use `false` quando já existe conteúdo abaixo da tabela.

`isAnnouncementVigente` é verdadeiro só para entrega `persistent`, `isActive` e `expiresAt` vazio ou ainda no futuro. Instantâneo não tem vigência. Expirado pelo relógio também não, mesmo com `isActive` ainda `true` no dado do projeto. O painel reescreve `isActive` das linhas com essa função, e a coluna **Vigente** segue esse valor. O `onClose` do projeto deve ignorar item que não passe na função.

## Título e mensagem

`SYSTEM_ANNOUNCEMENT_TITLE_LIMIT` e `SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT`.

| Campo | Mínimo | Máximo |
| --- | --- | --- |
| Título | 3 | 80 |
| Mensagem | 10 | 500 |

A contagem é depois do `trim`. O campo bloqueia o máximo na digitação. O schema recusa o mínimo. O projeto repete o mesmo intervalo na API: o kit não vê um envio que não passe pelo formulário.

O card do aviso ocupa a faixa disponível, entre `18rem` e `32rem`. Título curto não encolhe o card.

## Entrega

| `deliveryMode` | No formulário |
| --- | --- |
| `instant` | Aviso agora. Sem prazo |
| `persistent` | Vigência. `durationMinutes` vazio não expira; com número, o projeto calcula `expiresAt` |

`supportsInstantOnly` (padrão `true`) oferece os dois modos. `false` deixa só a vigência. O painel não esconde um instantâneo que já veio em `items`.

`targetOptions` é a lista de destinos do projeto (`value` + `label`). Vazio no aviso significa “sem filtro de destino”. O kit guarda as strings e mostra o `label`. Quem emite para um destino ou para outro é o projeto.

`audience: true` mostra três listas de ids numéricos: cargos, setores e usuários. As três vazias significam “sem restrição neste payload”. O kit não filtra a lista, não conhece administrador e não sabe o que o id representa. O projeto tira da lista, e da fila, o que o leitor não deve ver. Com `audience`, a tabela ganha a coluna **Público**.

`CreateSystemAnnouncementInput` sai do formulário com título e mensagem já sem espaço nas pontas. `durationMinutes` só vai no modo `persistent`; vazio vira `null`.

## Abrir o aviso

`openSystemAnnouncementModal(item)` chama `showNotice`:

| | Prévia | Fila, com `onAcknowledge` |
| --- | --- | --- |
| Botão | Fechar | Entendi |
| Variante | `outline` | `default` |
| `onClose` do notice | não confirma | confirma uma vez |

`defer` padrão `true` espera o próximo tick, para o menu da linha não roubar o foco. A fila passa `defer: false` porque já abre no tick seguinte.

Severidade vira ícone, badge e rótulo: Informativo, Aviso, Urgente. Não há dialog.
