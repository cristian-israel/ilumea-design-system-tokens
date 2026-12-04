# Design System da Consultoria: Plano Completo (v4)

> Documento de referência. Resume o que foi decidido: objetivo, arquitetura em duas camadas, laboratório de testes (Storybook + playground), identidade visual monocromática, tokens, contratos do app-kit (navegação, permissões, atalhos), shell com sidebar de duas formas, DataTable, regras de publicação, ferramentas e o passo a passo com projeto piloto.
> **Atenção:** valores de cor, escala e fonte são **ponto de partida**. Ajustar vendo na tela.
> **O que mudou na v4:**
> - O repositório do design system é um **laboratório**: tem `apps/storybook` e `apps/playground` (app de teste com dados falsos) que **nunca vão pro pacote**.
> - Regras de **publicação**: só `packages/*` são publicados; mocks e testes ficam de fora.
> - **shadcn** é a base obrigatória e **elementos nativos do navegador são proibidos** (select, dialog, alert, confirm...).
> - **Sidebar com duas formas** (só rotas, ou grupo > rota > subrota) a partir do mesmo componente, com header (logo, nome e menu opcional), footer padronizado e **botão de notificações** na topbar.
> - Seção nova de **como testar como pacote antes de publicar** (workspace, link, Verdaccio).
> - Ordem de uso do **Impeccable** detalhada por etapa.

---

## 1. Objetivo

Refazer o front-end dos projetos existentes **do zero**, com um design system próprio que:

- Padronize **espaçamentos, gaps, larguras, fontes, raios, sombras e tamanhos de componentes**.
- Impeça "uma tela de um jeito, outra de outro".
- Seja **reutilizado em todos os projetos**, criando a identidade da consultoria.
- Entregue peças prontas pesadas (shell, **tabela completa**, atalhos) pra não redefinir em cada projeto.
- Padronize a **estrutura** (onde fica cada coisa, rotas, permissões, atalhos), deixando a **regra de negócio** em cada projeto.
- Permita personalização mínima por projeto (opcionalmente uma cor principal), sem quebrar o padrão.
- Seja testável isoladamente, com dados falsos, **antes** de ser consumido como pacote.

**Referência de sensação visual:** o próprio Claude (web). Limpo, calmo, elegante, minimalista, muito respiro, pouca cor, tipografia tranquila.

---

## 2. Contexto atual

| Item | Situação |
|---|---|
| Perfil | Dev full stack, dono de consultoria, projetos já prontos |
| Front | Vite + React |
| Estilo | Tailwind CSS (`index.css`) + shadcn/ui (uso intenso) |
| Documentação de componentes | Storybook |
| Tempo real | Socket.io (só em alguns projetos) |
| Editor/agente de IA | **Cursor** |
| Estrutura de projeto | **Um monorepo por projeto** |
| Dentro de cada projeto | Pode ter 2 APIs (interna e externa) e 2 ou mais webs (interna e externa) |
| Repositório do design system | **Já criado**, separado dos projetos |

### Os 6 projetos

| Grupo | Quantidade | Características | Usa |
|---|---|---|---|
| **Pesados** | 4 | Shell, rotas e sub-rotas, mesa de operação, dashboards, relatórios, tabelas, atalhos | `tokens` + `ui` + `app-kit` |
| **Mobile first** | 1 | Foco em celular, navegação própria (provavelmente inferior) | `tokens` + `ui` |
| **Diferente** | 1 | Não segue a lógica dos outros | `tokens` + `ui` (e `app-kit` só se fizer sentido) |

Nenhum deles tem um front que agrade hoje. Por isso a decisão é refazer tudo em cima de **um único design system**, e não um por projeto. Os projetos antigos viram **referência** (telas, tabelas, atalhos, menus e permissões que existem), não base de código.

**Princípio:** o design system cuida **só do visual e dos componentes de interface**. Dados, requisições, socket e regras de negócio ficam no código de cada projeto. O design system **nunca** busca dados por conta própria.

---

## 3. Decisões tomadas

1. **Um único design system da empresa**, reutilizado nos 6 projetos. Não existe um design system por projeto.
2. **Duas camadas:** base (`tokens` + `ui`) pra todos e **`app-kit`** (shell, DataTable, atalhos) só pros projetos pesados.
3. **Repositório separado**, que funciona como **laboratório**: Storybook e playground com dados falsos, sem regra de negócio.
4. **Só `packages/*` são publicados.** Apps de teste e mocks nunca vão pro pacote.
5. Cada projeto continua sendo seu próprio monorepo e **consome o design system como pacote**.
6. Todos os webs de um projeto (interno e externo) usam o mesmo pacote e ficam idênticos por construção.
7. **shadcn como base** e **nenhum elemento nativo** do navegador nas telas.
8. **Base monocromática (cinzas)**, com **light e dark** desde o início.
9. **Cores de status fixas** (sucesso, erro, aviso, info), iguais em todos os projetos.
10. **Cor principal opcional** por projeto. Sem ela, o sistema inteiro fica monocromático.
11. **Estrutura compartilhada, regra de negócio no projeto:** rotas, permissões e atalhos seguem um **contrato** definido na biblioteca.
12. **Sidebar única com duas formas**, definidas só pelos dados que o projeto passa.
13. **Projeto piloto pesado** guia a construção de shell e DataTable (nada de desenhar no abstrato).
14. Regra de ouro: **nunca valor solto na tela**.

### Por que repositório separado

- Dentro de um projeto, o padrão nasce misturado com regra de negócio e depois precisa ser arrancado.
- Separado, já nasce genérico.
- Cada projeto decide quando atualizar a versão.

### Por que monocromático

- A identidade não depende de cor. Quem dá a "mesma cara" é tipografia, espaçamento, raios, bordas finas e o jeito dos componentes.
- Não "acaba" cor, porque a cor principal é opcional.
- Combina com a sensação limpa e elegante buscada (referência: Claude).

### Por que duas camadas

- Os 2 projetos diferentes não precisam carregar shell e tabela. Simplesmente não instalam o `app-kit`.
- A base garante a mesma cara em todos, inclusive no mobile first.
- O `app-kit` pode evoluir rápido sem mexer na base.

