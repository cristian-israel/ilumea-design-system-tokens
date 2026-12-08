# Atualização

O kit mostra a build desta sessão, as notas de versão e, quando o projeto passar, sessões e reload. Não chama API, não abre socket e não decide quem pode ver uma nota.

Peças: `AppUpdateProvider`, `SystemUpdatePanel`, `openReleaseNoteModal`, `openReleaseNoteFormModal`. A fila que abre a nota sozinha está em [fila-de-avisos.md](./fila-de-avisos.md).

Playground: **Atualização**.

## Build desta sessão

`AppUpdateProvider` lê `window.__ILUMEA_BUILD_INFO__` e, em produção, confere `versionUrl` (padrão `/version.json`) ao focar a aba, ao trocar de rota e num intervalo longo com a aba visível. `hasUpdate` muda o título da aba. O rótulo discreto no `AppShell` e na barra mobile segue `showVersionInShell` (padrão `true`).

Preferências não lista notas nem “ver novidades”. A versão fica no shell.

`reloadApp({ broadcast: true })` recarrega esta aba e avisa as outras abas do mesmo navegador. Quem dispara um reload vindo de fora chama `markSystemForceReloadHandled` antes, para esta aba não recarregar de novo ao receber o mesmo instante. Ver [fila-de-avisos.md](./fila-de-avisos.md).

## Painel

`SystemUpdatePanel` lê `useOptionalAppUpdate()` para o card da build. O resto chega por props. A página é uma coluna central `max-w-3xl`, a mesma medida de Preferências: título e um card por assunto, empilhados. Não ocupa a largura de uma lista.

| Prop | Papel |
| --- | --- |
| `audience` | `operator` (padrão) ou `user` |
| `chrome` | `false` esconde título, build, sessões e reload. A seção de notas continua |
| `sessions` | Card de sessões. Só no `operator`, e só se o projeto passar |
| `forceReload` | Card de reload. Mesma regra |
| `releaseNotes` | Lista e, no `operator`, criar, recarregar e excluir |

| `audience` | O que aparece |
| --- | --- |
| `user` | Build e notas, só leitura. Sem sessões, reload, criar ou excluir |
| `operator` | O de cima, mais `sessions` e `forceReload` quando existirem, e a gestão das notas quando houver `onCreate` / `onDelete` |

`managePermission` esconde criar e excluir de quem não tem a permissão. Recarregar continua visível.

A primeira nota da lista é a última atualização. O botão **Ver novidades da versão** fica na extrema direita, na linha da data. Nas anteriores, **Ver** e **Excluir** ficam na extrema direita da linha. A última não tem excluir.

## Notas

O painel não busca a lista. O projeto passa `items` e, se quiser gestão:

| Callback | Quando |
| --- | --- |
| `onRefresh` | Botão Recarregar |
| `onCreate` | Submit do formulário. O painel fecha o modal se a promise resolver |
| `onDelete` | Excluir numa nota anterior |

```ts
type SystemReleaseNoteItem = {
  id: string
  version: string
  title: string
  summary?: string | null
  highlights: string[]
  publishedAt: string
  authorName?: string | null
  notifyUsersModal?: boolean
  cargoIds?: number[]
  setorIds?: number[]
  userIds?: number[]
}
```

`openReleaseNoteModal(note)` abre um dialog (`openModal`), não um notice. Com `onAcknowledge`, o botão é **Entendi** e o fechar do dialog também confirma. Sem isso, o botão é **Fechar**. O botão fica na linha da versão, na extrema direita.

`openReleaseNoteFormModal` pede versão, título, resumo, ao menos um tópico e o switch “exibir modal de novidades”. `notifyUsersModal` só vai no payload. Quem coloca a nota na fila é o projeto.

### Quem pode ver

`releaseNotes.audience: true` + `audienceOptions` (MultiSelect). O valor é id; a UI mostra nome. Sem options, o bloco de público não aparece. Listas vazias = “sem restrição neste payload”. O kit não filtra a lista nem conhece administrador. O projeto tira da lista, e da fila, o que o leitor não deve ver — inclusive a regra de que um papel privilegiado vê tudo.

## Sessões e reload

`sessions.onConsult` roda no botão do card. `forceReload.onTrigger` recebe `{ includeCurrentTab, reason }`. `onQuickAnnouncement`, se existir, abre o atalho de aviso que o projeto definir. O kit não envia o comando.

## Menu

No grupo `sistema`, `atualizacao` fica depois de `notificacoes` e antes de `preferencias`. Contrato: [ordem-do-menu.md](./ordem-do-menu.md).
