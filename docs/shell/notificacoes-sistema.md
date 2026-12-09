# Notificações do sistema (fora do site)

Helper e hook do `@cristian-israel/ilumea_app_kit` para emitir notificação nativa do sistema operacional (Web Notifications API) quando a página não está em foco.

Fronteira: o kit **não abre socket** e **não decide** o que notificar. O host escuta os próprios eventos (mensagens de chat, inbox, notificações) e chama `notify`.

## API

| Export | Tipo | Uso |
| --- | --- | --- |
| `useNativeNotifications()` | hook | `{ supported, permission, enabled, setEnabled, request, notify }` |
| `notifyNative(options)` | função | Dispara direto, fora de React |
| `requestNativeNotificationPermission()` | função | Pede permissão (precisa de clique) |
| `getNativeNotificationPermission()` | função | `'granted' \| 'denied' \| 'default' \| 'unsupported'` |
| `isNativeNotificationSupported()` | função | Suporte da Notification API |
| `isPageOutOfFocus()` | função | `document.hidden \|\| !document.hasFocus()` |
| `NativeNotificationsCard` | componente | Card de ativação (ver Preferências) |

`NotifyNativeOptions`: `title`, `body?`, `tag?`, `systemNotify?` (default `true`), `onClick?`.

## Regras de disparo

A notificação só é criada quando **todas** as condições valem:

1. `systemNotify !== false`
2. Navegador suporta a Notification API
3. `Notification.permission === 'granted'`
4. Página fora de foco (aba oculta ou sem foco)

Retorna `true` quando a notificação foi criada. Se o constructor lançar (ex.: Android exige service worker), retorna `false` sem propagar erro.

`systemNotify: false` vale só para o caso informado. Não muda a permissão do navegador.

`tag` substitui a notificação anterior de mesmo tag no sistema (ex.: uma por sala de chat).

Clique: foca a janela, executa `onClick` e fecha a notificação.

## Permissão

- Pedir permissão só a partir de clique do usuário. Não chamar no carregamento da tela.
- `NativeNotificationsCard` mostra o estado e o botão `Ativar` quando `permission === 'default'`.
- Quando `permission === 'granted'`, o card exibe um `Switch` ("Receber notificações fora do site") salvo em `usePreferencesStore` (`systemNotifications`, default `true`), permitindo pausar/reativar sem mexer nas configurações do navegador.
- Quando `denied`, o navegador não reabre o pedido: o card orienta a liberar nas configurações do site.
- O card não aparece quando o navegador não suporta a API (`supported === false`).
- A permissão é lida de novo ao ganhar foco ou ao voltar para a aba, e após `request`.

## Uso no host

```tsx
const { notify } = useNativeNotifications()

socket.on('app:notification', (payload) => {
  notify({
    title: payload.title,
    body: payload.description,
    tag: `notificacao-${payload.id}`,
    systemNotify: payload.systemNotify ?? true,
    onClick: () => openNotification(payload),
  })
})
```

Chat de sala: chamar `notify` só para mensagens de outros participantes, com `tag` por sala.

## Preferências

Seção opt-in do `PreferencesPanel`:

```tsx
<PreferencesPanel sections={{ systemNotifications: true }} />
```

Detalhes de seções: [preferencias.md](./preferencias.md).

## Fora deste contrato

- Listeners de socket e flags vindas do backend: projeto consumidor.
- Caixa de entrada e sino do topbar: [inbox-vs-notificacoes.md](./inbox-vs-notificacoes.md).
- Service worker / Web Push (notificação com o site fechado): não coberto. Este helper depende de a página estar aberta.
