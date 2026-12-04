# Caixa de entrada vs notificações

Contrato do topbar no `@cristian-israel/ilumea_app_kit`. A shell **não** busca dado nem abre socket: recebe `inbox` e `notifications` por props.

UI atual:

| Canal | Gatilho | Superfície |
| --- | --- | --- |
| **Notificações** | Sino | Popover curto |
| **Caixa de entrada** | Ícone de inbox | Sheet com lista de mensagens |

Sem a prop, o botão some.

---

## Quando usar qual

| | **Notificações** | **Caixa de entrada** |
| --- | --- | --- |
| **Pergunta natural** | “O que aconteceu?” | “O que eu preciso fazer / responder?” |
| **Origem** | Sistema, job, domínio | Pessoa, pedido, aprovação, transferência |
| **Tom** | Evento / status / alerta | Mensagem / trabalho pendente |
| **Ação típica** | Abrir o registro, ver resultado, descartar | Responder, aceitar, revisar, concluir |
| **Campos úteis** | `title`, `description`, `at`, `receivedAt`, `read` | `from`, `title`, `description`, `at`, `receivedAt`, `read` |

**Notificação:** exportação pronta, nova OS na fila, falha de job, menção em registro.  
**Caixa:** Marina pediu ajuste no orçamento, contrato para assinar, ticket transferido com comentário.

Teste rápido:

- Sistema → **notificação**
- Pessoa / pedido / aprovação → **caixa**
- Precisa de resposta ou decisão → **caixa**
- Só informar → **notificação**

---

## Híbrido (recomendado quando os dois existem)

Use os dois canais quando o produto tem **evento de sistema** e **mensagem humana / fila de aprovação**.

Regras:

1. **Um evento → um lugar.** “Exportação falhou” não entra na caixa *e* no sino.
2. **Caixa = trabalho.** Remetente, assunto, trecho, hora, lido/não lido, destino claro. A sheet filtra (todas / não lidas / lidas) e ordena (não lidas primeiro / recentes / antigas); passe `receivedAt` (ISO) para a ordenação por data funcionar.
3. **Sino = rastro.** Lista curta no popover com o mesmo filtro/ordenação da caixa; some depois de vista. Pode abrir a mesma entidade, mas não vira thread.
4. **Toast ≠ histórico.** Toast é o instante. Sino e caixa são o histórico do topbar.
5. **Contadores separados.** Badge da caixa = não lidas da caixa. Badge do sino = não vistas do sino. Não some.

---

## Quando usar só um

| Situação | Canal |
| --- | --- |
| App operacional sem mensagem humana (filas, jobs, alertas) | Só **notificações** |
| Produto centrado em conversa / aprovação (inbox-first) | Só **caixa** |
| CRM + operação com os dois tipos de sinal | **Híbrido** |

No piloto: se quase tudo for “lista atualizou / OS nova / job terminou”, começa só com notificações. Introduz a caixa no dia em que existir mensagem humana ou fila de aprovação. Híbrido é o destino, não o dia 1 obrigatório.

---

## O que não fazer

- Colocar falha de exportação / job na caixa como se fosse mensagem.
- Duplicar o mesmo evento nos dois badges.
- Usar toast de sucesso de mutação no lugar do sino (mutação de negócio → `useActionDialog`; ver [`docs/feedback/overlays.md`](../feedback/overlays.md)).
- Fazer a shell buscar inbox ou notificações. O projeto alimenta as props.

---

## Props (shell)

```tsx
<AppShell
  inbox={{
    count: 2,
    items: [
      {
        id: 'm1',
        from: 'Marina Costa',
        title: 'Orçamento revisado',
        description: 'Cliente pediu ajuste no item 3.',
        at: '09:41',
        receivedAt: '2026-03-04T12:41:00.000Z',
        onSelect: () => {},
      },
    ],
  }}
  notifications={{
    count: 1,
    items: [
      {
        id: 'n1',
        title: 'Exportação pronta',
        description: 'Relatório de cobrança',
        at: 'há 5 min',
        receivedAt: '2026-03-04T12:50:00.000Z',
        onSelect: () => {},
      },
    ],
  }}
/>
```

Tipos: `ShellTopbarList`, `ShellNotification` / `ShellInboxItem` em `packages/app-kit/src/navigation/types.ts`.