---

## 4. Arquitetura

### 4.1 Os níveis

| Nível | O que é | Onde mora | Exemplo |
|---|---|---|---|
| **1a. Base da empresa** | Tokens e componentes base | Repositório do design system (`tokens`, `ui`) | Button, Input, Card, Badge, Toast, Dialog |
| **1b. App-kit da empresa** | Peças de aplicação pesada | Repositório do design system (`app-kit`) | AppShell, DataTable, atalhos, paleta de comandos |
| **Laboratório** | Onde se desenvolve e testa, com dados falsos | Repositório do design system (`apps/*`) | Storybook, playground |
| **2. Tema do projeto** | Só a cor principal (opcional) e pouco mais | Pacote `theme` do projeto | `theme.css` |
| **3. Específico do projeto** | Peças que só fazem sentido naquele negócio | Dentro do projeto | Rota do técnico em campo, mapa de atendimento, mesa de operação |

### 4.2 Estrutura de pastas

```
meu-ui/                        ← repositório do design system
  packages/                    ← TUDO aqui pode ser publicado
    tokens/                    ← CSS variables + preset Tailwind
    ui/                        ← base (todos os projetos usam)
      src/components/          ← Button, Input, Card, Badge, Toast, Dialog...
    app-kit/                   ← só projetos pesados usam
      src/layout/              ← AppShell, Sidebar, Topbar, PageContainer
      src/data-table/          ← DataTable completo
      src/routing/             ← GenerateSubRoutes, createResourcePaths
      src/interfaces/          ← ResourceRoutes, RouteOverlayGate, cascas de tela
      src/shortcuts/           ← registro de atalhos e paleta de comandos (feito — docs/shell/atalhos.md)
      src/navigation/          ← tipos e helpers do contrato de navegação
  apps/                        ← NUNCA publica ("private": true)
    storybook/                 ← peças isoladas, variantes, light e dark
    playground/                ← app Vite de teste com roteador e dados falsos
      src/mocks/               ← listas de navegação, `can`, notificações, tabelas falsas
  .cursor/rules/               ← regras da identidade pro agente

projeto-x/                     ← monorepo de um projeto pesado
  apps/
    web-interna/               ← consome @meu-ui/tokens, ui e app-kit
    web-externa/
    api-interna/
    api-externa/
  packages/
    theme/                     ← theme.css (cor principal, se houver)
```

### 4.3 Regra de decisão: onde vai cada coisa?

- **Todos os projetos usam?** Vai pra base (`ui`).
- **Só os projetos de aplicação pesada usam?** Vai pro `app-kit`.
- **Só faz sentido naquele negócio?** Fica no projeto.
- **É dado falso ou só serve pra testar?** Fica em `apps/*`, nunca em `packages/*`.
- **Dúvida?** Começa no projeto. Quando você se pegar construindo a **mesma coisa pela segunda vez** em outro projeto, ela sobe pra biblioteca.

### 4.4 Distribuição

- Publicar como **pacotes privados** (GitHub Packages ou npm privado), com versionamento semântico: `@meu-ui/tokens`, `@meu-ui/ui`, `@meu-ui/app-kit`.
- Cada projeto instala o que precisa e atualiza quando quiser.
- Só publicar no registry privado quando tokens e contrato da shell estiverem estáveis.

---

## 5. Laboratório e publicação

### 5.1 Duas formas de testar, uma de cada tipo

| Ferramenta | Serve pra | Dados |
|---|---|---|
| **Storybook** (`apps/storybook`) | Peças isoladas: Button, Badge, Toast, variantes, light e dark, estados | Falsos, dentro dos stories |
| **Playground** (`apps/playground`) | Peças integradas: shell inteira, roteador, atalhos, DataTable em modo servidor com "API" simulada | Falsos, em `src/mocks/` |

O playground importa `@meu-ui/*` direto dos pacotes do workspace, como um projeto real faria. Deve ter pelo menos **duas configurações de navegação** (só rotas; grupo > rota > subrota) pra validar o contrato.

### 5.2 O que impede mock e teste de ir pro pacote

- Só pastas dentro de `packages/*` são publicadas. Apps de `apps/*` ficam com `"private": true`.
- Em cada pacote, o campo `files` do `package.json` lista só a saída do build (ex.: `dist`). Stories, testes e mocks ficam de fora.
- Mocks moram em `apps/playground/src/mocks/` ou ao lado dos stories (`*.stories.tsx`). **Nunca dentro de `src/` de um componente.** Regra simples: se a pasta é de um pacote, não pode ter dado falso.
- Build com tsup (ou modo biblioteca do Vite). O que sai é só o que é exportado pelo `index.ts` de cada pacote.
- **React e react-dom como `peerDependencies`**, pra o projeto usar a versão dele.
- Conferir o conteúdo antes de publicar: `pnpm pack --dry-run` (ou `npm pack --dry-run`) lista os arquivos que iriam no pacote.

### 5.3 Testar como pacote antes de publicar

1. **Workspace:** o playground já consome os pacotes assim. Primeiro nível de teste.
2. **Link ou `file:`:** apontar um projeto real pro repositório (`pnpm link` ou dependência `file:`) pra ver o design system dentro de um projeto de verdade.
3. **Registry local (Verdaccio):** publicar num registry local e instalar de lá. Testa até o processo de publicação e o conteúdo real do pacote.
4. Só então publicar no registry privado.

---

## 6. shadcn como base e proibição de nativos

- O shadcn é **código dentro do pacote `ui`**: roda `shadcn init` em `packages/ui` e as peças (Select, Dialog, Dropdown, Tooltip, Sidebar...) viram arquivos nossos, customizados com os tokens.
- Conferir na documentação atual do shadcn como configurar `components.json` por pacote em monorepo (o suporte é recente).
- **Proibido nas telas** (regra no `.cursor/rules/identidade.mdc`): `<select>`, `<dialog>`, `alert()`, `confirm()`, `prompt()`, `<input type="date">` cru, tooltip por `title`, scrollbar padrão em áreas principais e qualquer controle estilizado pelo navegador. Usar sempre o componente equivalente do design system.
- O shadcn já tem componente de **Sidebar** (cabeçalho, rodapé, grupos, sub-itens, colapso). O AppShell é construído **em cima dele**, e não do zero.

