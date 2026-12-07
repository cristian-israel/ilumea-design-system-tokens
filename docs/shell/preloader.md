# Preloader global (`@cristian-israel/ilumea_app_kit`)

Overlay de inicialização controlado pela aplicação, sem acoplamento a router ou regra de negócio.

Exports: `PreloaderProvider`, `usePreloader`, `useOptionalPreloader`, `PRELOADER_BOOT_ID` (`packages/app-kit/src/preloader/`).

## Boot sem tela branca (`index.html`)

- Adicione um bloco estático `#ilumea-boot-preloader` + script inline no `<head>` lendo `localStorage['ilumea:preferences:v1']` (fallback `prefers-color-scheme: dark`) para aplicar `.dark` antes do primeiro paint.
- Ao montar, `PreloaderProvider` assume o overlay e remove `#ilumea-boot-preloader` via `useLayoutEffect`, sem salto visual.
- `enabled={false}` esconde só o overlay React. O bloco estático do HTML continua até o React montar. Se a preferência já começa desligada, o host esconde `#ilumea-boot-preloader` no próprio `index.html`, antes do primeiro paint. No playground isso é `html[data-hide-boot-preloader]` quando `localStorage['ilumea:playground:show-preloader']` é `'0'`. O interruptor fica em Design.

## Desligado (`enabled={false}`)

- O estado inicial fica `idle`. O overlay não monta.
- `hold`, `restart` e `fail` não fazem nada.
- `finish({ redirectTo })` navega na hora, sem espera de pintura nem `minDurationMs`.
- Ligar de novo no mesmo provider volta a permitir o overlay. `initialActive` só vale no primeiro render: se `enabled` começar `false`, o boot não fica preso mesmo com `initialActive`.

## API (`usePreloader`)

| Método / prop | Papel |
|---|---|
| `enabled` | Exibe o overlay (default `true`). Com `false`, o splash não aparece e `finish({ redirectTo })` navega na hora |
| `hold(key, message?)` | Registra pendência nomeada e ativa/mantém o preloader com mensagem opcional |
| `release(key)` | Libera pendência; se `finish()` já foi chamado e zerar pendências, inicia a saída |
| `setMessage(msg, key?)` | Atualiza a mensagem da etapa ou global |
| `finish({ redirectTo?, replace?, force? })` | Autoriza a saída; com `redirectTo`, chama `onNavigate` e só revela após `currentPath` coincidir com o destino + 2 frames de pintura |
| `restart(message?)` | Reativa o preloader após o boot (ex.: logo após submit de login) |
| `fail(message?, onRetry?)` | Entra em estado de erro recuperável com botão **Tentar novamente** |

## Robustez e acessibilidade

- `minDurationMs` (padrão `320ms`) evita piscar em cargas muito rápidas.
- `timeoutMs` (padrão `12000ms`, `0` desativa) dispara estado de erro com `role="alert"` e ação `onRetry`.
- Usa `role="status"`, `aria-live="polite"`, `aria-busy` e fallback sem movimento em `prefers-reduced-motion: reduce`.
