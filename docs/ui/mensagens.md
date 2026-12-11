# Mensagens e Chat (`@cristian-israel/ilumea_ui`)

Família de primitivos de composição para interfaces de conversa, construída 100% sobre tokens semânticos do Ilumea (`primary`, `muted`, `surface-inset`, `card`, `border`, `text-body`, `text-caption`) e funcionando em light e dark.

## Componentes

### 1. Bolhas (`bubble.tsx`)

- `BubbleGroup`: agrupa bolhas relacionadas em coluna (`gap-2`).
- `Bubble`: casca da bolha com `align?: 'start' | 'end'`, `tail?: boolean` (exibe a cauda direcional superior externa no estilo mensageria na primeira bolha de cada bloco de tempo) e `variant?: 'default' | 'soft' | 'secondary' | 'muted' | 'inset' | 'outline' | 'ghost' | 'destructive'`.
  - Uso típico: `align="end"` + `variant="soft"` para mensagens próprias (contraste suave em light e dark); `align="start"` + `variant="muted"` para mensagens de terceiros.
- `BubbleContent`: conteúdo interno (`rounded-xl`, `px-3 py-2`, `text-body`, `leading-relaxed`). Aceita `asChild` (via `radix-ui` `Slot.Root`).
- `BubbleTimestamp`: horário interno alinhado à direita na base da bolha (`text-caption tabular-nums opacity-70`). Com `inline`, posiciona o horário colado à direita na linha final do texto.
- `BubbleReactions`: pílula opcional ancorada na borda da bolha (`side?: 'top' | 'bottom'`, `align?: 'start' | 'end'`).

### 2. Mensagens (`message.tsx`)

- `MessageGroup`: agrupa mensagens consecutivas do mesmo autor (`gap-1.5`).
- `Message`: linha de mensagem (`align?: 'start' | 'end'`), invertendo a ordem automaticamente quando `align="end"`.
- `MessageAvatar`: slot fixo (`size-6`) alinhado à base do grupo (`self-end`), compensando `MessageFooter` quando presente. Normalmente renderiza `<Avatar size="sm">` apenas na última mensagem do grupo.
- `MessageContent`: coluna de cabeçalho, bolha e rodapé.
- `MessageHeader`: metadado superior (`text-caption text-muted-foreground`), exibido na primeira mensagem de grupos de outros participantes.
- `MessageFooter`: metadado inferior opcional externo à bolha (para metadados fora da bolha quando não usar `BubbleTimestamp`).
- `MessageSystem`: linha centralizada com divisores sutis (`bg-border/60`) para eventos de sistema no feed (ex.: entrada/saída de participante).
- `MessageDateSeparator`: separador de dias com linhas divisórias e pílula central (`bg-muted/60`, `border-border/70`). Aceita `date?: Date | string` (formata automaticamente em `Hoje`, `Ontem` ou `dd de mmm. de yyyy`) ou `children`.
- Helpers de data/agrupamento exportados: `isSameMessageDay(a, b)`, `isSameMessageMinute(a, b)`, `shouldStartBubbleCluster(prev, curr, maxGapMinutes = 1)`, `formatMessageDayLabel(date)` e `formatMessageTime(date)`. Use `shouldStartBubbleCluster` para definir `tail` na `Bubble` (primeira mensagem de cada minuto/bloco recebe cauda; consecutivas no mesmo minuto não).

### 3. Scroller de mensagens (`message-scroller.tsx`)

- `MessageScrollerProvider`: contexto com `autoScroll?: boolean` (padrão `true`). Observa `ResizeObserver` e `MutationObserver` no conteúdo e mantém o scroll colado ao fim apenas quando o usuário já está próximo do fundo (threshold de `48px`).
- `MessageScroller`: casca relativa (`relative flex size-full min-h-0 flex-col overflow-hidden`).
- `MessageScrollerViewport`: área rolável (`overflow-y-auto overscroll-contain`).
- `MessageScrollerContent`: lista interna (`flex h-max min-h-full flex-col gap-4`).
- `MessageScrollerItem`: wrapper por item (`messageId`, `scrollAnchor`).
- `MessageScrollerButton`: botão flutuante (`direction?: 'end' | 'start'`) exibido automaticamente quando há rolagem disponível fora da borda alvo, com transição suave respeitando `prefers-reduced-motion`.
- `useMessageScroller()`: hook para ler `{ isAtBottom, isAtTop, isScrollable, scrollToEnd, scrollToStart }`.

## Exemplo de composição

```tsx
<MessageScrollerProvider autoScroll>
  <MessageScroller className="h-full">
    <MessageScrollerViewport>
      <MessageScrollerContent>
        <MessageScrollerItem messageId="sys-1">
          <MessageSystem>Cristian Israel entrou na sala</MessageSystem>
        </MessageScrollerItem>

        <MessageGroup>
          <MessageScrollerItem messageId="m-1">
            <Message align="start">
              <MessageAvatar>
                <Avatar size="sm">
                  <AvatarFallback>CI</AvatarFallback>
                </Avatar>
              </MessageAvatar>
              <MessageContent>
                <MessageHeader>Cristian Israel</MessageHeader>
                <Bubble align="start" variant="muted">
                  <BubbleContent>Olá! Compartilhei a tela 1.</BubbleContent>
                </Bubble>
                <MessageFooter>12:30</MessageFooter>
              </MessageContent>
            </Message>
          </MessageScrollerItem>
        </MessageGroup>
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</MessageScrollerProvider>
```