---

## 7. Identidade visual

### 7.1 Princípios

- **Monocromático:** cinzas, com texto escuro no light e texto claro no dark.
- **Cor só quando tem motivo:** status (sucesso, erro, aviso, info) e, opcionalmente, a cor principal do projeto.
- Muito respiro, bordas finas, sombras quase imperceptíveis.
- Uma família tipográfica de corpo (e opcionalmente uma de títulos).
- Sem neon, sem preto puro, sem branco estourado, sem elementos decorativos aleatórios.
- **Glass (translúcido) é opcional e discreto:** só em modais, popovers e painéis, nunca na tela inteira. Ver ponto em aberto na seção 19.

### 7.2 Light e dark

- **Light:** fundo off-white levemente frio, texto grafite profundo, bordas cinza claro.
- **Dark:** fundo cinza muito escuro (não preto puro), texto cinza claro (não branco puro), bordas cinza escuro.
- A escala de cinzas é **distribuída separadamente** pra cada tema, pra manter contraste e hierarquia nos dois.

### 7.3 Cor principal (opcional)

- **Sem cor principal:** botão principal em grafite no light e quase branco no dark. Sistema 100% monocromático.
- **Com cor principal:** entra só em poucos lugares: botão principal, foco (ring), links e item ativo do menu.
- **Restrição:** a cor principal **não pode ser parecida com verde nem com vermelho**, senão confunde com sucesso e erro.

### 7.4 Status (fixos, iguais em todos os projetos)

| Status | Uso |
|---|---|
| Sucesso (verde) | Toast de sucesso, badge "ok", confirmações |
| Erro (vermelho) | Toast de erro, validação, ações destrutivas |
| Aviso (âmbar) | Atenção, pendências |
| Info (azul discreto) | Mensagens neutras informativas |

Cada status tem uma cor forte (texto, ícone, borda) e uma versão **suave** (fundo de badge e alerta).

---

## 8. Design tokens

### 8.1 Convenção de nomes

Os nomes semânticos seguem o padrão do **shadcn** (`--background`, `--foreground`, `--card`, `--primary`, `--border`, `--ring`…), para os componentes funcionarem sem retrabalho. Os extras (status, glass, etc.) são nossos. O shadcn Sidebar usa variáveis próprias (`--sidebar-*`), que devem ser mapeadas para os mesmos tokens.

### 8.2 Cinzas crus (camada base)

Leve tom frio pra não ficar sem vida. Ajustar vendo na tela.

```css
:root {
  --gray-50:  #F7F7F8;
  --gray-100: #EFEFF1;
  --gray-200: #E2E3E6;
  --gray-300: #CDCED2;
  --gray-400: #9FA1A8;
  --gray-500: #74767D;
  --gray-600: #55575D;
  --gray-700: #3B3D42;
  --gray-800: #26272B;
  --gray-900: #1A1B1E;
  --gray-950: #121315;
}
```

### 8.3 Tokens semânticos: light e dark

```css
:root {
  /* LIGHT */
  --background: #F7F7F8;
  --foreground: #1A1B1E;
  --card: #FBFBFC;
  --card-foreground: #1A1B1E;
  --popover: #FBFBFC;
  --popover-foreground: #1A1B1E;
  --muted: #EFEFF1;
  --muted-foreground: #5F6168;
  --border: #E2E3E6;
  --input: #E2E3E6;
  --ring: #74767D;

  /* Principal: neutro por padrão (grafite). O projeto pode sobrescrever. */
  --primary: #1F2124;
  --primary-foreground: #F7F7F8;
  --secondary: #EFEFF1;
  --secondary-foreground: #1A1B1E;
  --accent: #EFEFF1;
  --accent-foreground: #1A1B1E;

  /* Status (fixos) */
  --success: #2E8B62;
  --success-subtle: #E4F3EB;
  --destructive: #C7424A;
  --destructive-subtle: #F9E6E7;
  --destructive-foreground: #FBFBFC;
  --warning: #B7791F;
  --warning-subtle: #F8EFDC;
  --info: #3B76C4;
  --info-subtle: #E5EEF9;

  /* Glass (opcional, discreto) */
  --glass-bg: rgba(251, 251, 252, 0.7);
  --glass-border: rgba(26, 27, 30, 0.1);
  --glass-blur: 14px;
}

.dark {
  /* DARK */
  --background: #131415;
  --foreground: #ECECED;
  --card: #1A1B1E;
  --card-foreground: #ECECED;
  --popover: #1A1B1E;
  --popover-foreground: #ECECED;
  --muted: #232428;
  --muted-foreground: #9A9CA3;
  --border: #2B2D31;
  --input: #2B2D31;
  --ring: #74767D;

  --primary: #ECECED;
  --primary-foreground: #131415;
  --secondary: #232428;
  --secondary-foreground: #ECECED;
  --accent: #232428;
  --accent-foreground: #ECECED;

  --success: #4CBF8B;
  --success-subtle: #16291F;
  --destructive: #EF7078;
  --destructive-subtle: #2E1A1C;
  --destructive-foreground: #131415;
  --warning: #E0A84A;
  --warning-subtle: #2D2413;
  --info: #6FA3EA;
  --info-subtle: #17243A;

  --glass-bg: rgba(26, 27, 30, 0.6);
  --glass-border: rgba(236, 236, 237, 0.12);
  --glass-blur: 14px;
}
```

### 8.4 Tokens estruturais (não mudam por projeto)

