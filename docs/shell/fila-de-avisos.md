# Fila de avisos

`SystemBroadcastController` não renderiza página. O projeto entrega o que ainda está pendente; o controller abre um item por vez e, se for o caso, recarrega a aba. O aviso de comunicado usa o card descrito em [feedback/overlays.md](../feedback/overlays.md#notice). A lista e a vigência estão em [comunicados.md](./comunicados.md).

Não busca, não confirma no servidor e não escolhe quem entra na fila. Isso fica no `onAcknowledge` e no payload que o projeto passar.

Montar uma vez dentro da shell autenticada, junto de `UIProvider`.

```tsx
<SystemBroadcastController
  forceReloadAt={sync.forceReloadAt}
  pendingModals={sync.pendingModals}
  onAcknowledge={(item) => ack(item)}
/>
```

## Itens

```ts
type SystemBroadcastModalItem =
  | { kind: 'announcement'; id: string; announcement: SystemAnnouncementItem }
  | { kind: 'release-note'; id: string; note: SystemReleaseNoteItem }
```

A ordem do array é a ordem da fila. O primeiro ainda não confirmado nesta montagem abre. Comunicado vai para `showNotice` (**Entendi**). Nota vai para `openReleaseNoteModal` (**Entendi**). Os dois confirmam no botão. Na nota, dispensar o dialog também confirma.

Ao desmontar ou trocar de item, o controller fecha o notice ou o modal atual sem confirmar. `closeNotice` e `closeModal` não disparam a leitura.

`onAcknowledge` é do projeto: gravar a leitura e tirar o item do próximo payload. O controller também guarda o id na memória desta montagem, para não reabrir enquanto a lista antiga ainda está na tela.

## Reload

`APP_BOOTED_AT` é o instante em que o módulo carregou.

Se `forceReloadAt` for posterior a `APP_BOOTED_AT` e este instante ainda não estiver em `sessionStorage` (`ilumea:system-force-reload:<instante>`), o controller marca e chama `window.location.reload()`. Não reenvia o comando para outras abas.

A aba que disparou o reload chama `markSystemForceReloadHandled(instante)` antes de o mesmo valor voltar para ela. Assim o foco seguinte não recarrega de novo.
