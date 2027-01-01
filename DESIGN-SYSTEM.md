# Design System do Baju Web

Este manual reúne os recursos visuais do Baju e orienta a composição de páginas, controles e estados. As [convenções de desenvolvimento](AGENTS.md#9-design-system-e-identidade-visual) e o [padrão de documentação](README.md#padrão-de-documentação) complementam a referência.

## Índice

- [Identidade visual](#identidade-visual)
- [Arquitetura dos estilos](#arquitetura-dos-estilos)
- [Catálogo de tokens](#catálogo-de-tokens)
- [Temas](#temas)
- [Catálogo de mixins](#catálogo-de-mixins)
- [Classes compartilhadas](#classes-compartilhadas)
- [Componente Angular de input](#componente-angular-de-input)
- [Reutilização e evolução](#reutilização-e-evolução)
- [Exemplos de composição](#exemplos-de-composição)
- [Recursos locais](#recursos-locais)
- [Responsividade e acessibilidade](#responsividade-e-acessibilidade)
- [Login como referência](#login-como-referência)

## Identidade visual

O abajur reúne luz e um check no mesmo símbolo. O lettering oficial é vetorial, com a inscrição `baju` sem acento e o `j` sem ponto. Use **Baju** em texto corrente, títulos de página e nomes acessíveis. Use **baju-web** para o projeto e o repositório.

Grafite e branco sustentam o contraste das superfícies e da tipografia. No tema claro, a hierarquia parte de superfícies brancas e texto grafite. No escuro, parte de fundo grafite, superfícies neutras mais claras e texto branco. Use títulos, espaçamento e agrupamento para organizar conteúdo antes de introduzir cor. O azul concentra ações de destaque, links e indicadores de foco. Verde indica sucesso, dourado indica atenção e vermelho indica erro. Em mensagens de estado, combine cor com texto que descreva o resultado ou a próxima ação. Reserve as cores primitivas de marca para situações em que a cor deva pertencer à própria identidade, como na composição artística.

Inter é a família da interface. Montserrat é a família tipográfica de marca disponível para títulos. O lettering oficial já está desenhado nos SVGs. Cada variante da marca foi preparada para o contraste da superfície correspondente.

## Arquitetura dos estilos

```text
src/
├── styles.scss
└── styles/
    ├── _fonts.scss
    ├── _index.scss
    ├── _reset.scss
    ├── components/
    │   ├── _buttons.scss
    │   ├── _cards.scss
    │   ├── _inputs.scss
    │   └── _links.scss
    ├── mixins/
    │   ├── _accessibility.scss
    │   ├── _layout.scss
    │   ├── _responsive.scss
    │   └── _typography.scss
    └── tokens/
        ├── _themes.scss
        └── _tokens.scss
```

| Arquivo                                                               | Responsabilidade                                                                                                                                                                                        |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`styles.scss`](src/styles.scss)                                      | Ponto de entrada global registrado em [`angular.json`](angular.json). Ordena os estilos globais e define fonte, cor e fundo do `body`.                                                                  |
| [`_reset.scss`](src/styles/_reset.scss)                               | Aplica `box-sizing: border-box` aos elementos e pseudoelementos, zera as margens de `body`, títulos e parágrafos, faz os controles nativos herdarem a fonte e limita imagens a `max-inline-size: 100%`. |
| [`_fonts.scss`](src/styles/_fonts.scss)                               | Registra as fontes locais e declara `.ds-icon`.                                                                                                                                                         |
| [`_index.scss`](src/styles/_index.scss)                               | Expõe `$breakpoints` e os mixins públicos por `@forward`.                                                                                                                                               |
| [`tokens/_tokens.scss`](src/styles/tokens/_tokens.scss)               | Centraliza o mapa Sass e declara as propriedades primitivas dentro de `emit-custom-properties`.                                                                                                         |
| [`tokens/_themes.scss`](src/styles/tokens/_themes.scss)               | Associa os papéis semânticos a valores e define `color-scheme` em cada contexto.                                                                                                                        |
| [`mixins/_layout.scss`](src/styles/mixins/_layout.scss)               | Composição de contêineres Flexbox e Grid.                                                                                                                                                               |
| [`mixins/_typography.scss`](src/styles/mixins/_typography.scss)       | Composição de família, tamanho, peso, cor e altura de linha.                                                                                                                                            |
| [`mixins/_responsive.scss`](src/styles/mixins/_responsive.scss)       | Consulta o mapa de breakpoints e organiza media queries de largura, orientação e preferências.                                                                                                          |
| [`mixins/_accessibility.scss`](src/styles/mixins/_accessibility.scss) | Contorno de foco visível e ocultação apenas visual.                                                                                                                                                     |
| [`components/_buttons.scss`](src/styles/components/_buttons.scss)     | Aparência, variantes e estados de botões nativos.                                                                                                                                                       |
| [`components/_inputs.scss`](src/styles/components/_inputs.scss)       | Aparência, dimensão e estados do input nativo.                                                                                                                                                          |
| [`components/_cards.scss`](src/styles/components/_cards.scss)         | Superfície, contorno, elevação e preenchimento de cards.                                                                                                                                                |
| [`components/_links.scss`](src/styles/components/_links.scss)         | Tipografia, decoração, cursor e foco dos links.                                                                                                                                                         |

```text
angular.json → src/styles.scss
                 ├─ @use       → reset e fontes → CSS global
                 ├─ @use       → tokens
                 │                └─ @include emit-custom-properties → :root
                 ├─ meta.load-css → seletores de tema → propriedades semânticas
                 ├─ meta.load-css → buttons, inputs, cards, links → classes globais
                 └─ body → tipografia, texto e fundo semânticos

SCSS de página/componente → @use 'styles/index' as ds
                            ├─ @forward → $breakpoints
                            └─ @forward → mixins → CSS somente onde incluídos
Template Angular → classes globais + componentes Angular compartilhados
CSS no navegador → var(...) resolve o contexto herdado de cada elemento
```

O Angular inclui `src` nos caminhos de resolução do Sass. Assim, `@use 'styles/index' as ds` carrega membros namespaced em qualquer stylesheet de componente compilado pelo Angular. `@forward` reúne a API pública em um ponto de entrada. O módulo de tokens e os mixins são declarações Sass. Carregá-los pelo índice não escreve seletores globais. A chamada global a `emit-custom-properties` emite os blocos `:root` uma vez no pipeline global, mesmo quando vários componentes importam o índice. Os temas e as classes globais entram no CSS por `meta.load-css`, depois das primitivas. Use a API moderna de módulos Sass em novos estilos.

## Catálogo de tokens

As primitivas são valores disponíveis para composição do sistema. As semânticas atribuem uma finalidade dependente do contexto, como texto, borda ou foco, e são a escolha padrão para páginas e componentes. Essa associação faz a mesma regra CSS funcionar nos dois temas. Onde a tabela mostrar um alias, o valor entre parênteses é o resultado da resolução na configuração atual.

### Cores primitivas

Valores hexadecimais sRGB e aliases da paleta. Os números nas famílias de cor identificam tons existentes. Use os mapeamentos semânticos para escolher papéis de interface.

#### Marca

| Token                    | Valor     | Finalidade e uso                                       |
| ------------------------ | --------- | ------------------------------------------------------ |
| `--color-brand-graphite` | `#1f2328` | Grafite do símbolo e referência do neutro mais escuro. |
| `--color-brand-white`    | `#fff`    | Branco de marca e referência da superfície mais clara. |
| `--color-brand-blue`     | `#3b82f6` | Azul da identidade e da arte da marca.                 |
| `--color-brand-green`    | `#22c55e` | Verde de sucesso usado no tema escuro.                 |
| `--color-brand-gold`     | `#f4c430` | Dourado de atenção usado no tema escuro.               |

#### Neutros

| Token                 | Valor                                     | Finalidade e uso                                                       |
| --------------------- | ----------------------------------------- | ---------------------------------------------------------------------- |
| `--color-neutral-950` | `var(--color-brand-graphite)` (`#1f2328`) | Fundo no tema escuro, texto principal e fundo de ação padrão no claro. |
| `--color-neutral-900` | `#2b3138`                                 | Superfície padrão no tema escuro.                                      |
| `--color-neutral-800` | `#323b44`                                 | Fundo dos campos e controles desabilitados no tema escuro.             |
| `--color-neutral-700` | `#47515c`                                 | Texto secundário no tema claro e borda desabilitada no escuro.         |
| `--color-neutral-600` | `#6b7280`                                 | Texto discreto no claro e borda de controle no escuro.                 |
| `--color-neutral-500` | `#9ca3af`                                 | Texto discreto e texto de botão desabilitado no escuro.                |
| `--color-neutral-400` | `#d1d5db`                                 | Borda comum no claro e texto secundário no escuro.                     |
| `--color-neutral-300` | `#e5e7eb`                                 | Tonalidade clara para estados desabilitados no claro.                  |
| `--color-neutral-100` | `#f3f4f6`                                 | Fundo de página no tema claro.                |
| `--color-neutral-0`   | `var(--color-brand-white)` (`#fff`)       | Superfície clara e texto principal no escuro.                          |

#### Cinza-azulados

| Token | Valor | Finalidade e uso |
| ----- | ----- | ---------------- |
| `--color-slate-900` | `#25334a` | Fundo de Primary no claro e texto de ações. |
| `--color-slate-600` | `#52647b` | Fundo de Secondary no escuro. |
| `--color-slate-500` | `#8492a6` | Borda de Outline no claro. |
| `--color-slate-400` | `#a0aec0` | Borda de Outline no escuro. |
| `--color-slate-200` | `#dce4ef` | Fundo de Secondary no claro. |

#### Azuis

| Token | Valor | Finalidade e uso |
| ----- | ----- | ---------------- |
| `--color-blue-900` | `#24476b` | Texto de Info no claro. |
| `--color-blue-800` | `#0057ff` | Link e foco no tema claro. |
| `--color-blue-700` | `#435a76` | Fundo de Info no escuro. |
| `--color-blue-300` | `#93c5fd` | Link e foco no tema escuro. |
| `--color-blue-100` | `#dce8f5` | Fundo de Info no claro. |
| `--color-blue-50` | `#e5effc` | Texto de Info no escuro. |

#### Verdes

| Token               | Valor     | Finalidade e uso                |
| ------------------- | --------- | ------------------------------- |
| `--color-green-800` | `#166534` | Texto de sucesso no tema claro. |

#### Dourados

| Token              | Valor     | Finalidade e uso                |
| ------------------ | --------- | ------------------------------- |
| `--color-gold-800` | `#854d0e` | Texto de atenção no tema claro. |

#### Vermelhos

| Token             | Valor     | Finalidade e uso                      |
| ----------------- | --------- | ------------------------------------- |
| `--color-red-700` | `#b91c1c` | Texto e borda de erro no tema claro.  |
| `--color-red-300` | `#fca5a5` | Texto e borda de erro no tema escuro. |

### Cores e sombra semânticas

As interações hover e active dos botões usam os efeitos definidos nos estilos compartilhados. No hover de inputs, a borda usa a cor semântica de texto discreto.

#### Página e superfícies

| Token                | Claro                                  | Escuro                                 | Finalidade                        |
| -------------------- | -------------------------------------- | -------------------------------------- | --------------------------------- |
| `--color-background` | `var(--color-neutral-100)` (`#f3f4f6`) | `var(--color-neutral-950)` (`#1f2328`) | Fundo de página ou painel.        |
| `--color-surface`    | `var(--color-neutral-0)` (`#fff`)      | `var(--color-neutral-900)` (`#2b3138`) | Superfície elevada ou delimitada. |

#### Texto e links

| Token                    | Claro                                  | Escuro                                 | Finalidade                            |
| ------------------------ | -------------------------------------- | -------------------------------------- | ------------------------------------- |
| `--color-text-primary`   | `var(--color-neutral-950)` (`#1f2328`) | `var(--color-neutral-0)` (`#fff`)      | Texto principal.                      |
| `--color-text-secondary` | `var(--color-neutral-700)` (`#47515c`) | `var(--color-neutral-400)` (`#d1d5db`) | Texto de apoio.                       |
| `--color-text-muted`     | `var(--color-neutral-600)` (`#6b7280`) | `var(--color-neutral-500)` (`#9ca3af`) | Placeholder e textos de menor ênfase. |
| `--color-text-link`      | `var(--color-blue-800)` (`#0057ff`)    | `var(--color-blue-300)` (`#93c5fd`)    | Texto de link.                        |

#### Bordas

| Token            | Claro                                  | Escuro                                 | Finalidade                             |
| ---------------- | -------------------------------------- | -------------------------------------- | -------------------------------------- |
| `--color-border` | `var(--color-neutral-400)` (`#d1d5db`) | `var(--color-neutral-600)` (`#6b7280`) | Borda de controles, cards e divisores. |

A [seção de botões](#botões) registra os tokens semânticos das variantes.

#### Campos e foco

| Token           | Claro                               | Escuro                                 | Finalidade                     |
| --------------- | ----------------------------------- | -------------------------------------- | ------------------------------ |
| `--color-input` | `var(--color-surface)` (`#fff`)     | `var(--color-neutral-800)` (`#323b44`) | Superfície editável de campos. |
| `--color-focus` | `var(--color-blue-800)` (`#0057ff`) | `var(--color-blue-300)` (`#93c5fd`)    | Contorno de foco visível.      |

#### Estados de mensagem

| Token             | Claro                                | Escuro                                 | Finalidade                   |
| ----------------- | ------------------------------------ | -------------------------------------- | ---------------------------- |
| `--color-success` | `var(--color-green-800)` (`#166534`) | `var(--color-brand-green)` (`#22c55e`) | Mensagem de sucesso.         |
| `--color-warning` | `var(--color-gold-800)` (`#854d0e`)  | `var(--color-brand-gold)` (`#f4c430`)  | Mensagem de atenção.         |
| `--color-error`   | `var(--color-red-700)` (`#b91c1c`)   | `var(--color-red-300)` (`#fca5a5`)     | Mensagem e contorno de erro. |

#### Controles desabilitados

| Token                               | Claro                                  | Escuro                                 | Finalidade                                        |
| ----------------------------------- | -------------------------------------- | -------------------------------------- | ------------------------------------------------- |
| `--color-disabled-background`       | `var(--color-neutral-400)` (`#d1d5db`) | `var(--color-neutral-800)` (`#323b44`) | Fundo de botão desabilitado.                      |
| `--color-disabled-text`             | `var(--color-neutral-600)` (`#6b7280`) | `var(--color-neutral-500)` (`#9ca3af`) | Texto de botão desabilitado.                      |
| `--color-disabled-border`           | `var(--color-neutral-300)` (`#e5e7eb`) | `var(--color-neutral-700)` (`#47515c`) | Borda de botão desabilitado.                      |
| `--color-input-disabled-background` | `var(--color-neutral-300)` (`#e5e7eb`) | `var(--color-neutral-800)` (`#323b44`) | Fundo de input desabilitado.                      |
| `--color-input-disabled-text`       | `var(--color-neutral-700)` (`#47515c`) | `var(--color-neutral-400)` (`#d1d5db`) | Texto de input e controle de senha desabilitados. |

#### Elevação

| Token              | Claro                                            | Escuro                                               | Finalidade                             |
| ------------------ | ------------------------------------------------ | ---------------------------------------------------- | -------------------------------------- |
| `--shadow-surface` | `var(--shadow-sm)` (`0 2px 6px rgb(0 0 0 / 5%)`) | `var(--shadow-dark)` (`0 9px 26px rgb(0 0 0 / 40%)`) | Sombra de superfície aplicada ao card. |

### Tipografia

Os tamanhos são medidos em `rem`. Pesos e alturas de linha são adimensionais. Escolha o tamanho da escala pela hierarquia e complemente a distinção com peso e espaçamento. O sistema não define uma escala global de espaçamento entre letras. Consulte os arquivos e intervalos de pesos em [recursos locais](#recursos-locais).

| Token                    | Valor                                 | Finalidade e uso                                        |
| ------------------------ | ------------------------------------- | ------------------------------------------------------- |
| `--font-family-body`     | `Inter, system-ui, sans-serif`        | Interface e conteúdo corrido com fallback de sistema.   |
| `--font-family-brand`    | `Montserrat, var(--font-family-body)` | Títulos com a família de marca e fallback da interface. |
| `--font-size-xs`         | `0.75rem`                             | Notas curtas e texto auxiliar pequeno.                  |
| `--font-size-sm`         | `0.875rem`                            | Rótulos, legendas, links e controles compactos.         |
| `--font-size-sm-plus`    | `0.9375rem`                           | Texto auxiliar com mais presença que o tamanho sm.      |
| `--font-size-md`         | `1rem`                                | Texto corrido e controles convencionais.                |
| `--font-size-md-plus`    | `1.0625rem`                           | Texto de apoio de subtítulos.                           |
| `--font-size-lg`         | `1.125rem`                            | Texto introdutório de maior destaque.                   |
| `--font-size-xl`         | `1.25rem`                             | Subtítulos ou títulos de subseções.                     |
| `--font-size-2xl`        | `1.5rem`                              | Títulos de seção, como o título do login.               |
| `--font-size-3xl`        | `1.875rem`                            | Títulos grandes com o mixin heading-lg.                 |
| `--font-size-4xl`        | `2.25rem`                             | Títulos de abertura de destaque.                        |
| `--font-weight-regular`  | `400`                                 | Texto corrido, rótulos simples e legendas.              |
| `--font-weight-medium`   | `500`                                 | Ênfase moderada, como links.                            |
| `--font-weight-semibold` | `600`                                 | Ações e rótulos de maior destaque.                      |
| `--font-weight-bold`     | `700`                                 | Títulos e destaques fortes.                             |
| `--line-height-tight`    | `1.2`                                 | Títulos com linhas próximas.                            |
| `--line-height-normal`   | `1.5`                                 | Leitura padrão de textos e controles.                   |
| `--line-height-relaxed`  | `1.75`                                | Blocos corridos que pedem mais respiro.                 |

### Espaçamentos

A unidade base é 4 px e o sufixo indica seu múltiplo. Use a mesma escala em `gap`, margens e paddings. Um formulário pode usar `--spacing-3` entre campos, `--spacing-6` dentro do card e `--spacing-12` entre seções amplas.

| Token          | Valor  | Finalidade e uso                                               |
| -------------- | ------ | -------------------------------------------------------------- |
| `--spacing-0`  | `0`    | Zera o espaçamento.                                            |
| `--spacing-1`  | `4px`  | Intervalo curto entre elementos associados, como campo e erro. |
| `--spacing-2`  | `8px`  | Padding vertical padrão de controles ou gap compacto.          |
| `--spacing-3`  | `12px` | Gap de formulário ou recuo horizontal de campo.                |
| `--spacing-4`  | `16px` | Separação entre grupos ou margem lateral em tela estreita.     |
| `--spacing-5`  | `20px` | Intervalo intermediário entre 16 px e 24 px.                   |
| `--spacing-6`  | `24px` | Padding do card ou intervalo entre blocos.                     |
| `--spacing-8`  | `32px` | Padding lateral em telas com espaço ou separação de seções.    |
| `--spacing-10` | `40px` | Separação ampla ou área interna do ícone de entrada.           |
| `--spacing-12` | `48px` | Intervalo amplo entre seções.                                  |
| `--spacing-16` | `64px` | Respiro entre blocos principais.                               |

### Dimensões

As dimensões são em `px`. Controles compactos usam 36 px de altura mínima e menor padding. Os convencionais usam 44 px. O token de 48 px atende composições maiores. As dimensões de avatar e ícone podem ser usadas em composições próprias.

| Token               | Valor  | Finalidade e uso                                                              |
| ------------------- | ------ | ----------------------------------------------------------------------------- |
| `--size-icon-sm`    | `16px` | Ícone pequeno para composição compacta.                                       |
| `--size-icon-md`    | `20px` | Ícone padrão da classe ds-icon.                                               |
| `--size-icon-lg`    | `24px` | Ícone de presença intermediária.                                              |
| `--size-icon-xl`    | `32px` | Ícone de destaque.                                                            |
| `--size-control-sm` | `36px` | Altura mínima de botão ou campo compacto.                                     |
| `--size-control-md` | `44px` | Altura mínima padrão de botão ou campo; largura da área do controle de senha. |
| `--size-control-lg` | `48px` | Referência para controles maiores.                                            |
| `--size-avatar-sm`  | `32px` | Avatar compacto.                                                              |
| `--size-avatar-md`  | `40px` | Avatar convencional.                                                          |
| `--size-avatar-lg`  | `64px` | Avatar em destaque.                                                           |

### Bordas e arredondamentos

Espessuras e raios são em `px`. As classes de controles usam raios de 12 px e o card usa raio de 24 px. O raio completo atende formas circulares ou de cápsula.

| Token            | Valor    | Finalidade e uso                                                        |
| ---------------- | -------- | ----------------------------------------------------------------------- |
| `--border-width` | `1px`    | Espessura padrão de bordas e divisores.                                 |
| `--radius-sm`    | `4px`    | Cantos discretos, como em links com foco.                               |
| `--radius-md`    | `8px`    | Cantos moderados em elementos menores.                                  |
| `--radius-lg`    | `12px`   | Cantos dos campos.                                             |
| `--radius-xl`    | `16px`   | Cantos de superfícies intermediárias.                                   |
| `--radius-control` | `20px` | Cantos de controles arredondados, como botões. |
| `--radius-2xl`   | `24px`   | Cantos de cards.                                                        |
| `--radius-full`  | `9999px` | Forma circular em elementos quadrados e cápsula em elementos alongados. |

### Sombras e elevação

Os comprimentos da sombra estão em `px` e sua opacidade é percentual. Use `--shadow-surface` para acompanhar o tema.

| Token           | Valor                            | Finalidade e uso                                          |
| --------------- | -------------------------------- | --------------------------------------------------------- |
| `--shadow-sm`   | `0 2px 6px rgb(0 0 0 / 5%)`      | Elevação sutil; sombra semântica de superfícies no claro. |
| `--shadow-md`   | `0 4px 12px rgb(0 0 0 / 8%)`     | Elevação intermediária.                                   |
| `--shadow-lg`   | `0 9px 26px rgb(33 59 102 / 9%)` | Elevação mais pronunciada com matiz fria.                 |
| `--shadow-dark` | `0 9px 26px rgb(0 0 0 / 40%)`    | Sombra semântica de superfícies no escuro.                |

### Movimento e transições

Use durações em milissegundos e palavras-chave CSS como curvas. A escala atual centraliza duração e curva. Keyframes, opacidade e geometria de animações específicas são definidos no consumidor. Use `reduced-motion` para preservar o feedback com menos movimento.

| Token               | Valor         | Finalidade e uso                                 |
| ------------------- | ------------- | ------------------------------------------------ |
| `--duration-fast`   | `150ms`       | Resposta curta a interações como hover de botão. |
| `--duration-normal` | `250ms`       | Transição de interface de duração intermediária. |
| `--duration-slow`   | `400ms`       | Transição de interface mais longa.               |
| `--easing-default`  | `ease-in-out` | Curva simétrica para transições de estado.       |
| `--easing-enter`    | `ease-out`    | Desaceleração na entrada.                        |
| `--easing-exit`     | `ease-in`     | Aceleração na saída.                             |

### Sobreposição

Os níveis são inteiros sem unidade. O contexto de empilhamento deve permitir a comparação entre os elementos. Os nomes fornecem referências de camadas.

| Token                | Valor | Finalidade e uso                   |
| -------------------- | ----- | ---------------------------------- |
| `--z-index-base`     | `0`   | Camada de base.                    |
| `--z-index-dropdown` | `100` | Menu suspenso.                     |
| `--z-index-sticky`   | `200` | Elemento fixo no fluxo de rolagem. |
| `--z-index-overlay`  | `300` | Camada de cobertura.               |
| `--z-index-modal`    | `400` | Diálogo modal.                     |
| `--z-index-popover`  | `500` | Conteúdo flutuante ancorado.       |
| `--z-index-tooltip`  | `600` | Dica contextual.                   |
| `--z-index-toast`    | `700` | Notificação transitória.           |

### Breakpoints

O mapa Sass `$breakpoints` usa larguras em `px` e é exportado por `styles/index`. Use uma composição estreita como base. Amplie a interface com `up` quando houver espaço para reorganizá-la. `up` inclui o ponto de corte, `down` o exclui e `between` usa um intervalo fechado no início e aberto no fim.

| Chave | Largura  | Exemplo de aplicação                                           |
| ----- | -------- | -------------------------------------------------------------- |
| `xs`  | `480px`  | Ajustar o fluxo a partir de telas mais largas que a base.      |
| `sm`  | `640px`  | Aumentar recuos quando houver espaço, como no painel de login. |
| `md`  | `768px`  | Distribuir seções ou cards em colunas intermediárias.          |
| `lg`  | `1024px` | Separar composições em painéis, como no login.                 |
| `xl`  | `1280px` | Ampliar grades em telas largas.                                |
| `2xl` | `1536px` | Ajustar a densidade de grandes áreas de visualização.          |

## Temas

O tema claro é o padrão em `:root`. `[data-theme='light']` e `[data-theme='dark']` podem selecionar um tema para toda a página ou para a subárvore de um elemento. Cada contexto declara as propriedades semânticas e `color-scheme`. Os descendentes herdam o tema do contexto mais próximo. `color-scheme` também informa ao navegador como desenhar controles nativos. Os valores primitivos permanecem disponíveis a partir da raiz.

O [`ThemeService`](src/app/core/services/theme.services.ts) gerencia a preferência de tema da aplicação por meio do atributo `data-theme`, aplicado ao elemento raiz do documento. O método `initialize()` é executado durante a inicialização da aplicação, por meio de `provideAppInitializer` registrado em [`app.config.ts`](src/app/app.config.ts), e restaura a preferência armazenada na chave `theme` do `localStorage`. Na ausência de uma preferência válida, aplica o tema claro como padrão. O método `toggle()` alterna entre os temas `light` e `dark` e persiste a nova preferência. A classe `.dark` permanece disponível apenas como mecanismo de compatibilidade nos estilos globais. A preferência de tema do sistema operacional é utilizada na seleção do [favicon](#recursos-locais), independentemente do tema ativo na aplicação.

| Contexto                                         | Resultado                                                                                   |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Raiz sem tema explícito e sem `.dark`            | Claro por `:root`.                                                                          |
| `.dark` em um elemento sem `data-theme`          | Escuro pela regra `.dark:not([data-theme])`. Na raiz, essa regra prevalece sobre `:root`.   |
| `.dark` e `data-theme="light"` no mesmo elemento | Claro. A presença do atributo exclui o seletor de compatibilidade.                          |
| `data-theme="dark"`                              | Escuro.                                                                                     |
| Contextos aninhados                              | O contexto mais próximo fornece os valores e pode selecionar outro tema para sua subárvore. |

Use os mesmos estilos semânticos nos dois temas. Para fixar uma região em um tema, declare o atributo no ancestral da região. Em um contexto escuro, um formulário pode selecionar `data-theme="light"` e herdar a superfície, a sombra, as bordas e o foco dessa seleção.

```html
<section data-theme="dark" class="theme-panel">
  <p>Área em tema escuro</p>
  <section data-theme="light" class="ds-card">
    <p>Card em tema claro</p>
  </section>
</section>
```

```scss
.theme-panel {
  padding: var(--spacing-4);
  color: var(--color-text-primary);
  background: var(--color-background);
}
```

## Catálogo de mixins

Importe `@use 'styles/index' as ds;` e use `@include ds.nome(...)`. Os tipos abaixo descrevem valores Sass e CSS aceitos pelas propriedades de destino. Argumentos com valor padrão são opcionais. Nomear argumentos facilita a leitura e permite escolher apenas os parâmetros relevantes.

### Layout

Implementação em [`_layout.scss`](src/styles/mixins/_layout.scss).

```text
@mixin flex($direction: row, $align: stretch, $justify: flex-start, $gap: 0, $wrap: nowrap)
@mixin grid($columns: 1fr, $gap: 0, $align: stretch, $justify: stretch)
@mixin flex-center($gap: 0)
```

| Mixin         | Parâmetros opcionais                                                                                                                                                                                                                                          | Emissão e aplicação                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `flex`        | `$direction` aceita uma direção como `row` ou `column`; `$align` aceita alinhamento transversal; `$justify` aceita distribuição no eixo principal; `$gap` aceita comprimento, percentual ou expressão CSS; `$wrap` aceita `nowrap`, `wrap` ou `wrap-reverse`. | Emite `display: flex`, `flex-direction`, `align-items`, `justify-content`, `gap` e `flex-wrap`. Use em listas de ações, barras e grupos alinhados em um eixo.                  |
| `grid`        | `$columns` aceita tamanho de trilha, lista Sass ou expressão como `repeat(2, minmax(0, 1fr))`; `$gap` aceita valor de `gap`; `$align` e `$justify` aceitam alinhamento dos itens nos eixos de bloco e de texto.                                               | Emite `display: grid`, `grid-template-columns`, `gap`, `align-items` e `justify-items`. Distribuição da grade inteira e posicionamento dos filhos são definidos no consumidor. |
| `flex-center` | `$gap` segue o parâmetro de `flex`.                                                                                                                                                                                                                           | Delega a `flex` com os dois alinhamentos em `center`. Usa os padrões `row` e `nowrap`. Centraliza, por exemplo, texto e ícone de botões.                                       |

```scss
@use 'styles/index' as ds;

.actions {
  @include ds.flex($align: center, $justify: flex-end, $gap: var(--spacing-3), $wrap: wrap);
}

.fields {
  @include ds.grid($columns: minmax(0, 1fr), $gap: var(--spacing-3));
}

.action-label {
  @include ds.flex-center(var(--spacing-2));
}
```

Por exemplo, `flex-center(var(--spacing-2))` gera `display: flex`, `flex-direction: row`, `align-items: center`, `justify-content: center`, `gap: var(--spacing-2)` e `flex-wrap: nowrap`.

### Tipografia

Implementação em [`_typography.scss`](src/styles/mixins/_typography.scss).

```text
@mixin text(
  $size: var(--font-size-md),
  $weight: var(--font-weight-regular),
  $color: var(--color-text-primary),
  $line-height: var(--line-height-normal),
  $family: var(--font-family-body)
)
@mixin heading-lg($family: var(--font-family-brand))
@mixin subtitle
@mixin caption($color: var(--color-text-secondary))
@mixin link($weight: var(--font-weight-medium))
```

Todos emitem `font-family`, `font-size`, `font-weight`, `color` e `line-height` por meio de `text`. A semântica do conteúdo vem do HTML. Defina um `h1` para o título apropriado mesmo quando sua aparência for compacta.

| Mixin        | Parâmetros e valores aceitos                                                                                                                                                                                                | Resultado e aplicação                                                                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text`       | Todos opcionais. `$size` aceita tamanho CSS; `$weight`, peso numérico ou palavra-chave; `$color`, cor ou expressão CSS; `$line-height`, número, comprimento, percentual ou expressão; `$family`, nome ou lista de famílias. | Inter, tamanho `md`, peso regular, cor primária e altura normal por padrão. Use ao compor um estilo tipográfico a partir da escala.                                 |
| `heading-lg` | `$family` opcional, com os mesmos valores de `text`.                                                                                                                                                                        | Montserrat por padrão, tamanho `3xl`, peso bold, cor primária e altura tight. Use em títulos grandes.                                                               |
| `subtitle`   | Sem parâmetros.                                                                                                                                                                                                             | Inter, tamanho `md-plus`, peso regular, cor secundária e altura normal. Use no texto introdutório abaixo de títulos.                                                |
| `caption`    | `$color` opcional, com os mesmos valores de `text`.                                                                                                                                                                         | Inter, tamanho `sm`, peso regular, cor secundária e altura normal. Use em legendas, mensagens de apoio e, com `--color-error`, erros.                               |
| `link`       | `$weight` opcional, com os mesmos valores de `text`.                                                                                                                                                                        | Inter, tamanho `sm`, peso medium, cor de link e altura normal. Adiciona apenas tipografia e cor. Use `.ds-link` quando também precisar de decoração, cursor e foco. |

```scss
@use 'styles/index' as ds;

.section-title {
  @include ds.heading-lg;
}
.section-description {
  @include ds.subtitle;
}
.field-error {
  @include ds.caption(var(--color-error));
}
.navigation-label {
  @include ds.link($weight: var(--font-weight-semibold));
}

.panel-title {
  @include ds.text(
    var(--font-size-2xl),
    var(--font-weight-bold),
    $line-height: var(--line-height-tight)
  );
}
```

Por exemplo, `caption(var(--color-error))` gera família de corpo, tamanho `sm`, peso regular, cor de erro e altura normal. Os valores continuam como `var(...)` no CSS que o navegador recebe.

### Responsividade e condições de interação

Implementação em [`_responsive.scss`](src/styles/mixins/_responsive.scss). Os seis mixins recebem um bloco `@content` e só o emitem dentro da condição indicada. A função Sass privada `-width($name)` recebe uma chave obrigatória do mapa global, devolve sua largura e encerra a compilação com `@error` se a chave não existir. `between` também gera erro se o limite inferior for igual ou maior que o superior.

| Assinatura            | Parâmetros                                                        | CSS gerado e uso                                                                                                                         |
| --------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `up($breakpoint)`     | Chave de `$breakpoints`, obrigatória.                             | `up(lg)` gera `@media (width >= 1024px)`. Use para ampliar o layout a partir do limite, inclusive.                                       |
| `down($breakpoint)`   | Chave de `$breakpoints`, obrigatória.                             | `down(lg)` gera `@media (width < 1024px)`. Útil para regras exclusivas da faixa estreita.                                                |
| `between($min, $max)` | Duas chaves de `$breakpoints`, obrigatórias e em ordem crescente. | `between(sm, lg)` gera `@media (640px <= width < 1024px)`. Útil para uma faixa intermediária.                                            |
| `hover-capable`       | Sem parâmetros.                                                   | `@media (hover: hover)`. A capacidade é a do ponteiro principal. Use efeitos opcionais de hover, mantendo alternativas por foco e toque. |
| `landscape`           | Sem parâmetros.                                                   | `@media (orientation: landscape)`. Adapta o conteúdo conforme a proporção da viewport.                                                   |
| `reduced-motion`      | Sem parâmetros.                                                   | `@media (prefers-reduced-motion: reduce)`. Reduz movimento e preserva o estado final ou o feedback.                                      |

```scss
@use 'styles/index' as ds;

.gallery {
  @include ds.grid($columns: minmax(0, 1fr), $gap: var(--spacing-4));

  @include ds.between(sm, lg) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @include ds.up(lg) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.gallery-intro {
  @include ds.down(sm) {
    text-align: start;
  }
  @include ds.landscape {
    max-inline-size: 65ch;
  }
}

.gallery-action {
  transition: opacity var(--duration-fast) var(--easing-default);

  @include ds.hover-capable {
    &:enabled:hover {
      opacity: 0.9;
    }
  }

  @include ds.reduced-motion {
    transition: none;
  }
}
```

### Acessibilidade

Implementação em [`_accessibility.scss`](src/styles/mixins/_accessibility.scss).

| Assinatura                                  | Parâmetros                                                    | Emissão e aplicação                                                                                                                                                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `focus-visible($color: var(--color-focus))` | `$color` opcional, cor Sass/CSS ou expressão como `var(...)`. | Gera `&:focus-visible` com `outline: 2px solid $color` e `outline-offset: 2px`. Use em controles específicos sem estilo global que já inclua foco. A regra depende de o elemento ser focalizável.                                                     |
| `visually-hidden`                           | Sem parâmetros.                                               | Gera `position: absolute`, `width: 1px`, `height: 1px`, `padding: 0`, `margin: -1px`, `overflow: hidden`, `clip-path: inset(50%)`, `white-space: nowrap` e `border: 0`. Mantém rótulos ou estados na árvore de acessibilidade e fora do fluxo visual. |

```scss
@use 'styles/index' as ds;

.disclosure-trigger {
  @include ds.focus-visible;
}
.status-announcement {
  @include ds.visually-hidden;
}
```

O primeiro exemplo gera `.disclosure-trigger:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }`. Para uma mensagem anunciada, combine o segundo com uma região adequada, como `role="status"`.

### Emissão global

`emit-custom-properties` está em [`_tokens.scss`](src/styles/tokens/_tokens.scss), recebe zero argumentos e emite os blocos `:root` com todas as primitivas do catálogo. A API pública de componentes expõe o mapa Sass; a emissão pertence ao stylesheet global.

```scss
@use 'styles/tokens/tokens';

@include tokens.emit-custom-properties;
```

## Classes compartilhadas

O componente de botão aplica as classes ao elemento nativo. Para os demais elementos, use as classes compartilhadas conforme a documentação do controle. As primitivas definem medidas e os tokens semânticos fornecem as cores e a sombra do contexto. As variantes compactas são explícitas em qualquer largura de tela.

### Botões

O [componente compartilhado](src/app/shared/components/button/button.component.ts) aplica `.ds-button` e uma variante ao próprio elemento nativo. As primitivas de [`_tokens.scss`](src/styles/tokens/_tokens.scss) fornecem os valores de cor. [`_themes.scss`](src/styles/tokens/_themes.scss) associa esses valores aos papéis de cada tema. [`_buttons.scss`](src/styles/components/_buttons.scss) consome os tokens semânticos e centraliza medidas e estados.

| Variante | Finalidade | Claro (fundo / texto / borda) | Escuro (fundo / texto / borda) |
| -------- | ---------- | ----------------------------- | ------------------------------ |
| Primary | Ação principal do grupo. | `#25334A` / `#FFFFFF` / transparente | `#FFFFFF` / `#25334A` / transparente |
| Secondary | Ação complementar com preenchimento. | `#DCE4EF` / `#25334A` / transparente | `#52647B` / `#FFFFFF` / transparente |
| Outline | Ação de menor ênfase, como voltar ou cancelar. | transparente / `#25334A` / `#8492A6` | transparente / `#FFFFFF` / `#A0AEC0` |
| Info | Ação associada a informações ou detalhes. | `#DCE8F5` / `#24476B` / transparente | `#435A76` / `#E5EFFC` / transparente |

Os tokens `--color-button-<variant>-background` e `--color-button-<variant>-text` mapeiam a paleta. Primary usa `--color-slate-900` e `--color-neutral-0` no claro, na ordem inversa no escuro. Secondary usa `--color-slate-200` e `--color-slate-900` no claro, e `--color-slate-600` e `--color-neutral-0` no escuro. Info usa `--color-blue-100` e `--color-blue-900` no claro, e `--color-blue-700` e `--color-blue-50` no escuro.

Outline tem fundo transparente, texto `--color-slate-900` no claro e `--color-neutral-0` no escuro. Seu token `--color-button-outline-border` usa `--color-slate-500` no claro e `--color-slate-400` no escuro. As variantes preenchidas usam a borda transparente de `--color-button-solid-border`. Os tokens semânticos de sucesso, atenção e erro atendem às mensagens e aos demais componentes de feedback.

#### API do ButtonComponent

Importe `ButtonComponent` no componente Angular consumidor. Aplique `app-button` a um `<button>` e coloque o texto e os ícones dentro dele. Ícones decorativos usam `aria-hidden="true"` ou `alt=""`. Em botões só com ícone, forneça um nome acessível, como `aria-label`. Os atributos ARIA e os eventos nativos ficam no próprio botão.

| Input | Tipo e padrão | Uso |
| ----- | ------------- | --- |
| `variant` | `ButtonVariant`, padrão `primary` | Seleciona uma das quatro variantes cromáticas. |
| `type` | `button`, `submit` ou `reset`, padrão `button` | Define a ação nativa no formulário. |
| `compact` | booleano, padrão `false` | Usa a altura mínima de 36 px e o texto de `--font-size-sm`. |
| `disabled` | booleano, padrão `false` | Impede ativação e retira o botão da navegação por Tab. |
| `loading` | booleano, padrão `false` | Define `aria-busy="true"`, bloqueia ativações repetidas e usa cursor progress. |
| `preview` | booleano, padrão `false` | Em opções desabilitadas com Outline, mantém a paleta de superfície e o cursor pointer. |

A altura mínima padrão é de 44 px, com raio de 20 px, padding horizontal de 16 px, borda de 1 px e texto semibold. O botão centraliza texto e ícone com gap de 12 px. Material Icons Two Tone é a referência para novos ícones de botão, com tamanho de 20 px e cor herdada da ação quando o ícone usa `currentColor`.

Botões sólidos usam `--shadow-sm` em repouso. Outline fica sem sombra em repouso. O hover mistura 4% da cor do texto ao fundo e usa `--shadow-md` quando o dispositivo permite hover. A ativação eleva a mistura a 7% e retira a sombra. O teclado aciona o indicador `--color-focus`. Com `prefers-reduced-motion: reduce`, as transições de fundo e sombra ficam desativadas.

Disabled e loading são estados compartilhados pelas quatro variantes. O botão nativamente desabilitado usa `--color-disabled-background`, `--color-disabled-text` e `--color-disabled-border`, com cursor not-allowed. Os valores são `#D1D5DB / #6B7280 / #E5E7EB` no claro e `#323B44 / #9CA3AF / #47515C` no escuro. Loading mantém essa paleta com cursor progress. Use uma região de status no consumidor quando a operação exigir um anúncio textual.

```html
<button app-button variant="primary" compact type="submit" [loading]="salvando">Salvar</button>
<button app-button variant="secondary">Continuar</button>
<button app-button variant="info">Saiba mais</button>
<button app-button variant="outline">Voltar</button>
<button app-button variant="outline" compact preview disabled>
  <img src="assets/icons/providers/google.png" alt="" width="24" height="24" />
  Continuar com o Google
</button>
```

### Inputs

Implementação em [`_inputs.scss`](src/styles/components/_inputs.scss).

| Classe ou estado              | Aparência e tokens                                                                                                                                                                                                                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.ds-input`                   | Ocupa `inline-size: 100%`, aceita encolhimento com `min-inline-size: 0` e usa altura mínima `--size-control-md` (44 px). Usa `text` padrão, padding de `--spacing-2` por `--spacing-3`, borda de `--border-width` com `--color-border`, raio `--radius-lg` e fundo `--color-input`. |
| `.ds-input.ds-input--compact` | Usa altura mínima `--size-control-sm` (36 px), padding de bloco `--spacing-1` e tamanho de fonte `--font-size-sm`.                                                                                                                                                                  |
| `::placeholder`               | `--color-text-muted` com opacidade `1`.                                                                                                                                                                                                                                             |
| `:enabled:hover`              | Usa `--color-text-muted` como borda quando o ponteiro principal tem hover.                                                                                                                                                                                                          |
| `:focus-visible`              | Aplica contorno de `--color-focus`.                                                                                                                                                                                                                                                 |
| `[aria-invalid='true']`       | Usa `--color-error` na borda com precedência sobre hover.                                                                                                                                                                                                                           |
| `:disabled`                   | Usa `--color-input-disabled-background` e `--color-input-disabled-text`; a borda continua sujeita ao estado de erro.                                                                                                                                                                |
| `readonly`                    | O navegador impede edição e mantém o foco. A classe não aplica uma paleta própria para esse atributo.                                                                                                                                                                               |

No claro, o fundo editável acompanha a superfície branca. No escuro, o campo usa o neutro 800. Ícones e senha aparecem na composição de [`app-input`](#componente-angular-de-input). O input nativo com `.ds-input` é suficiente para um campo que só precisa da aparência compartilhada.

```html
<label for="filter">Filtrar</label>
<input id="filter" class="ds-input" type="text" autocomplete="off" />
<label for="reference">Referência</label>
<input id="reference" class="ds-input ds-input--compact" type="text" value="BA-01" readonly />
```

### Cards

Implementação em [`_cards.scss`](src/styles/components/_cards.scss). `.ds-card` usa padding `--spacing-6` (24 px), borda de `--border-width` com `--color-border`, raio `--radius-2xl`, fundo `--color-surface` e elevação `--shadow-surface`. As cores e a sombra são herdadas de cada tema. A classe tem uma única configuração. Posicionamento, largura máxima, grid interno e distribuição pertencem ao consumidor.

```html
<section class="ds-card" aria-labelledby="summary-title">
  <h2 id="summary-title">Resumo</h2>
  <p>Revise os dados do formulário.</p>
</section>
```

### Links

Implementação em [`_links.scss`](src/styles/components/_links.scss). `.ds-link` usa o mixin `link` (Inter, `--font-size-sm`, peso medium e `--color-text-link`), cursor pointer, raio `--radius-sm`, sublinhado com offset `0.2em` e foco de `--color-focus`. `[aria-disabled='true']` remove o sublinhado e mantém o cursor. Use um `<a href>` para navegação disponível. Para texto que anuncia um link indisponível, o login usa `<span role="link" aria-disabled="true">` sem destino ou evento. Em links ativos, adicionar `aria-disabled` por si só não interrompe navegação.

```html
<a class="ds-link" href="#summary-title">Ir para o resumo</a>
<span class="ds-link" role="link" aria-disabled="true">Cadastre-se</span>
```

### Ícones

Implementação em [`_fonts.scss`](src/styles/_fonts.scss). `.ds-icon` ativa ligaduras da fonte Material Symbols Outlined, com peso 400, tamanho e largura `--size-icon-md` (20 px), entrelinha 1, espaçamento de letras normal, `inline-block`, direção `ltr`, sem quebra e com excedente recortado. Herda a cor do contexto. A fonte local inclui `cancel`, `check_circle`, `close`, `info`, `lock`, `mail`, `person`, `progress_activity`, `refresh`, `visibility`, `visibility_off` e `warning`. Ícones decorativos ficam fora da árvore de acessibilidade com `aria-hidden="true"`.

```html
<span class="ds-icon" aria-hidden="true">person</span>
```

## Componente Angular de input

[`InputComponent`](src/app/shared/components/input/input.component.ts) é o componente visual compartilhado de `src/app/shared/components/`. Importe-o de `src/app/shared/components/input/input.component.ts` usando o caminho relativo à feature e registre-o em `imports` junto de `ReactiveFormsModule`. O selector standalone é `app-input`. Todos os inputs são opcionais e o componente não declara outputs. Os cinco inputs booleanos aceitam atributos de presença e bindings por meio de `booleanAttribute`.

| Input          | Tipo                     | Padrão                       | Responsabilidade                                                                                          |
| -------------- | ------------------------ | ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `compact`      | `boolean`                | `false`                      | Aplica `.ds-input--compact`.                                                                              |
| `type`         | `InputType`              | `'text'`                     | Aceita `'text'`, `'email'` ou `'password'`.                                                               |
| `placeholder`  | `string`                 | `''`                         | Encaminha texto de exemplo ao input nativo.                                                               |
| `label`        | `string`                 | `''`                         | Define o rótulo associado ao input. Informe um rótulo explícito e significativo.                          |
| `hideLabel`    | `boolean`                | `false`                      | Retira o rótulo apenas do layout visual.                                                                  |
| `inputId`      | `string`                 | `app-input-${++nextInputId}` | Identifica o input e associa rótulo, erro e controle de visibilidade. Forneça IDs únicos ao personalizar. |
| `name`         | `string \| undefined`    | `undefined`                  | Usa o identificador como nome nativo quando omitido.                                                      |
| `autocomplete` | `string \| undefined`    | `undefined`                  | Encaminha a instrução de preenchimento automático ao navegador, como `email` ou `current-password`.       |
| `icon`         | `InputIcon \| undefined` | `undefined`                  | Aceita `'lock'`, `'mail'` ou `'person'` à esquerda, independentemente de `type`.                          |
| `error`        | `string \| null`         | `null`                       | Exibe a mensagem produzida pelo consumidor.                                                               |
| `describedBy`  | `string`                 | Ausente                      | ID de uma orientação externa lida quando o campo não tem mensagem de erro. |
| `invalid`      | `boolean`                | `false`                      | Marca o campo inválido mesmo quando não há mensagem.                                                      |
| `readOnly`     | `boolean`                | `false`                      | Impede edição e mantém o foco.                                                                            |
| `isRequired`   | `boolean`                | `false`                      | Aplica `required` nativo. O consumidor configura os validadores de Angular Forms.                         |

O provedor `NG_VALUE_ACCESSOR` integra o componente a `formControlName` e `[formControl]`. O evento nativo `input` atualiza o valor interno e chama o callback de alteração. O Angular calcula dirty e aplica o `updateOn` do controle. `writeValue` atualiza a apresentação, converte valores ausentes em texto vazio e volta a ocultar a senha, sem notificar o callback. O callback de touched é acionado ao sair do grupo formado pelo input e pelo botão de senha. Mover o foco entre eles mantém o campo em interação. `setDisabledState` altera o estado dos dois controles nativos e preserva o valor. Use `disable()` e `enable()` no controle Angular.

O botão de senha aparece automaticamente em `type="password"` mesmo sem ícone à esquerda. O botão é `type="button"`, aponta para o input com `aria-controls`, responde ao teclado e alterna entre “Mostrar senha” e “Ocultar senha”. A visibilidade muda o tipo efetivo do input sem editar seu valor nem submeter o formulário. Os ícones são decorativos.

O `label` nativo usa `for` e permanece disponível a tecnologias assistivas. O fallback para um rótulo omitido é `placeholder` ou “Campo”, apresentado em um rótulo visualmente oculto. `error` ou `invalid` ativa `aria-invalid`. Uma mensagem renderizada recebe ID `<inputId>-error`, é vinculada por `aria-describedby` e usa `aria-live="polite"`. Sem mensagem, o parágrafo não é renderizado.

A [composição encapsulada](src/app/shared/components/input/input.component.scss) usa `.input-label`, `.input-label--hidden`, `.input-control`, `.input-icon`, `.has-icon`, `.has-toggle`, `.password-toggle` e `.input-error`. `.ds-input`, `.ds-input--compact` e `.ds-icon` fornecem a aparência compartilhada. O recuo inicial de `--spacing-10` só existe quando há ícone, posicionado a `--spacing-3` do início. O recuo final de `--size-control-md` reserva o espaço do botão de senha. Rótulo e erro usam `caption`, `--spacing-1` e as cores semânticas correspondentes. Erros longos podem quebrar linha.

### Validação e formulário

O consumidor define validadores, momento de exibição e mensagens. O [`emailValidator`](src/app/shared/validators/validation-patterns.ts) usa `EMAIL_PATTERN` no login e no cadastro após remover espaços externos, com até 254 caracteres ASCII e extensão de pelo menos duas letras. Aceita subdomínios e extensões como `.io` e `.com.br`. Para valores inválidos, devolve `{ email: true }`. Valores vazios devolvem `null`. Use `Validators.required` para exigir preenchimento. A validação é de formato. O tipo `email` de `app-input` não instala esse validator Angular.

O exemplo abaixo usa caminhos relativos a `src/app/modules/auth/components/contact-form/`. O primeiro campo pertence ao grupo. O segundo exemplifica `[formControl]` independente.

```typescript
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { emailValidator } from '../../../../shared/validators/validation-patterns';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ButtonComponent, InputComponent, ReactiveFormsModule],
  templateUrl: './contact-form.component.html',
})
export class ContactFormComponent {
  readonly contact = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, emailValidator],
    }),
  });
  readonly search = new FormControl('', { nonNullable: true });
  confirmedEmail = '';

  get emailError(): string | null {
    const email = this.contact.controls.email;
    if (!email.touched || email.valid) return null;
    return email.hasError('required') ? 'Informe seu e-mail.' : 'Informe um e-mail válido.';
  }

  confirmEmail(): void {
    if (this.contact.invalid) {
      this.contact.markAllAsTouched();
      return;
    }
    this.confirmedEmail = this.contact.controls.email.value;
  }
}
```

```html
<form class="ds-card contact-form" [formGroup]="contact" (ngSubmit)="confirmEmail()">
  <app-input
    inputId="contact-email"
    name="email"
    type="email"
    label="E-mail"
    icon="mail"
    placeholder="nome@exemplo.com"
    autocomplete="email"
    isRequired
    formControlName="email"
    [error]="emailError"
  />
  <button app-button variant="primary" type="submit">Confirmar e-mail</button>
  <p role="status">{{ confirmedEmail ? 'E-mail confirmado: ' + confirmedEmail : '' }}</p>
</form>

<app-input label="Filtrar contatos" compact [formControl]="search" />
```

```scss
@use 'styles/index' as ds;

.contact-form {
  @include ds.grid($gap: var(--spacing-4));
}
```

## Indisponibilidade do servidor

A [tela de indisponibilidade](src/app/shared/components/server-unavailable/server-unavailable.component.html) reutiliza os contornos dos dois símbolos oficiais do Baju. A cúpula apagada gira sobre a haste em ciclos de 4,5 segundos. Ao clicar em **Tentar novamente**, o usuário solicita uma recarga completa da página. Até o navegador substituir a tela, o botão `outline` fica desabilitado, mostra `progress_activity` no lugar de `refresh` e a cúpula se ergue. Com movimento reduzido, a ilustração permanece inclinada e estática.

## Notificações temporárias

O [toast](src/app/shared/components/toast/toast.component.ts) fica na raiz, fora do conteúdo da rota. Use `ToastService.show(mensagem, título, tipo)` para apresentar uma mensagem de texto por vez. As variantes são `error` (vermelho), `success` (verde), `info` (azul, padrão) e `warning` (amarelo). O título é opcional. A faixa lateral e o ícone usam a cor da variante sobre a superfície neutra do tema.

O aviso fecha pelo botão de fechar ou após sete segundos. O aviso permanece aberto enquanto o cursor estiver sobre ele ou o botão de fechar tiver foco. O prazo de sete segundos recomeça quando o cursor está fora do aviso e o botão está sem foco. O erro de login automático após o cadastro usa esse aviso. Os erros de envio manual permanecem nos formulários.

## Reutilização e evolução

Antes de alterar uma interface, confira os tokens, mixins, classes, variantes e componentes Angular já disponíveis.

| Camada | Responsabilidade |
| ------ | ---------------- |
| Design System | Identidade visual, incluindo cores e tokens semânticos, tipografia, bordas, raios, sombras, elevação, transições, estados de interação e variantes. Fornece estilos reutilizáveis e dimensões padrão. |
| Componente | Estrutura interna, alinhamento, distribuição, espaçamento, dimensões próprias e adaptação responsiva do conteúdo. |
| Página | Posicionamento dos componentes, composição do layout, dimensões contextuais, espaçamentos externos e responsividade da página. |

A página pode definir a largura de um botão para encaixá-lo no layout. A classe `.ds-button` e os modificadores de variante fornecem sua aparência, inclusive cores, sombras, bordas e raios. Avalie novas necessidades visuais primeiro no Design System. Reserve estilos visuais locais para situações específicas em que os recursos compartilhados não se aplicam.

| Necessidade                                                                           | Recurso                                                                                               |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Aplicar um estilo e os estados do sistema a um elemento nativo                        | `ButtonComponent` para botões Angular e classes globais como `.ds-card` para superfícies.                                                |
| Integrar aparência, comportamento do campo e acessibilidade a Angular Forms           | `InputComponent`.                                                                                     |
| Encapsular uma composição ou um comportamento de uma funcionalidade                   | Componente dentro do módulo, como a arte do login.                                                    |
| Reaproveitar um comportamento de interface independente de negócio em casos concretos | Componente em `shared/components/`, com API pequena e integração pelos mecanismos nativos do Angular. |
| Oferecer uma diferença visual recorrente do mesmo controle                            | Variante global com nome e estados coerentes com as variantes existentes.                             |

As regras a seguir valem para cores, tipografia, espaçamentos, dimensões, bordas, raios, sombras, durações, curvas, movimento, opacidade, breakpoints e níveis de sobreposição.

1. Procure primeiro um valor ou uma combinação dos recursos existentes. Elimine ajustes visuais insignificantes, tamanhos intermediários desnecessários e aliases que apenas repetem valores globais.
2. Justifique a necessidade com um padrão genérico e reutilizável. Mantenha as escalas livres de nomes específicos de página, módulo ou componente.
3. Declare novas primitivas na categoria correspondente de [`_tokens.scss`](src/styles/tokens/_tokens.scss), com nome genérico e coerente. Quando houver um papel dependente do contexto, declare seu mapeamento nos dois temas em [`_themes.scss`](src/styles/tokens/_themes.scss).
4. Avalie o efeito nos consumidores atuais e nos estados relevantes em ambos os temas. Preserve os valores globais quando a necessidade for local. Preserve o significado das propriedades semânticas ao consumi-las.
5. Documente aqui o valor, a finalidade, o mapeamento quando existir e a justificativa da inclusão.

Valores próprios da estrutura podem permanecer no estilo local. Exemplos incluem largura máxima do formulário, proporção de painéis, dimensões específicas do logo e coordenadas ou tempos de uma composição artística. Um número local merece um token global quando representar um padrão de uso compartilhado.

## Exemplos de composição

### Card temático, ações e organização mobile-first

A classe global fornece a superfície do card. Os estilos locais organizam o conteúdo. O mesmo exemplo funciona em qualquer tema herdado e pode ser inserido em um contexto explícito da seção de [temas](#temas).

```html
<article class="ds-card overview" aria-labelledby="overview-title">
  <header class="overview-copy">
    <h2 id="overview-title">Visão geral</h2>
    <p>Revise as opções antes de confirmar.</p>
  </header>
  <div class="overview-actions">
    <a class="ds-link" href="#details">Ver detalhes</a>
    <button app-button variant="outline" compact>Voltar</button>
  </div>
</article>
<section id="details" aria-label="Detalhes">
  <p>As opções ficam disponíveis nesta seção.</p>
</section>
```

```scss
@use 'styles/index' as ds;

.overview {
  @include ds.grid($columns: minmax(0, 1fr), $gap: var(--spacing-4), $align: center);

  @include ds.up(md) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}

.overview-copy {
  @include ds.grid($gap: var(--spacing-1));

  h2 {
    @include ds.heading-lg;
  }
  p {
    @include ds.subtitle;
  }
}

.overview-actions {
  @include ds.flex($align: center, $gap: var(--spacing-3), $wrap: wrap);
}
```

### Foco, erro e movimento reduzido

Controles compartilhados já incluem foco visível. Se um controle específico precisar de uma regra de foco, use o mixin. Se houver uma transição adicional, permita que o estado de feedback continue compreensível com movimento reduzido.

```html
<label for="account-name">Nome da conta</label>
<input id="account-name" class="ds-input" aria-invalid="true" aria-describedby="account-error" />
<p id="account-error" class="field-message" aria-live="polite">Informe o nome da conta.</p>

<details>
  <summary class="detail-trigger">Ver detalhes do erro</summary>
  <p>Inclua o nome para identificar sua conta.</p>
</details>
```

```scss
@use 'styles/index' as ds;

.field-message {
  @include ds.caption(var(--color-error));
  margin-block-start: var(--spacing-1);
  overflow-wrap: anywhere;
}

.detail-trigger {
  @include ds.focus-visible;
  transition: color var(--duration-fast) var(--easing-default);

  @include ds.reduced-motion {
    transition: none;
  }
}
```

### Padrões recomendados e erros comuns

**Aplique a semântica global.** `var(--color-text-secondary)` acompanha a mudança de tema. O padding usa um passo que já faz parte da escala.

```scss
.helper-panel {
  padding: var(--spacing-4);
  color: var(--color-text-secondary);
}
```

**Evite cores e medidas arbitrárias para estilos recorrentes.** O exemplo a seguir fixa um tom de cinza em qualquer superfície e introduz um espaçamento fora da escala para uma necessidade genérica.

```scss
.helper-panel {
  padding: 15px;
  color: #47515c;
}
```

**Escolha a densidade pela API compartilhada.** Use `compact` no `button[app-button]` em uma ação compacta. Uma sobrescrita local como `.form button { min-block-size: 34px; }` quebra a consistência de altura, padding e tipografia dos botões compactos. Para fixar um tema visual, aplique `data-theme`. Redefinir `--color-surface` em um card muda uma propriedade isolada e deixa bordas, texto, sombra e estados no contexto herdado.

## Recursos locais

### Marca e favicon

| Arquivo                                                       | Aplicação                                                                  |
| ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`baju-icon-light.svg`](src/assets/brand/baju-icon-light.svg) | Símbolo isolado para o tema claro, com viewport quadrada de 250 × 250.     |
| [`baju-icon-dark.svg`](src/assets/brand/baju-icon-dark.svg)   | Símbolo isolado para o tema escuro, com viewport quadrada de 250 × 250.    |
| [`baju-logo-light.svg`](src/assets/brand/baju-logo-light.svg) | Símbolo com lettering à direita para o tema claro, viewport de 416 × 186.  |
| [`baju-logo-dark.svg`](src/assets/brand/baju-logo-dark.svg)   | Símbolo com lettering à direita para o tema escuro, viewport de 416 × 186. |

Na variante clara, o Y do abajur e o lettering usam preenchimento branco suave (`#F3F4F6`) e contorno grafite (`#1F2328`). O Y tem uma silhueta vetorial contínua, compartilhada pelo ícone e pela logo horizontal. O contorno de ambos fica atrás do preenchimento para preservar a espessura das formas em dimensões reduzidas.

Preserve a proporção, os paths e a grafia do lettering ao dimensionar a marca. Se o arquivo for a única identificação do produto, use `alt="Baju"`. Use `alt=""` para imagens decorativas quando a identificação já estiver disponível como texto no mesmo contexto.

O [`index.html`](src/index.html) registra `baju-icon-light.svg` como favicon padrão e declara variantes SVG para `(prefers-color-scheme: light)` e `(prefers-color-scheme: dark)`. A seleção é do navegador, independente da classe de tema da aplicação.

### Fontes e ícones

| Fonte                     | Arquivo e licença                                                                                                                                         | Carregamento e uso                                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Inter                     | [`inter.woff2`](src/assets/fonts/inter/inter.woff2), [SIL Open Font License](src/assets/fonts/inter/OFL.txt)                                              | Estilo normal, pesos variáveis 100–900 e `font-display: swap`. Família padrão da interface.                                    |
| Montserrat                | [`montserrat.woff2`](src/assets/fonts/montserrat/montserrat.woff2), [SIL Open Font License](src/assets/fonts/montserrat/OFL.txt)                          | Estilo normal, pesos variáveis 100–900 e `font-display: swap`. Família de marca para aplicação tipográfica, como `heading-lg`. |
| Material Symbols Outlined | [`material-symbols.woff2`](src/assets/fonts/material-symbols/material-symbols.woff2), [Apache License 2.0](src/assets/fonts/material-symbols/LICENSE.txt) | Estilo normal, peso 400 e `font-display: block`. Subconjunto de doze ligaduras utilizado por `.ds-icon`.                      |

Use os pesos e famílias do catálogo para novos estilos de interface. Para identificar provedores, use os recursos específicos [`google.png`](src/assets/icons/providers/google.png) e [`microsoft.svg`](src/assets/icons/providers/microsoft.svg). O login exibe os arquivos junto aos textos Google e Outlook, com `alt=""` porque os botões já têm nome. As marcas de terceiros seguem as orientações publicadas por seus titulares. [Google](https://developers.google.com/identity/branding-guidelines) · [Microsoft](https://learn.microsoft.com/entra/identity-platform/howto-add-branding-in-apps)

## Responsividade e acessibilidade

- Comece com o fluxo de conteúdo em largura estreita e amplie a composição com `up`. Ajuste a quantidade de colunas quando o conteúdo pedir espaço. Use trilhas como `minmax(0, 1fr)`, `min-inline-size: 0` e quebra de linha quando necessário para acomodar textos longos.
- Prefira `inline-size`, `block-size`, `padding-inline`, `margin-block` e alinhamentos `start` e `end`. Use `rem` e as escalas existentes para tipografia e medidas semânticas. Para uma tela que preencha a altura útil, a composição do login usa `min-block-size: 100vh` como fallback e `min-block-size: 100dvh` em seguida.
- Deixe o conteúdo definir a altura final. Quando a centralização for importante, use `safe center` e mantenha a rolagem natural da página quando o conteúdo superar a viewport. Corrija a origem do overflow e teste com zoom, textos maiores, janela móvel baixa e mensagens longas. O recorte do SVG decorativo e o de um rótulo visualmente oculto têm finalidades específicas.
- Use elementos nativos para ações e navegação, mantenha a ordem de foco coerente com a leitura e preserve o contorno de foco. Use `disabled` para controles nativos indisponíveis e comunique o estado na interface. `aria-disabled` descreve o estado a tecnologias assistivas.
- Verifique contraste de texto, bordas informativas e foco nos dois temas. Use rótulos associados, mensagens que expliquem como corrigir erros e atributos `aria-invalid` e `aria-describedby` nos campos correspondentes. Use regiões de anúncio quando o conteúdo mudar após uma ação. Evite depender só de cor ou do placeholder.
- Use `reduced-motion` para apresentar o estado compreensível da interface sem deslocamentos ou pulsos. O login apresenta a arte estática quando essa preferência está ativa.

## Login como referência

O [contêiner de autenticação](src/app/modules/auth/containers/auth.container.html) trata a arte como decoração e usa a infraestrutura compartilhada para controles e superfície. A partir de `lg` (1024 px), a [grade](src/app/modules/auth/containers/auth.container.scss) divide a área em trilhas `52fr` e `48fr`. Abaixo de `lg` a arte e o painel usam a mesma célula, com o card sobre a atmosfera. O painel usa centralização segura e padding lateral de `--spacing-4`, ampliado para `--spacing-8` a partir de `sm`. O card ocupa até 510 px e cresce com o conteúdo. Algumas separações aumentam quando a viewport tem pelo menos 800 px de altura.

A marca visível segue o tema da aplicação pelos seletores de contexto, com a imagem escura em superfície do tema escuro. O cabeçalho centraliza a marca em uma área de 67 px de altura. Usa somente o símbolo a partir de 1024 px e a logo horizontal abaixo desse limite. Os arquivos de cada versão preservam suas proporções. O título usa `text` em `--font-size-2xl` e a descrição usa `caption`.

O [formulário](src/app/modules/auth/components/login-form/login-form.component.html) usa `app-input` compacto com rótulos visualmente ocultos, `mail` e `lock`, preenchimento automático e controle de visibilidade da senha. O e-mail usa `required` e `emailValidator`, como no cadastro. A senha usa apenas `required` e aceita qualquer valor não vazio, inclusive espaços. Mensagens individuais aparecem para campos inválidos e tocados. A mensagem de autenticação aparece entre a recuperação de senha e o botão Entrar, alinhada ao início do formulário, com `role="alert"`. A região de status anuncia o envio. Entrar usa Primary e `compact`, com bloqueio durante o envio ou quando o grupo está inválido. Os botões Google e Outlook usam compact, outline, preview e `disabled`. A recuperação usa `.ds-link` com `aria-disabled="true"`.

O [cadastro](src/app/modules/auth/components/register-form/register-form.component.html) reutiliza o card e os controles compactos, com o ícone `person` para o nome e `lock` para senha e confirmação. A lista de requisitos da senha mantém o mínimo de oito caracteres e usa `--font-size-xs`, indicadores de conclusão em `--color-success` e contagem atualizada durante a digitação. Nome, e-mail e confirmação de senha apresentam mensagens de erro após a interação com o campo. A confirmação exige valor idêntico ao da senha. Um botão nativo com `.ds-link` alterna os formulários e fica desabilitado durante o envio.

### Arte e animação

O [SVG inline](src/app/modules/auth/components/login-art/login-art.component.html) é decorativo (`aria-hidden="true"`) e não intercepta interação. O fundo radial vai de `#292f37` a `#15191e`, sobre o grafite da marca. Três filamentos azuis finos usam duas cópias da mesma geometria periódica para repetir o deslocamento horizontal. A elipse ambiental tem centro `(320, 150)`, raios `280 × 330` e gradiente neutro que termina transparente. A cena de marca usa o símbolo em escala de 85% e lettering em paths SVG. A projeção azul usa gradiente e brilho junto à cúpula. A formação ocorre uma vez por montagem da cena. Os [estilos da arte](src/app/modules/auth/components/login-art/login-art.component.scss) mantêm a geometria e a timeline no componente.

| Início  | Duração        | Efeito atual                                                                                                                                                          |
| ------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 ms    | 20 s por ciclo | Filamentos deslocam-se 640 unidades para a direita, com interpolação linear e repetição contínua.                                                                     |
| 150 ms  | 1350 ms        | Cúpula branca e fio descem a partir de `translateY(-330px)`, com desaceleração.                                                                                       |
| 1650 ms | 820 ms         | Check azul aparece pelo deslocamento do traço de 1 para 0.                                                                                                            |
| 2420 ms | 550 ms         | Fio perde opacidade de 1 para 0.                                                                                                                                      |
| 2500 ms | 650 ms         | Luz azul sobe de 0 para 0,9, baixa para 0,45 e termina em 1.                                                                                                          |
| 3150 ms | 550 ms         | Cúpula vira grafite com contorno neutro 700. O check passa de azul para branco suave (neutro 100). A elipse ambiental chega a 16%.                                    |
| 3350 ms | 320 ms         | Traço desenha a extensão vertical branca.                                                                                                                             |
| 3500 ms | 360 ms         | A base horizontal branca de cantos arredondados é revelada da esquerda para a direita.                                                                                                                         |
| 3350 ms | 750 ms         | Lettering entra com opacidade e recuo horizontal inicial de 22 unidades. O símbolo desliza para a esquerda a partir de `translateX(101.75px)` até a composição final. |
| 4100 ms | 6 s por ciclo  | Luz pulsa suavemente, com opacidade de 0,86 na metade do ciclo.                                                                                                       |

Abaixo de `lg`, a cena do símbolo e do lettering fica oculta. A atmosfera mantém os filamentos e a elipse já em 16%. Com movimento reduzido, os filamentos e a elipse ficam estáticos, assim como a marca em sua posição final quando a cena está visível. O formulário permanece disponível durante a animação.