```css
:root {
  /* Espaçamento: base 4px. Só usar estes valores. */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  /* Raios */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;

  /* Tipografia: tamanhos */
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 30px;
  --text-4xl: 36px;

  /* Alturas de controles (botão, input, select) */
  --control-sm: 32px;
  --control-md: 40px;
  --control-lg: 48px;

  /* Larguras máximas de conteúdo */
  --container-sm: 640px;
  --container-md: 768px;
  --container-lg: 1024px;
  --container-xl: 1280px;

  /* Shell */
  --sidebar-width: 256px;
  --sidebar-width-collapsed: 64px;
  --topbar-height: 56px;

  /* Sombras (quase imperceptíveis; a borda fina faz o trabalho) */
  --shadow-sm: 0 1px 2px rgba(18, 19, 21, 0.06);
  --shadow-md: 0 4px 12px rgba(18, 19, 21, 0.08);
  --shadow-lg: 0 12px 32px rgba(18, 19, 21, 0.14);

  /* Movimento */
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
```

**Breakpoints (mobile first, sempre `min-width`):** sm 640, md 768, lg 1024, xl 1280.

**Fonte:** definir uma família de corpo e, se quiser, outra pra títulos (no máximo duas). O Impeccable trata o Inter como padrão genérico de "cara de IA", então vale testar algo com mais personalidade (opções: Geist, Manrope, Plus Jakarta Sans, DM Sans). Decisão em aberto.

### 8.5 Superfície glass (utilitário opcional)

```css
.surface-glass {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border-radius: var(--radius-lg);
}
```

### 8.6 Tema de um projeto: `theme.css` (opcional)

**Sem cor principal:** o projeto nem precisa do arquivo. Fica tudo monocromático.

**Com cor principal:** é o único arquivo que muda de projeto pra projeto.

```css
/* projeto-x/packages/theme/theme.css */
:root {
  --primary: #5B4BC4;            /* cor principal (nunca verde nem vermelho) */
  --primary-foreground: #F7F7F8;
  --ring: #5B4BC4;
}

.dark {
  --primary: #9C90F0;
  --primary-foreground: #131415;
  --ring: #9C90F0;
}
```

Ordem de importação no `index.css` de cada web: **tokens do design system primeiro, `theme.css` do projeto depois**.

> **Tailwind:** confirmar a versão em uso. Na v4, os tokens são expostos via `@theme` no CSS. Na v3, via preset no `tailwind.config`. O shadcn atual funciona com variáveis CSS nos dois casos; só muda onde mapear.

---

## 9. Regras de ouro (obrigatórias)

1. **Nunca valor solto.** Nada de `padding: 13px`, `#123456` ou `font-size: 15px` na tela.
2. Espaçamento só da escala.
3. Cor só de token semântico (`bg-background`, `text-foreground`, `bg-primary`). Nunca cor crua dentro de componente.
4. Tamanho de fonte só da lista de tipografia.
5. Alturas de botão, input e select só de `--control-*`.
6. Largura de conteúdo só de `--container-*`.
7. Status só com as cores de status. A cor principal nunca representa sucesso ou erro.
8. Tela nova **só** com componentes do design system. Faltou componente genérico: cria na biblioteca primeiro. Faltou peça específica do negócio: cria no projeto, usando os tokens.
9. **Nenhum elemento nativo do navegador** onde existe componente do design system.
10. Todo componente funciona em **light e dark**.
11. **Mobile first:** estilos base pro celular, ajustes pra telas maiores com `min-width`.
12. Animações respeitam `prefers-reduced-motion`.
13. **Nada de dado falso, requisição ou socket dentro de `packages/*`.**

---

## 10. Contratos do app-kit (estrutura igual, regra no projeto)

Todos os projetos pesados têm a **mesma estrutura** de navegação, permissões e atalhos. A biblioteca define o **formato**. O projeto só informa **o que existe** e **quem pode ver**. A biblioteca nunca conhece regra de negócio.

### 10.1 Navegação e permissões

Um único componente de sidebar, que se desenha conforme os dados recebidos.

```ts
type NavItem = {
  id: string
  label: string
  href?: string
  icon?: React.ComponentType
  permission?: string        // chave definida pelo projeto, ex.: "clientes:ver"
  badge?: string | number    // ex.: contador de pendências (vem de fora)
  children?: NavItem[]       // sub-rotas (opcional)
}

type NavGroup = {
  id: string
  label?: string             // sem label: grupo aparece sem título
  items: NavItem[]
}

type AppShellProps = {
  nav: NavGroup[]
  can: (permission: string) => boolean   // o projeto decide; a shell só pergunta
  currentPath: string
  onNavigate: (href: string) => void     // o projeto liga ao React Router (ou outro)
  // slots e props de header, footer e topbar: ver 10.2 e 10.3
}
```

**As duas formas da sidebar vêm só dos dados:**

```ts
// Só rotas (sem grupo visível, sem subrota)
nav={[{ id: 'main', items: [ /* itens sem children */ ] }]}

// Grupo > rota > subrota
nav={[{ id: 'op', label: 'Operação', items: [{ id: 'os', label: 'Ordens', children: [ /* ... */ ] }] }]}
```

- Item sem `children`: link simples.
- Item com `children`: item expansível (e, na sidebar colapsada, abre um popover com os filhos).
- Grupo sem `label`: sem título.
- Item sem permissão é escondido; grupo sem nenhum item visível também.

O que a biblioteca faz: esconde itens por `can(permission)`, marca o item ativo, abre e fecha sub-rotas, colapsa a sidebar.
O que o projeto faz: define a lista, define a função `can`, liga ao roteador.

### 10.2 Header e footer da sidebar

**Header (topo da sidebar):**
- Sempre logo e nome.
- Prop opcional `headerMenu`: se passada, o clique no header abre um dropdown (ex.: trocar de empresa ou ambiente). Sem ela, o header é só visual.

**Footer (rodapé da sidebar):**
- Padrão fixo: **foto, título e subtítulo**. O projeto define o que entra em cada campo (ex.: nome do usuário e cargo, ou empresa e plano).
- Clique no footer abre o menu do usuário (perfil, preferências, tema).
- **Botão de sair:** dentro desse menu, ou fixo no rodapé, conforme uma prop (`logoutPlacement`).

### 10.3 Topbar

- Título ou breadcrumbs, busca e slots de **notificações** (sino → popover) e **caixa de entrada** (inbox → sheet).
- Cada botão recebe **contador e lista por props**. A shell nunca busca nem abre socket.
- Quando usar cada canal (e o híbrido): [`docs/shell/inbox-vs-notificacoes.md`](./shell/inbox-vs-notificacoes.md).
- Outros slots livres pro projeto (ações da página, filtro global, etc.).

