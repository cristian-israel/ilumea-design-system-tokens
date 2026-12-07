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
| **Pergunta natural** | “O que aconteceu?” | “O que eu preciso fazer / pegar?” |
| **Origem** | Sistema, job, domínio | Pessoa, pedido, aprovação, transferência, **entrega de arquivo** |
| **Tom** | Evento / status / alerta | Mensagem / trabalho pendente / download |
| **Ação típica** | Abrir o registro, ver resultado, descartar | Responder, aceitar, baixar, revisar, concluir |
| **Campos úteis** | `title`, `description`, `at`, `receivedAt`, `read` | `from`, `title`, `description`, `at`, `receivedAt`, `read` |

**Notificação:** falha de job, campanha admin, status operacional, menção em registro.  
**Caixa:** Marina pediu ajuste no orçamento, contrato para assinar, ticket transferido, **exportação/arquivo pronto para baixar**.

Teste rápido:

- Sistema / status → **notificação**
- Pessoa / pedido / aprovação → **caixa**
- Precisa de resposta, decisão ou **pegar um arquivo** → **caixa**
- Só informar → **notificação**

---

## Links (os dois canais)

O host pode anexar no item:

- `hrefInternal` — path absoluto da app (`/preferencias`)
- `hrefExternal` — URL `http(s)://…`
- **os dois** no mesmo item

O kit só chama `onSelect`. O host decide: marca lida → navega no interno se houver → senão abre o externo. Com os dois, a ação principal é a rota interna.

Arquivo/exportação **não** usa o sino para carregar o anexo: o item com entrega fica na **caixa**.

---

## Híbrido (recomendado quando os dois existem)

Use os dois canais quando o produto tem **evento de sistema** e **mensagem / arquivo / aprovação**.

Regras:

1. **Um evento → um lugar.** “Exportação falhou” (status) no sino; “exportação pronta com arquivo” na caixa — não duplicar nos dois badges.
2. **Caixa = trabalho / entrega.** Remetente, assunto, trecho, hora, lido/não lido, destino claro. A sheet filtra e ordena; passe `receivedAt` (ISO).
3. **Sino = rastro.** Lista curta no popover; some depois de vista.
4. **Toast ≠ histórico.** Toast é o instante. Sino e caixa são o histórico do topbar.
5. **Contadores separados.** Badge da caixa = não lidas da caixa. Badge do sino = não vistas do sino.
6. **Retenção** (host/job): apagar lidas antigas e não lidas muito velhas. O kit não limpa sozinho.

---

## Quando usar só um

| Situação | Canal |
| --- | --- |
| App operacional sem mensagem/arquivo para o usuário | Só **notificações** |
| Produto centrado em conversa / aprovação / entregas | Só **caixa** |
| CRM + operação com os dois tipos de sinal | **Híbrido** |

---

## O que não fazer

- Colocar falha de job na caixa como se fosse mensagem.
- Colocar **arquivo/exportação** no sino em vez da caixa.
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
        from: 'Sistema',
        title: 'Exportação pronta',
        description: 'Relatório de cobrança (CSV).',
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
        title: 'Job concluído',
        description: 'Sync de cobrança finalizou',
        at: 'há 5 min',
        receivedAt: '2026-03-04T12:50:00.000Z',
        onSelect: () => {},
      },
    ],
  }}
/>
```

Tipos: `ShellTopbarList`, `ShellNotification` / `ShellInboxItem` em `packages/app-kit/src/navigation/types.ts`.