### 10.4 Atalhos de teclado

A biblioteca oferece um **registro de atalhos** e, opcionalmente, uma **paleta de comandos** (algo como `Ctrl/Cmd + K`).

```ts
type Shortcut = {
  id: string
  keys: string               // ex.: "mod+k", "g c"
  label: string              // aparece na paleta e na ajuda de atalhos
  scope?: string             // ex.: "global", "tabela", "mesa-operacao"
  permission?: string
  run: () => void
}
```

- Atalhos globais da biblioteca (abrir paleta, alternar sidebar, abrir ajuda de atalhos) já vêm prontos.
- Cada projeto **registra os seus** (ex.: "novo atendimento", "buscar cliente").
- A tela de ajuda lista tudo que está ativo no escopo atual.
- Atalhos não disparam enquanto a pessoa digita em input, a menos que o atalho declare isso.

### 10.5 Estados em tempo real

Notificações e contadores em tempo real chegam **por props ou slots**. A biblioteca nunca abre socket nem faz requisição.

---

## 11. AppShell (layout da aplicação)

Casca única reutilizada nos projetos pesados, construída sobre o componente de Sidebar do shadcn.

**Partes:**
- **Sidebar** colapsável (largura cheia e versão só com ícones), com header e footer da seção 10.2.
- **Topbar** com título/breadcrumbs, busca, notificações e slots (seção 10.3).
- **Área de conteúdo** com `PageContainer` (largura máxima vinda dos tokens).

**Variações previstas:**
- Com sidebar ou sem sidebar (apps simples).
- Sidebar só com rotas ou com grupo > rota > subrota (seção 10.1).
- **Mobile:** sidebar vira drawer ou navegação inferior.
- Conteúdo da página livre: cada rota decide o que renderiza (tabela, formulário, mesa de operação, tela de rota do técnico…).

**Regras de design da shell:**
- **Não acoplar a um roteador.** Segue o contrato da seção 10.1.
- Item ativo do menu usa a cor principal (se houver) ou grafite.
- A shell não faz requisição nem abre socket.
- A **mesa de operação** (layouts densos, com vários painéis) é peça do projeto, mas deve usar `PageContainer`, tokens e os componentes da biblioteca. Se aparecer em 2 projetos, sobe pro `app-kit`.

---

## 12. DataTable (componente principal)

Tabela completa, pronta pra plugar. Evita redefinir filtro, ordenação e persistência em cada projeto.

### 12.1 Base técnica

- **TanStack Table** (lógica headless: filtro, ordenação, visibilidade de colunas, paginação).
- Visual feito por nós, com os tokens. Ponto de partida: a receita de data table do shadcn.

### 12.2 Funcionalidades

- Busca global.
- Célula longa recolhe. Texto acima de 50 caracteres mostra o começo e “ver mais”. Lista (`arrayString`, `arrayNumber`, `multiSelect` ou um array no valor) mostra até 5 itens ou 50 caracteres, em etiquetas, e “ver mais”. Número, data, moeda e sim/não não recolhem. `onRenderCell` continua dono da célula.
- Filtro por coluna.
- Ordenação (uma ou várias colunas).
- **Mostrar e esconder colunas** (menu de colunas).
- Reordenar e redimensionar colunas (fase posterior, se necessário).
- Paginação com tamanho de página configurável.
- Estados prontos: **carregando** (skeleton), **vazio** e **erro**.
- Densidade: confortável e compacta.
- Seleção de linhas (opcional).
- Toolbar em seções, da esquerda para a direita: **Baixar** (JSON, CSV ou Excel das linhas filtradas e colunas visíveis), **extras** (ações específicas da tela), **lista** (Recarregar, Dependências e Novo) e **info** sozinho, sempre por último. Seção vazia não aparece.
- Origem do dado, prop obrigatória `origem`. Só reflete o texto do rodapé. A tabela não busca nem abre socket.
  - `socket`: “Atualizado em tempo real”.
  - `consulta`: “Atualizado em: DD/MM/AAAA HH:MM:SS”, lido de `lastUpdatedKey`. O projeto grava o instante com `setLastUpdate`. Sem data, a frase some.
  - `personalizado`: mostra o `texto` que a tela passou, do jeito que veio.
- Acessível por teclado, com cabeçalho fixo em listas longas.
- Atalhos próprios registrados no escopo `tabela` (buscar, próxima página, etc.).
- Responsiva: em telas pequenas, rolagem horizontal controlada ou modo de cartões.

### 12.3 Persistência

Estado salvo por uma **chave única** (`tableId`), em `localStorage`:

- Colunas visíveis e ordem.
- Ordenação.
- Filtros.
- Tamanho de página.
- Densidade e grade ficam nas preferências do usuário, não em cada `tableId`.

Detalhes:
- Chave no formato `ds:table:{tableId}:v1`. O sufixo de versão permite **invalidar** estados antigos quando as colunas mudarem.
- A tabela aceita um **adaptador de armazenamento** (`storage`) opcional, pra o projeto trocar localStorage por uma store (ex.: Zustand com persist) se preferir.
- Se o `localStorage` falhar ou estiver indisponível, a tabela funciona normalmente sem persistir.

### 12.4 Modos de dados

- **Cliente:** recebe todos os dados e filtra/ordena no navegador.
- **Servidor:** paginação, filtro e ordenação vêm da API. O componente emite o estado (página, filtros, ordenação) por callback e recebe `rowCount` e os dados prontos.
- No playground, o modo servidor é testado com uma "API" simulada (função com atraso e paginação falsa).

### 12.5 Exemplo de uso (API prevista)

```tsx
<DataTable
  tableId="clientes"
  columns={colunas}
  data={clientes}
  isLoading={carregando}
  emptyState={<span>Nenhum cliente encontrado</span>}
  origem={{ tipo: 'consulta', lastUpdatedKey: 'clientes' }}
/>

// Modo servidor
<DataTable
  tableId="ordens-servico"
  columns={colunas}
  data={dados}
  mode="server"
  rowCount={total}
  onStateChange={(estado) => buscar(estado)}
  origem={{ tipo: 'socket' }}
/>
```

> A API acima é uma proposta inicial. Fecha de verdade na implementação, guiada pelas tabelas reais do projeto piloto.

### 12.6 Interfaces de tela (rotas + overlays)

Cascas e roteamento local da resource estão no `app-kit` (`src/interfaces/`, `src/routing/`). Contrato detalhado: [`docs/interfaces/rotas-overlays.md`](./interfaces/rotas-overlays.md). Feedback (ActionDialog / Confirm / toast / File Viewer): [`docs/feedback/overlays.md`](./feedback/overlays.md).

- Dialecto de path: **giga-tools** (`novo`, `:id/editar`, `:id`).
- **Padrão de create/edit curto:** rota → modal (`RouteOverlayGate`), lista permanece montada.
- **Exceção pesada:** rota → `FormPageShell` (`pagePaths`).
- **Sem deep link:** `openModal` / `openFormModal` (manager).
- Folha no host com splat (`clientes/*`); create/edit **fora** do menu. Toolbar com `href` usa `Link` (SPA).

Filtros tipados da DataTable: [`docs/data-table/filtros-pendente.md`](./data-table/filtros-pendente.md). Modo servidor: [`docs/data-table/modo-servidor.md`](./data-table/modo-servidor.md). Break-ui: [`docs/data-table/break-ui.md`](./data-table/break-ui.md). Formulários (casca, draft, RHF): [`docs/form/contrato.md`](./form/contrato.md). Boolean = Switch: [`docs/ui/switch.md`](./ui/switch.md).

---

## 13. Componentes: ordem de entrega

**Versão 0.1 (base, `ui`):**
1. Button (primary, secondary, ghost, destructive; tamanhos sm/md/lg)
2. Input (+ Label e mensagem de erro)
3. Card
4. Badge (com variantes de status)
5. Toast (sucesso, erro, aviso, info)

**Versão 0.2 (`app-kit`, guiada pelo piloto):**
6. AppShell (Sidebar com as duas formas, header, footer, Topbar com notificações, PageContainer) — feito (playground)
7. **DataTable** (persistência + chrome + filtros tipados + `mode="server"`) — feito (playground; ver [`docs/data-table/modo-servidor.md`](./data-table/modo-servidor.md))
8. **Interfaces** (ResourceRoutes, RouteOverlayGate, List/Form shells) — feito — ver §12.6
9. Registro de atalhos e paleta de comandos — feito — ver [`docs/shell/atalhos.md`](./shell/atalhos.md)

**Depois, conforme a dor aparecer no uso real:** gráficos para dashboards (ver [ds-gaps-roadmap.md](./ds-gaps-roadmap.md) §6). Tabs, Select, DatePicker, overlays, formulários (`FormBody`/`FormActions`/adapters + `useFormWithDraft` + `RHF*`) e **navegação inferior mobile** (`mobileNav` no AppShell — barra ícone-only + Menu) já entraram. Backlog priorizado: [ds-gaps-roadmap.md](./ds-gaps-roadmap.md).

Cada componente ganha um **story no Storybook** com todas as variantes, em light e dark — app em `apps/storybook` (`pnpm storybook`). Peças integradas (shell, DataTable com API simulada) ficam no **playground**.

---

## 14. Ferramentas e skills

**Ideia central:** skills são ferramentas pro **agente de IA do Cursor**. Elas não fazem parte do design system. Quem garante a consistência são os tokens, os componentes e a regra `.cursor/rules/identidade.mdc`. Os skills só fazem o agente trabalhar melhor em cima disso.

### 14.1 Ordem de uso

| Quando | O que usar |
|---|---|
| Fases 0 e 1 (repositório, tokens, regra do Cursor, Storybook) | Nenhum skill. Só a regra do Cursor. Tokens são colados do plano, não gerados. |
| Fase 2 (componentes base) | Prompt normal pra criar, depois **Impeccable** (`audit`, `polish`) em cada componente |
| Fase 3 (shell) | `/impeccable craft` pode montar a primeira versão; `audit` e `polish` depois (espaçamento, hierarquia, estado colapsado) |
| Fase 3 (DataTable pronto) | `/break-ui` do Emil, com dados extremos |
| Fase 6 (polimento e animação) | 2 ou 3 skills do Emil |
| Telas novas dos projetos | Impeccable pra revisar quando existirem |

### 14.2 Impeccable
- Skill open source de **Paul Bakaus** pra agentes de código (Claude Code, Cursor, Codex e outros).
- Um skill com 23 comandos, chamados por `/impeccable <comando>` (ex.: `/impeccable audit blog`). Dá pra criar atalhos com `/impeccable pin <comando>` (ex.: `/audit`).
- Inclui referências de domínio (tipografia, cor e contraste, entre outras) e antipadrões de "cara de IA".
- **Instalação:** na raiz do projeto, `npx impeccable install`, depois `/impeccable init` dentro da ferramenta de IA (é onde ele aprende o contexto do projeto). Recarregar o ambiente.
- **No Cursor:** uma documentação de terceiros diz que pode ser preciso ativar "Agent Skills" em Settings → Rules (e que isso já exigiu o canal Nightly). Pode estar desatualizado. Se os comandos não aparecerem, conferir esses pontos.
- **Ele é chamado por você, não se aplica sozinho em todo pedido.** O que mantém a consistência em todo prompt é a regra `.cursor/rules/identidade.mdc` com `alwaysApply: true`.
- **O que ele não é:** não foi feito pra gerar o sistema de tokens do zero. Tokens ficam por sua conta; ele ajuda em decisões como fonte e contraste, e em revisar componentes e telas.
- Teste barato pra validar: rodar `audit` na página de tokens do Storybook e ver se ele aponta contraste ou escala ruins.

### 14.3 AI for UI, do Emil Kowalski (animação e interação)
- Site: https://aiforui.dev/skills
- 19 skills gratuitas e open source. O **curso** por trás é pago, mas as skills não exigem o curso.
- Instalação: `npx skills@latest add emilkowalski/skills`
- Úteis pro seu caso:
  - `/break-ui`: testar telas com dados extremos (ótimo pro DataTable)
  - `/animate` e `/choreograph`: criar e coordenar animações
  - `/animation-performance`: manter 60 fps
  - `/learn-taste`: transforma suas correções em regras que o próximo agente segue
  - `/emil-design-eng`: revisão e refinamento de componentes
- **Não instalar as 19.** Pegar só as que forem usadas.
- Não confirmei se o instalador cobre o Cursor diretamente. Se não cobrir, copiar as skills manualmente pra pasta de regras/skills do Cursor.

### 14.4 UI UX Pro Max (uso pontual, opcional)
- Banco de estilos, paletas e regras de UX. Útil só pra explorar opções. Como a base já é monocromática e definida, é dispensável.

### 14.5 /ui (ui-skill, `@lhi/ui-skill`)
- Skill de design de UI com comandos como `audit` e `theme`. Opcional. Não é a mesma do AI for UI.

### 14.6 Cuidado
**Não instalar tudo junto.** Regras de skills diferentes podem brigar. Base: Impeccable. Depois, 2 ou 3 skills do Emil quando chegar a hora. **Antes de instalar qualquer um, ler o README e confirmar o funcionamento no Cursor.**

---

## 15. Configuração no Cursor

1. Colocar a identidade como **regra do projeto** em `.cursor/rules/identidade.mdc` no repositório do design system (copiar ou referenciar nos projetos):

```md
---
description: Identidade visual e regras do design system
alwaysApply: true
---

# Identidade
Minimalista, limpo e elegante, no espírito do Claude web.
Base monocromática (cinzas), light e dark, com muito respiro e bordas finas.
Cor só pra status (verde, vermelho, âmbar, azul discreto) e, opcionalmente, uma cor principal do projeto.
Sem neon, sem preto puro, sem branco estourado, sem elementos decorativos aleatórios.

# Regras
- Nunca usar valor solto de cor, espaçamento, fonte, raio ou sombra. Só tokens.
- Só usar componentes de @meu-ui/ui e @meu-ui/app-kit, baseados no shadcn.
- Proibido elemento nativo do navegador onde existe componente da biblioteca: select, dialog, alert, confirm, prompt, input date cru, tooltip por title.
- Se faltar um componente genérico, criar no design system primeiro.
- Peça específica de negócio fica no projeto, usando tokens e componentes da biblioteca.
- Navegação, permissões e atalhos seguem o contrato do app-kit. A biblioteca nunca contém regra de negócio, requisição ou socket.
- Nada de dado falso dentro de packages/*. Mocks ficam em apps/playground ou nos stories.
- A cor principal nunca pode ser verde nem vermelha.
- Todo componente precisa funcionar em light e dark.
- Mobile first: estilo base pro celular, ajustes com min-width.
- Respeitar prefers-reduced-motion em animações.
```

2. Instalar o Impeccable seguindo a seção 14.2, **a partir da fase 2**.
3. Ao rodar os comandos do Impeccable, passar o contexto: "use os tokens do design system, não invente valores".

---

## 16. Como usar num projeto

### 16.1 Projeto pesado (shell, tabelas, atalhos)

1. **Instalar** `@meu-ui/tokens`, `@meu-ui/ui` e `@meu-ui/app-kit` em cada web do monorepo.
2. **(Opcional)** Criar `packages/theme/theme.css` com a cor principal do projeto.
3. **Importar** no `index.css` de cada web, nesta ordem:
   ```css
   @import "@meu-ui/tokens";
   @import "@projeto/theme";   /* só se o projeto tiver cor principal */
   ```
4. **Montar a shell** passando `nav` (grupos e itens), a função `can`, a ligação com o roteador, e os dados de header, footer e notificações (seção 10).
5. **Registrar os atalhos** do projeto (seção 10.4).
6. **Montar as telas** com `DataTable`, `Button`, `Card` etc.
7. **Peças específicas** (mesa de operação, rota do técnico em campo) são criadas no projeto, reaproveitando tokens e componentes.
8. **Faltou algo genérico?** Cria no design system, publica nova versão e o projeto atualiza quando quiser.

### 16.2 Projeto mobile first

- Instala só `@meu-ui/tokens` e `@meu-ui/ui`.
- Navegação inferior própria (nasce no projeto; se outro projeto precisar, sobe pra biblioteca).
- Mesmos tokens, mesma cara.

### 16.3 Projeto que foge do padrão

- Instala `@meu-ui/tokens` e `@meu-ui/ui`. Adiciona o `app-kit` só se alguma peça servir.
- Avaliar por último, quando a base já estiver madura, quanto ele se encaixa e o que precisa de peça própria.

Dados, requisições e socket ficam no código do projeto, e os componentes só recebem o resultado por props.

---

## 17. Plano de execução

### Fase 0: Preparação (meio dia)
- [x] Repositório do design system (já criado)
- [x] Decidir nome do pacote (`@ilumea/tokens`, `@ilumea/ui`, `@ilumea/app-kit`) — organização no registry privado ainda aberta (§19)
- [x] Configurar monorepo interno (pnpm workspaces): `packages/tokens`, `packages/ui`, `packages/app-kit`, `apps/storybook`, `apps/playground`
- [x] Marcar `apps/*` com `"private": true` e definir `files` em cada pacote
- [x] Criar `.cursor/rules/identidade.mdc` (seção 15)
- [x] **Escolher o projeto piloto:** `giga-tools` (`apps/web-new` do zero)

### Fase 1: Tokens
- [x] Criar o CSS com cinzas, semânticos (light e dark), status e estruturais (seção 8)
- [x] Definir fonte de corpo (e de títulos, se houver) — Public Sans
- [x] Confirmar versão do Tailwind e expor os tokens (`@theme` na v4)
- [x] Página de Storybook só com os tokens (cinzas, status, espaçamento, tipografia) — `Foundation/Tokens`
- [x] Revisar em light e dark e ajustar a escala — aceito como está (ajuste fino só se aparecer dor no piloto)

### Fase 2: Componentes base (`ui`)
- [x] Rodar `shadcn init` / base shadcn no pacote `ui`, apontando pras variáveis dos tokens
- [x] Customizar Button, Input, Card, Badge e Toast
- [x] Stories de todas as variantes, em light e dark (`apps/storybook`, toolbar Tema)
- [x] Instalar o Impeccable e usar `audit` e `polish` pra refinar (`PRODUCT.md` / `DESIGN.md`; FieldError, Input inválido, CardDescription)
- [x] Contratos tipados + docs + regras Cursor (índice [`docs/README.md`](./README.md); `.config.md` form/tabela/overlay/actions; `*Props` exportados no `ui`)

### Fase 3: App-kit guiado pelo piloto
- [ ] Levantar no piloto antigo: telas, tabelas, atalhos, itens de menu e permissões que existem
- [x] Fechar os contratos (navegação, `can`, header, footer, notificações, atalhos) com base nesse levantamento
- [x] Construir o AppShell sobre o Sidebar do shadcn, com as duas formas de navegação, header com menu opcional, footer padronizado e notificações na topbar
- [x] Montar no playground **duas configurações de navegação** (só rotas; grupo > rota > subrota) com `can` falso
- [x] Construir o DataTable sobre TanStack Table, com persistência por `tableId`
- [x] Estados de loading, vazio e erro; modo servidor com API simulada no playground
- [x] Registro de atalhos e paleta de comandos
- [x] Testar o DataTable com `/break-ui` (nomes longos, listas enormes, dados vazios) — ver [`docs/data-table/break-ui.md`](./data-table/break-ui.md)

### Fase 4: Teste como pacote e primeira publicação
- [x] Conferir o conteúdo de cada pacote com `pack --dry-run` (sem mocks, stories ou testes) — `pnpm pack:check`
- [x] Testar via `link` ou `file:` num projeto real (`giga-tools/apps/web-new`) e, se quiser, via Verdaccio
- [x] Configurar versionamento (Changesets em `.changeset/`); publicação no registry privado aguarda org (§19)
- [ ] Publicar `0.1.0` no registry privado (pacotes já em `0.1.0` + CHANGELOG; bloqueado pela org)

### Fase 5: Projeto piloto
- [ ] Refazer o front de uma web do piloto consumindo `@meu-ui/*`
- [ ] Anotar o que doeu (componente faltando, token errado, contrato ruim) e **corrigir no design system**, não no projeto
- [ ] Publicar `0.2.0` com os ajustes

### Fase 6: Animação e polimento
- [ ] Instalar 2 ou 3 skills do Emil (`/animate`, `/choreograph`, `/animation-performance`)
- [ ] Definir o padrão de movimento (duração, curva, onde animar e onde não)

### Fase 7: Replicar nos outros 3 projetos pesados
- [ ] Um por vez
- [ ] Em cada um: (opcional) `theme.css`, montar shell com a lista de navegação, trocar componentes, remover valores soltos
- [ ] Manter um CHANGELOG do design system

### Fase 8: Os dois projetos diferentes
- [ ] **Mobile first:** base + navegação inferior própria
- [ ] **O que foge do padrão:** avaliar o que reaproveita; criar peça própria só onde precisar
- [ ] Subir pra biblioteca o que se repetir

---

## 18. Checklist de qualidade (pra cada tela)

- [ ] Só usa componentes do design system (ou peças do projeto feitas com tokens)
- [ ] Nenhum elemento nativo do navegador onde existe componente da biblioteca
- [ ] Nenhum valor solto de cor, espaçamento, fonte ou raio
- [ ] Funciona em light e dark
- [ ] Testada com texto longo, lista vazia e lista enorme
- [ ] Foco visível e contraste adequado
- [ ] Responsiva, começando pelo mobile
- [ ] Atalhos registrados e listados na ajuda
- [ ] Animações respeitam `prefers-reduced-motion`

---

## 19. Pontos em aberto

1. ~~Qual dos 4 projetos pesados será o piloto.~~ Definido: `giga-tools` (`apps/web-new`).
2. Versão do Tailwind em uso (v3 ou v4) — tokens já orientados a v4; confirmar publish.
3. ~~Fonte definitiva (corpo e, se houver, títulos).~~ **Public Sans** (`DESIGN.md` / tokens).
4. Nome do pacote e da organização no registry privado. **Bloqueia o publish de `0.1.0`.** Pacotes já versionados em `0.1.0` com Changesets + `pack:check` ok; falta só o destino de publish.
5. Ferramenta de monorepo do design system (pnpm workspaces em uso; Turborepo/Nx opcional).
6. **Glass:** manter como opção discreta (modais e popovers) ou abandonar de vez, já que a direção agora é a limpeza estilo Claude.
7. Quais projetos terão cor principal e qual cor cada um usa.
8. Confirmar instalação das skills (Impeccable e Emil) no Cursor. Impeccable em uso (`PRODUCT.md` / `DESIGN.md`); Emil `/break-ui` aplicado na DataTable.
9. ~~Gráficos para dashboards: qual biblioteca.~~ Decisão: **Recharts** via wrapper fino — [ds-gaps-roadmap.md](./ds-gaps-roadmap.md) §6 (build na onda 1 após aprovação).
10. Formato final do contrato de permissões (string simples em uso nos hosts; estruturado só se doer).
11. Posição do botão de sair: dentro do menu do usuário (padrão sugerido; `logoutPlacement` no AppShell) ou fixo no rodapé.
12. Configuração do `components.json` do shadcn em monorepo (conferir na documentação atual).
13. Backlog de gaps P0–P2: [ds-gaps-roadmap.md](./ds-gaps-roadmap.md) (onda 1 **congelada** até aprovação explícita de implementação).

---

## 20. Fontes

- Impeccable: https://github.com/pbakaus/impeccable (site: https://impeccable.style)
- AI for UI (Emil Kowalski): https://aiforui.dev/skills
- UI UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- ui-skill: https://github.com/lcanady/ui-skill
- shadcn/ui (tematização por variáveis CSS): https://ui.shadcn.com/docs/theming
- TanStack Table: https://tanstack.com/table
