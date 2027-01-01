# AGENTS.md — Baju Web

Referência oficial de implementação e manutenção para agentes que atuam no frontend Angular do Baju. Aplica-se ao repositório `baju-web`, respeitando instruções mais específicas nos diretórios subordinados.

## 1. Diretrizes obrigatórias

Cada implementação deve parecer parte natural do código existente, como se tivesse sido escrita pelo mesmo desenvolvedor. Preserve arquitetura, nomenclatura, estilo de código, documentação e identidade visual.

- Leia o código relacionado à tarefa e utilize implementações equivalentes como referência. Inspecione também instruções locais aplicáveis.
- Respeite a separação de responsabilidades. Implemente somente o escopo solicitado, sem migrações, refatorações ou atualizações de dependências não autorizadas.
- Priorize simplicidade, legibilidade, segurança de tipos e manutenção. Não crie abstrações especulativas nem mecanismos paralelos aos existentes.
- Preserve alterações locais do desenvolvedor. Não descarte trabalho, execute operações Git destrutivas ou publique alterações sem autorização.
- Mantenha identificadores em inglês e documentação autoral em português brasileiro (PT-BR).
- As páginas devem se adaptar ao Design System global, sem criar identidades visuais isoladas.
- Investigue a causa de defeitos antes de corrigi-los. Não esconda sintomas com soluções artificiais.
- Valide as alterações e informe resultados reais, limitações e bloqueios.

Confira árvore, assinaturas e contratos reais. Os exemplos são referências, não instruções para criar arquivos ou estruturas inexistentes.

## 2. Contexto e infraestrutura

Baju combina uma rede social profissional e um marketplace de serviços. A evolução prevista inclui perfis, publicações, descoberta de prestadores, solicitações, orçamentos, agendamentos e mensagens. Não implemente esses módulos antecipadamente.

| Elemento | Padrão |
| --- | --- |
| Repositório frontend | `baju-web` |
| Frontend | Angular, TypeScript, HTML e SCSS |
| Componentização e navegação | Standalone, Angular Router e lazy loading |
| Formulários | Reactive Forms |
| Comunicação HTTP | `HttpClient` e RxJS |
| Estilos | Sass, tokens e temas globais |
| Idioma | Código em inglês, documentação em PT-BR |

Consulte `package.json`, lockfile, `angular.json` e configurações reais para determinar versões, scripts, runner de testes, assets e ferramentas. Não presuma versões ou infraestrutura de publicação.

Registre a inicialização do `ThemeService` em `app.config.ts` por meio de `provideAppInitializer`. Utilize `data-theme` como mecanismo principal de seleção do tema e preserve a classe `.dark` apenas como mecanismo de compatibilidade.

## 3. Arquitetura e organização de diretórios

Arquitetura pragmática em camadas, com organização por contexto funcional. `src/app/` contém quatro diretórios principais: `core/`, `data/`, `modules/` e `shared/`. A apresentação e a coordenação de operações específicas pertencem aos respectivos módulos; a infraestrutura global e o acesso a dados permanecem separados.

Não crie uma camada horizontal `application/` nem outra camada equivalente para concentrar handlers ou models de todas as funcionalidades. A estrutura de cada módulo deve refletir suas necessidades reais, sem exigir o mesmo número de diretórios ou arquivos em todos os contextos.

Árvore de referência (nomes de arquivos e subpastas podem variar conforme o código real):

```text
baju-web/
├── AGENTS.md
├── angular.json, package.json, package-lock.json
└── src/
    ├── main.ts, index.html, styles.scss
    ├── environments/            # Configuração de ambientes e file replacements
    ├── app/
    │   ├── app.config.ts, app.routes.ts, app.component.ts
    │   ├── core/                 # Infraestrutura transversal
    │   │   └── models/
    │   │       └── auth-session.model.ts
    │   ├── data/auth/
    │   │   ├── dtos/
    │   │   ├── auth.service.ts
    │   │   └── auth.repository.ts
    │   ├── modules/auth/
    │   │   ├── auth.routes.ts
    │   │   ├── components/
    │   │   │   ├── login-art/
    │   │   │   ├── login-form/
    │   │   │   └── register-form/
    │   │   ├── handlers/
    │   │   │   ├── login.handler.ts
    │   │   │   └── register.handler.ts
    │   │   ├── models/
    │   │   │   ├── login-credentials.model.ts
    │   │   │   └── register-credentials.model.ts
    │   │   └── containers/      # .container.ts, .container.html, .container.scss
    │   └── shared/
    │       ├── components/input/
    │       └── validators/
    │           └── validation-patterns.ts
    ├── assets/                   # Conforme angular.json
    └── styles/
        ├── tokens/               # _tokens.scss, _themes.scss
        ├── mixins/               # Layout, tipografia, responsividade, acessibilidade
        ├── components/           # _buttons.scss, _inputs.scss, _cards.scss, _links.scss
        ├── _fonts.scss
        ├── _reset.scss
        └── _index.scss
```

### 3.1. `modules/` — funcionalidades, apresentação e coordenação

Agrupa páginas, componentes específicos, rotas e recursos de processamento por contexto funcional. As páginas compõem a interface; os componentes responsáveis pelos formulários coordenam seus controles, eventos, estados visuais, mensagens e submissões. Operações simples podem consumir diretamente um repository; operações que exigem coordenação devem utilizar o handler existente. Não realize HTTP diretamente na UI nem ignore um handler que encapsule efeitos ou etapas necessários ao fluxo.

Recursos específicos de um módulo permanecem próximos aos consumidores. Não os transfira para `core` ou `shared` apenas para diminuir o tamanho dos diretórios ou antecipar uma reutilização hipotética.

### 3.2. Organização interna dos módulos

Os diretórios abaixo são possibilidades de organização, não uma estrutura obrigatória a ser reproduzida em todos os módulos.

| Diretório | Responsabilidade e critério de criação |
| --- | --- |
| `containers/` | Componentes que compartilham a estrutura visual entre rotas filhas, como o de autenticação. |
| `pages/` | Páginas e pontos de entrada associados às rotas da funcionalidade. |
| `components/` | Componentes visuais específicos do módulo. |
| `handlers/` | Coordenação de operações com processamento ou efeitos relevantes que devem permanecer independentes da apresentação. |
| `models/` | Contratos internos e modelos utilizados no contexto da funcionalidade. |
| `forms/` | Definições de formulários cuja complexidade ou reutilização efetiva justifique extração. |
| `services/` | Serviços específicos da funcionalidade com responsabilidade própria, quando necessários. |

Não crie pastas vazias, arquivos de encaminhamento ou separações apenas para cumprir uma estrutura. Mantenha implementações simples nos componentes responsáveis. Não introduza uma arquitetura paralela de `use-cases`, commands, mediators ou facades.

**Handlers.** Crie um handler quando a operação exigir coordenação de serviços ou repositories, transformação significativa de dados, execução ordenada de etapas, tratamento de efeitos colaterais ou reutilização de um fluxo. Não crie um handler cuja única finalidade seja repassar uma chamada ao repository. Handlers não manipulam DOM, estilos ou controles de formulário; recebem dados e retornam resultados conforme o fluxo existente. O `LoginHandler`, em `modules/auth/handlers/`, coordena a autenticação e o estabelecimento da sessão pelo serviço global, justificando sua existência.

**Models.** O `LoginCredentialsModel` pertence a `modules/auth/models/`, pois representa dados internos do fluxo de login. Models de infraestrutura global, como `AuthSessionModel`, pertencem a `core/`, próximos aos serviços que os utilizam. DTOs de transporte permanecem em `data/`. Não permita que `data`, `core` ou `shared` dependam de modelos privados de um módulo; mapeie os dados na fronteira adequada.

**Formulários.** O componente de formulário de login contém a criação do Reactive Forms, os controles, os validators, a apresentação de erros e a submissão. Não mantenha `modules/auth/forms/` para uma definição simples e de uso exclusivo. Em outras funcionalidades, extraia um formulário somente quando houver complexidade ou reutilização concreta; a decisão não deve ser baseada apenas no número de linhas.

### 3.3. `data/` — acesso a dados

- DTO: contrato de transporte; preserve nomes e tipos definidos pela API.
- Repository concreto: expõe operações de dados para a aplicação e delega transporte ao API service.
- API service: concentra endpoints, métodos HTTP e opções de comunicação.
- Mapeamento: realize na fronteira que conhece os dois formatos, sem classes mapper desnecessárias.

Não crie interfaces para todos os repositories por padrão. Utilize interfaces ou `InjectionToken` somente quando houver necessidade concreta. Mantenha estado visual e validações de formulário nas páginas. Mantenha a navegação fora desta camada, inclusive no encerramento da sessão.

### 3.4. `core/` — infraestrutura transversal

Centraliza recursos globais, como HTTP, sessão, interceptors, guards e temas, conforme estrutura real. Inclui models que representam contratos ou estados da infraestrutura transversal, como `AuthSessionModel`, mantido próximo ao gerenciamento de sessão (por exemplo, `core/models/auth-session.model.ts`).

Não utilize `core` como depósito de funcionalidades específicas. Serviços globais não dependem de páginas, handlers ou models privados de `modules/`. O módulo de autenticação pode consumir o serviço de sessão, mas o serviço não deve depender do módulo de autenticação.

### 3.5. `shared/` — recursos independentes

Contém componentes genéricos, validators e utilitários efetivamente reutilizáveis, sem dependência de módulos de negócio. Não mova código para `shared` apenas por possível reutilização futura.

### 3.6. Fluxo de dependências

```text
Operação simples:
Usuário → Page / Component (modules) → Repository (data)
        → API service (data) → HttpClient → API

Operação coordenada:
Usuário → Page / Component (modules) → Handler (mesmo módulo)
        → Repository (data) → API service (data) → HttpClient → API

Efeito de sessão no login:
LoginHandler (modules/auth) → Serviço de sessão (core)
```

A resposta percorre o caminho inverso; no login, o handler também coordena a atualização da sessão antes de disponibilizar o resultado ao consumidor. A página apresenta os estados dos handlers de login e cadastro.

`core` oferece infraestrutura e `shared` recursos independentes; nenhum deles deve depender de módulos específicos. `data` não depende de `modules` e não assume responsabilidades visuais. Evite dependências circulares (inclusive entre `core` e `data`) e acesso direto da UI ao transporte. A separação por camadas é pragmática: não imponha uma nova organização de Clean Architecture ou inversão de dependências apenas por aderência teórica.

## 4. Padrões de projeto e Clean Code

| Princípio/padrão | Aplicação |
| --- | --- |
| SRP e SOLID | Responsabilidades coesas e dependências claras, sem multiplicar interfaces por padrão. |
| KISS e YAGNI | Solução direta, sem antecipar necessidades futuras. |
| DRY | Reutilize comportamentos equivalentes, não meras semelhanças. |
| Dependency Injection | Injete dependências pelo Angular; não instancie serviços manualmente. |
| Repository | Centralize acesso a dados por contexto. |
| Handler | Coordene uma operação relevante dentro de seu módulo; utilize apenas quando houver responsabilidade concreta. |
| DTO e Model | Separe transporte de modelos internos quando houver responsabilidades distintas. |
| Observer | Observables e RxJS nos fluxos assíncronos existentes. |
| ControlValueAccessor | Integração de controles compartilhados ao Angular Forms. |

- Prefira nomes que expressem intenção (`isLoading`, `expiresAtUtc`, `authenticate`), funções coesas e guard clauses quando melhorarem a leitura.
- Tipagem explícita em contratos e fronteiras; inferência quando evidente. Evite `any`, casts forçados, non-null assertions e supressões de TypeScript. Use `unknown` e estreitamento para dados externos quando necessário.
- Utilize `const` por padrão, `let` quando houver reatribuição e `readonly` em dependências e referências estáveis.
- Não introduza herança, classes base, event buses, singletons manuais ou gerenciadores de estado sem necessidade demonstrada.
- Não silencie erros nem transforme falhas em sucessos. Evite subscriptions aninhadas; componha Observables e controle o ciclo de vida das inscrições.
- Não faça `subscribe()` em repositories/API services apenas para executar uma operação que deveria retornar um Observable. Preserve semântica de cancelamento, ordem e concorrência dos operadores RxJS.

## 5. Convenções de código e nomenclatura

Siga o formatador configurado (referência: dois espaços, aspas simples em TypeScript, sem tabs). Não reformate arquivos alheios à tarefa.

| Elemento | Padrão/exemplo |
| --- | --- |
| Classes, interfaces, tipos | PascalCase: `LoginHandler` |
| Variáveis, propriedades e métodos | camelCase: `authRepository`, `authenticate` |
| Constantes de rotas | `AUTH_ROUTES`, conforme convenção existente |
| Arquivos e diretórios | kebab-case: `login.handler.ts` |
| DTOs e models | `LoginRequestDTO`, `LoginCredentialsModel` |
| Serviços e repositories | `AuthService`, `AuthRepository` |
| Páginas | `home.page.ts`, `HomePageComponent` |
| Contêineres | `auth.container.ts`, `AuthContainerComponent` |
| Componentes | `input.component.ts`, `.html`, `.scss` |
| Testes | `validation-patterns.spec.ts` |
| Classes CSS | `.login-panel`, `.ds-button--compact` |

Preserve aliases e nomes existentes. Utilize `import type` para tipos quando compatível; tokens de DI precisam existir em runtime.

### 5.1. Nomes e intenção

Nomeie a entidade pelo papel que desempenha. Use substantivos para dados, verbos para ações e perguntas de resposta booleana para condições. Por exemplo, `isRevoking` indica uma operação em andamento e `canSubmit` expressa permissão. Evite nomes como `flag`, `obj` e `processData` quando ocultarem essa diferença. Use `onLoginRequested` para receber o evento da interface e `authenticate` para executar a operação. Preserve a terminologia já adotada no módulo.

### 5.2. Imports e dependências

Agrupe primeiro Angular, depois RxJS e demais bibliotecas. Separe os imports locais com uma linha em branco. Organize os caminhos locais do escopo mais amplo até os arquivos vizinhos e ordene caminhos equivalentes alfabeticamente. Mantenha imports com efeitos colaterais na ordem necessária. Elimine símbolos sem uso e evite importar o mesmo módulo duas vezes.

```typescript
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { exhaustMap, Subject, type Observable } from 'rxjs';

import { LoginHandler } from '../../handlers/login.handler';
import type { LoginCredentialsModel } from '../../models/login-credentials.model';
```

Use `type` para contratos apagados na compilação. Em `inject(Router)`, o token precisa existir em execução. Preserve o estilo de injeção usado na classe. Em construtores, declare cada dependência em sua própria linha com `private readonly` quando o uso for interno. Evite injetar o mesmo serviço no construtor e em um campo.

### 5.3. Classes, blocos e formatação

Declare constantes compartilhadas junto aos imports, antes do JSDoc da classe. Dentro da classe, agrupe dependências injetadas, estado privado, contratos públicos de leitura, construtor, métodos de ciclo de vida, ações públicas e auxiliares privados. Respeite a ordem de inicialização dos campos. Coloque o estado gravável antes de qualquer leitura derivada. Deixe o construtor responsável pela inicialização necessária à instância.

Use dois espaços por nível, uma instrução por linha, aspas simples e ponto e vírgula em TypeScript. Separe por uma linha vazia a preparação dos dados, as saídas antecipadas e a operação principal. Não intercale linhas vazias entre argumentos ou operadores de uma mesma sequência curta. Quebre listas extensas após a abertura, alinhe os itens e feche no nível da chamada. Aplique o formatador apenas aos arquivos envolvidos.

```typescript
// Inadequado por misturar validação e efeito e duplicar a leitura.
if (this.session() && this.session() === 'authenticated') { this.loadProfile(); }

// Preferível dentro de um método dedicado à carga.
if (this.session() !== 'authenticated') {
  return;
}

this.loadProfile();
```

Extraia um método quando ele nomear uma decisão relevante, reduzir aninhamento complexo ou reunir comportamento repetido. Evite delegações que apenas renomeiam uma chamada sem definir um contrato de camada. Não crie um serviço para cada etapa de uma operação.

### 5.4. Signals, Subjects e Observables

Use `$` ao final de **toda variável ou propriedade que armazena um Observable**, inclusive local, privada ou opcional. Métodos mantêm o verbo sem sufixo, mesmo quando retornam Observable. Um Subject representa uma fonte imperativa de eventos e fica sem sufixo. Exponha sua visão de leitura com `asObservable()` quando houver consumidores externos. Signals graváveis, de leitura e derivados, valores emitidos, Promises e Subscriptions ficam sem `$`.

```typescript
/** Mantém a confirmação de acesso e publica o encerramento da sessão. */
@Injectable({ providedIn: 'root' })
export class SessionExample {
  /** Restringe a alteração do estado à própria classe. */
  private readonly authenticated = signal(false);

  /** Recebe o evento após a atualização do estado. */
  private readonly sessionEnded = new Subject<void>();

  /** Permite consultar o acesso atual na interface. */
  readonly isAuthenticated = this.authenticated.asReadonly();

  /** Permite interromper chamadas ainda pendentes. */
  readonly sessionEnded$ = this.sessionEnded.asObservable();

  /** Invalida o acesso antes de notificar os consumidores. */
  clearSession(): void {
    this.authenticated.set(false);
    this.sessionEnded.next();
  }
}
```

Evite `isAuthenticated$` para um Signal ou `sessionEnded$` para o próprio Subject. Leia um Signal com `()`. Testar a referência a um Observable em um `if` apenas verifica se o objeto existe. Use `computed` para derivar valores e `effect` para efeitos externos, como navegação. Não espelhe o mesmo estado em dois mecanismos reativos.

### 5.5. Composição RxJS

**Formatação obrigatória de `.pipe()`**

Em requisições, mantenha a chamada na linha do `return` e coloque `.pipe(` na linha seguinte, alinhado com o `return`. Nos demais encadeamentos, inicie `.pipe(` em uma nova linha, com dois espaços de recuo em relação à instrução inicial. Alinhe as chamadas encadeadas no mesmo nível. Coloque cada operador em uma linha própria, com dois espaços de recuo em relação a `.pipe(`. Termine cada operador com vírgula, inclusive o último. Feche a chamada em uma linha separada, alinhada com `.pipe(`. Aplique a regra também a fluxos internos e chamadas com um único operador. Após usar o formatador, confira se essas quebras foram preservadas.

```typescript
return this.repository.session()
.pipe(
  takeLast(1),
  tap(() => this.session.setSession()),
  catchError(() => EMPTY),
);
```

```typescript
return this.authRepository.login(credentials)
.pipe(
  tap(() => this.authSession.setSession()),
);
```

Escolha o operador pelo comportamento esperado durante a concorrência. Use `exhaustMap` para ignorar cliques durante uma operação completa, `switchMap` quando uma emissão substitui o trabalho anterior, `concatMap` para preservar a fila e `mergeMap` para tarefas independentes que podem ocorrer em paralelo. No login, a preparação do CSRF emite uma vez e o `switchMap` inicia a etapa dependente.

```typescript
// Inadequado porque cada clique abre uma inscrição concorrente.
this.loginRequests.subscribe((credentials) => {
  this.loginHandler.authenticate(credentials).subscribe();
});

// O formulário limita os envios e o handler trata os efeitos da operação.
this.loginRequests
  .pipe(
    exhaustMap((credentials) => this.loginHandler.login(credentials)),
    takeUntilDestroyed(),
  )
  .subscribe();
```

Mantenha os operadores em ordem de execução. Use `tap` para efeitos que dependem do sucesso e `finalize` para limpeza também em erro ou cancelamento. Não converta falhas em sucesso. Use `EMPTY` apenas se o consumidor puder concluir sem valor e a falha já tiver tratamento definido. Ao propagar erros, preserve o erro original.

Retorne o fluxo de serviços e repositories. Faça a inscrição na fronteira que consome o resultado. Posicione `takeUntilDestroyed()` após os operadores que abrem fluxos internos para encerrá-los junto com a página. Fora do contexto de injeção, passe o `DestroyRef` explicitamente. Para requisições compartilhadas, defina quem cancela a origem e quando a referência é liberada.

## 6. Esqueletos de código de referência

Esqueletos ilustrativos: adapte imports e assinaturas ao código real. Não substitua implementações ou contratos existentes com base nestes exemplos.

### 6.1. DTO de transporte e model do módulo

```typescript
// data/auth/dtos/login-request.dto.ts
/** Representa as credenciais enviadas ao endpoint de autenticação. */
export interface LoginRequestDTO {
  /** Endereço de e-mail utilizado pela API para identificar a conta. */
  email: string;
  /** Senha informada para a validação das credenciais. */
  password: string;
}
```

```typescript
// modules/auth/models/login-credentials.model.ts
/**
 * Representa as credenciais informadas no formulário de login.
 *
 * Utilizado pelo fluxo de autenticação do módulo sem acoplar
 * o formulário ao contrato de transporte da API.
 */
export interface LoginCredentialsModel {
  email: string;
  password: string;
}
```

### 6.2. API service

Consulte [AuthService](src/app/data/auth/auth.service.ts). O serviço concentra os endpoints de sessão, cadastro, login, renovação e logout. Monte URLs a partir de `environment.apiBaseUrl`. O interceptor restringe credenciais e o cabeçalho XSRF à origem e ao caminho da API.

### 6.3. Repository

Consulte [AuthRepository](src/app/data/auth/auth.repository.ts). Mantenha uma única instância global para compartilhar a renovação entre o inicializador e as rotas. O repository prepara o CSRF antes do cadastro e novamente antes do login.

### 6.4. Handler de uma funcionalidade

Consulte o [LoginHandler](src/app/modules/auth/handlers/login.handler.ts). O handler envia as credenciais ao repository e confirma a sessão em AuthSession quando o login termina com sucesso. Preserve os erros das duas etapas.

Para operações simples de outros módulos que não exigem coordenação, o componente pode chamar o método do repository diretamente. Não introduza um handler intermediário apenas para reproduzir o exemplo de login.

### 6.5. Rotas e escopo dos providers

As [rotas de autenticação](src/app/modules/auth/auth.routes.ts) são carregadas sob demanda pelas [rotas globais](src/app/app.routes.ts). O contêiner compartilhado fornece os handlers e exibe no `RouterOutlet` o formulário de `/login` ou `/cadastro`. O `loginGuard` impede o acesso de usuários já autenticados às duas rotas filhas.

Prefira providers no escopo necessário. Não registre outra instância de um serviço global de sessão na página. Preserve guards, redirects e providers reais.

## 7. Autenticação, sessão e HTTP

O inicializador aguarda a consulta de sessão. Uma confirmação HTTP 204 permite chamar `setSession()`. Preservar `unverified` em falhas transitórias mantém o aviso da aplicação sem antecipar uma decisão de acesso.

- O `AuthService` executa HTTP. O `AuthRepository` coordena as operações e não injeta o Router. O contêiner fornece `LoginHandler` e `RegisterHandler`. Cada formulário usa `exhaustMap` para ignorar envios repetidos. O `LoginHandler` confirma o acesso e navega após o login. O `RegisterHandler` solicita o cadastro e aciona o login somente após a criação da conta. Se o login automático falhar, apresenta a entrada manual com a confirmação da criação.
- Preserve cookies HttpOnly, CORS e a configuração XSRF do HttpClient. Não leia cookies HttpOnly via JavaScript nem grave tokens em storage, logs ou URLs. Compare a origem e o caminho da URL resolvida com a base configurada antes de usar credenciais. Em escritas para a API, use `HttpXsrfTokenExtractor` também entre origens distintas, pois o interceptor nativo só inclui o cabeçalho na mesma origem. Exclua pré-CSRF, cadastro, login e refresh da recuperação automática.
- Antes de enviar uma chamada protegida, capture `const renewed = authSession.sessionRenewed();`. O contrato exige `code: ErrorCode | null`. Apenas 401 com `ACCESS_TOKEN_INVALID` permite repetir a chamada. Um código nulo não identifica uma credencial inválida. Se o símbolo mudou, repita diretamente. Se permanece igual, aguarde o refresh compartilhado. Encaminhe a repetição por `next` uma única vez, sem reinscrever o tratamento do erro.
- No repository global, mantenha `refreshInFlight$` durante a operação. Use `shareReplay({ bufferSize: 1, refCount: false })` para compartilhar a resposta mesmo se um consumidor desistir. Aplique `takeUntil(sessionEnded$)` e `finalize` antes do compartilhamento para cancelar a origem ao encerrar a sessão e liberar a referência uma única vez. Chame `renewSession()` apenas no sucesso.
- Na renovação, apenas 401 com `REFRESH_TOKEN_INVALID` encerra a sessão. Na revogação, preserve a renovação e a repetição pelo interceptor. Em `revoke()`, trate qualquer HTTP 401 recebido como sucesso, com ou sem código. Propague os demais erros sem limpar a sessão. Mantenha `takeLast(1)` antes de `clearSession()` para aguardar a conclusão e preservar o cancelamento sem emissão.
- O `AuthSession` mantém o estado e notifica cancelamentos. Os guards decidem a entrada nas rotas. O efeito do `AppComponent` aguarda o fim da navegação e redireciona somente em `unauthenticated` quando a rota ativa ou um ancestral usa `authGuard`. Preserve as rotas públicas. Não replique essa decisão nas páginas.

## 8. Angular, formulários e componentes compartilhados

**Indentação de interpolações em templates**

Quando a interpolação for o conteúdo do elemento, mantenha a abertura da tag em uma linha, a interpolação completa em outra com dois espaços de recuo e o fechamento alinhado à abertura. Mantenha as chaves duplas junto da expressão, com um espaço interno de cada lado. Confira o resultado após a formatação automática.

```html
<span aria-live="polite">
  {{ loading() ? 'Carregando…' : 'Tentar novamente' }}
</span>
```

Utilize componentes standalone, templates e SCSS separados. Preserve DI, signals, Observables e detecção de mudanças conforme padrão local. Não migre APIs por preferência pessoal.

O consumidor possui os `FormControl`, validators, mensagens, condições de erro e submissão; o input cuida da apresentação e interação. A definição do formulário de login permanece no componente de formulário do módulo `auth`, não em uma pasta `forms/` separada. Não extraia a configuração simples do Reactive Forms apenas para diminuir o tamanho do componente.

Exemplo parcial de configuração no componente de formulário (adapte ao tipo e aos validators já existentes):

```typescript
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { emailValidator } from '../../../../shared/validators/validation-patterns';

// Propriedade do componente de formulário de login.
/**
 * Reúne as credenciais e as regras de validação do formulário de login.
 * Utilizado para controlar a submissão e a apresentação dos erros na interface.
 */
readonly loginForm = new FormGroup({
  email: new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, emailValidator],
  }),
  password: new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  }),
});
```

O trecho não define os requisitos completos de senha, loading ou mensagens. Preserve todos os validators, os valores iniciais, a estratégia de atualização e o fluxo de submissão reais. O componente delega a autenticação ao `LoginHandler` e não manipula cookies nem implementa gerenciamento de sessão.

O input compartilhado suporta `text` (padrão), `email` e `password`; ícone esquerdo opcional e independente do tipo, sem reservar espaço quando ausente. Eye/EyeOff só existe para o tipo configurado `password`, mesmo com a senha visível. O botão usa `type="button"`, teclado e disabled. Não antecipe select, textarea ou máscaras.

CVA propaga valor/touched e recebe atualizações programáticas e disabled. Não crie FormControl interno redundante. Preserve `updateOn`, reset e autocomplete; use labels acessíveis, IDs únicos, `aria-invalid` e `aria-describedby` no input interno.

Exemplo parcial de integração CVA (não substitui o componente completo):

```typescript
/**
 * Sincroniza o valor apresentado com uma atualização do Angular Forms.
 *
 * Não propaga a alteração de volta ao formulário, pois a atualização
 * foi iniciada pelo controle consumidor.
 *
 * @param value - Valor fornecido pelo controle de formulário.
 */
writeValue(value: string | null): void {
  this.value = value ?? '';
}

/**
 * Registra o callback utilizado para comunicar alterações do usuário
 * ao controle de formulário associado.
 *
 * @param onChange - Callback fornecido pelo Angular Forms.
 */
registerOnChange(onChange: (value: string) => void): void {
  this.onChange = onChange;
}
```

Use `NG_VALUE_ACCESSOR`, `registerOnChange`, `registerOnTouched` e `setDisabledState`. Chame onChange somente na interação do usuário, não em `writeValue`; considere a perda de foco do controle composto para touched.

Exemplo de composição no template do componente de formulário de login (API ilustrativa; confira o componente real):

```html
<form [formGroup]="loginForm" (ngSubmit)="submit()">
  <app-input type="email" label="E-mail" autocomplete="email" formControlName="email" />
  <app-input type="password" label="Senha" autocomplete="current-password" formControlName="password" />
  <button app-button variant="primary" compact type="submit" [disabled]="loginForm.invalid">
    Entrar
  </button>
</form>
```

O exemplo omite ícones, erros e loading por concisão; preserve esses recursos no código real.

O validador de e-mail e as expressões regulares de nome, senha e e-mail ficam em [validation-patterns.ts](src/app/shared/validators/validation-patterns.ts).

### 8.1. Validator de e-mail

Mantenha os validadores em `shared/validators`, independentes dos componentes. No login e no cadastro, remova espaços externos do e-mail antes da validação e do envio. Use `Validators.required` e `emailValidator`. Mantenha `EMAIL_PATTERN` igual ao padrão da API, com até 254 caracteres ASCII e extensão de pelo menos duas letras. Aceite `teste@c1.com` e `teste@empresa.com.br`. Rejeite `teste@empresa`, `teste@empresa.c` e `teste@@empresa.com`. Não consulte DNS. O tipo visual do input não instala validadores.

## 9. Design System e identidade visual

Consulte o [manual do Design System](DESIGN-SYSTEM.md) antes de implementar ou modificar páginas e componentes. Verifique tokens, mixins, classes, variantes, componentes Angular compartilhados e recursos oficiais de marca. Componha novas interfaces com os recursos existentes.

- O Design System centraliza cores e tokens semânticos, tipografia, bordas, raios, sombras, elevação, transições, estados de interação, variantes e estilos reutilizáveis. Fornece as dimensões padrão dos controles.
- Os estilos de componentes definem sua estrutura interna, alinhamento, distribuição, espaçamentos, dimensões próprias e adaptações responsivas internas. Os estilos de páginas definem posicionamento, composição, dimensões contextuais, espaçamentos externos e responsividade da página.
- Ajuste dimensões contextuais, como a largura de um botão, no consumidor. Mantenha suas cores, sombras, bordas e raios no Design System. Avalie primeiro a inclusão de uma nova necessidade visual no sistema. Reserve estilos visuais locais para situações específicas em que os recursos compartilhados não se aplicam.

- Consuma os tokens semânticos globais para papéis visuais dependentes do tema. Páginas e componentes devem herdar naturalmente o tema da aplicação. Utilize `data-theme` localmente somente quando houver necessidade intencional de isolar um contexto visual. Não sobrescreva tokens semânticos nos consumidores.
- A reutilização vale para todas as categorias de tokens, incluindo cores, tipografia, espaçamentos, dimensões, bordas, raios, sombras, durações, curvas, movimento, opacidade, breakpoints e níveis de sobreposição.
- Antes de criar um token, verifique se a escala e os recursos atuais atendem à necessidade e justifique o uso genérico e reutilizável. Evite diferenças insignificantes, tamanhos intermediários, aliases redundantes e tokens por página, módulo ou componente. Preserve os valores globais quando a necessidade for local.
- Declare novas primitivas na categoria correspondente de [`_tokens.scss`](src/styles/tokens/_tokens.scss), com nome genérico. Quando houver dependência de tema, estabeleça os mapeamentos no claro e no escuro em [`_themes.scss`](src/styles/tokens/_themes.scss). Avalie o impacto em consumidores e estados. Registre no manual o valor, o uso e a justificativa.
- Mantenha valores estruturais particulares no consumidor, como largura máxima, proporção de painéis, dimensões da marca e geometria artística. Crie variantes ou componentes compartilhados quando houver uma necessidade concreta de reutilização.
- Importe os mixins com `@use 'styles/index' as ds;` e preserve a exposição por `@forward`. O índice Sass deve permanecer livre de CSS global. Emita as propriedades CSS no stylesheet global por `emit-custom-properties` e mantenha o mapa de breakpoints disponível aos mixins.
- Use o componente compartilhado `button[app-button]` para botões do Design System. Reserve a combinação `outline` e `preview` em um botão nativamente desabilitado para opções indisponíveis com a apresentação prevista no manual.
- Prefira composição mobile-first, tipografia relativa, propriedades lógicas, foco visível e feedback acessível nos dois temas.

## 10. Login, marca e responsividade

Preserve arte grafite com iluminação e filamentos coloridos e formulário estático, disponível desde o carregamento. Use assets oficiais Baju light/dark. Em desktop (>= 1024px), mantenha arte à esquerda e formulário à direita (aprox. 52/48), com ícone no formulário; abaixo de 1024px, exiba logo completa e reutilize a arte ambiental no fundo, sem segunda marca atrás do card.

Não restaure os feixes luminosos removidos nem o botão de pausa. Preserve a composição artística, as animações documentadas no Design System e o suporte a `prefers-reduced-motion`. Não introduza bibliotecas de animação desnecessárias.

O card deve caber na altura útil do notebook 1366 × 768 quando possível, consumindo espaço livre externo antes de gerar scroll. Investigue Grid, hosts Angular, SVG e margens; não oculte conteúdo nem use `transform: scale()`. Permita scroll quando necessário.

Login convencional e cadastro são funcionais. Google, Outlook e recuperação são ações visuais até implementação explícita. Preserve aparência e cursores, sem inventar ações. Erro geral fica acima de Entrar, alinhado à esquerda; erros de campo são associados aos respectivos inputs. Não reserve espaço para erros ausentes.

## 11. Padrão de documentação (JSDoc/TSDoc e SassDoc)

Documentação autoral em PT-BR; símbolos, arquivos, comandos, chaves, contratos, strings executáveis e tags técnicas intactos. Preserve termos consolidados como handler, repository, DTO, access token, refresh token e Design System.

JavaDoc, neste contexto, corresponde a JSDoc/TSDoc (`/** ... */`). Explique **o que faz, sua responsabilidade e como participa do fluxo ou arquitetura**. Use linguagem técnica, impessoal, no presente, e crases para identificadores.

Comece pelo significado da declaração. Quem lê apenas o comentário deve entender para que ela serve.

- Em propriedades e variáveis, diga qual informação está guardada. Para um booleano, descreva a situação em que ele vale `true`. Explique valores ausentes ou unidades quando forem relevantes.
- Em eventos, indique o que provoca a emissão e quais dados o ouvinte recebe.
- Em métodos, descreva a ação e o resultado. Mantenha os parâmetros na ordem da assinatura e explique o retorno, inclusive quando a operação pode concluir sem emitir.
- Em classes e componentes, explique a responsabilidade principal. Acrescente a etapa do fluxo quando ela ajudar a entender o uso. Um componente genérico deve fazer sentido fora da tela que o utiliza hoje.

Por exemplo, no toast, documente `hovered` como `/** Indica se o cursor do mouse está sobre o toast. */`. Explique quando o fechamento automático é interrompido junto ao método que controla o temporizador.

### 11.1. Estrutura

```typescript
/**
 * Descreve objetivamente o comportamento do recurso.
 *
 * Explica em qual etapa do fluxo é utilizado, por quem é chamado
 * e por que sua responsabilidade é necessária, quando relevante.
 *
 * @param parameter - Finalidade do parâmetro neste contexto.
 * @returns Significado do retorno para o consumidor.
 */
```

- Primeiro parágrafo: descrição objetiva, iniciada por verbo como Valida, Retorna, Atualiza, Registra ou Coordena.
- Segundo parágrafo: contexto de uso, responsabilidade, relação com outras camadas ou efeito relevante. Pode ser omitido se o primeiro já fornecer contexto suficiente.
- Tags: `@param` para parâmetros relevantes; `@returns` quando houver retorno; `@throws` somente para exceções efetivamente lançadas; `@remarks`, `@example`, `@see` quando agregarem informação. Preserve nomes e sintaxe em inglês. Erros emitidos por Observables não são necessariamente exceções síncronas.
- Não repita tipos já expressos pelo TypeScript. Não use `@returns` em métodos `void` sem finalidade. Documente apenas parâmetros existentes e respeite a assinatura.
- Documente classes, componentes, interfaces, DTOs, métodos públicos e privados, propriedades, constantes e variáveis. Use JSDoc nas declarações e comentários curtos junto às variáveis locais para explicar sua finalidade no fluxo. Evite repetir o nome ou o tipo. Em declarações relacionadas, explique o contexto comum uma única vez.
- Comentários curtos podem ocupar uma linha. Métodos centrais e fluxos complexos merecem mais contexto. Não imponha tamanho arbitrário nem comentários extensos para operações triviais.

### 11.2. Exemplos

Classe/componente:

```typescript
/**
 * Exibe um campo de texto, e-mail ou senha e a mensagem de erro fornecida pelo formulário.
 *
 * Usa `ControlValueAccessor` para receber valores do Angular Forms e informar as edições do usuário.
 * O formulário define as regras de validação e quando mostrar os erros.
 */
```

Consulte o [AuthRepository](src/app/data/auth/auth.repository.ts) para exemplos de documentação da renovação concorrente.

Evite `/** Realiza o login. */` para um handler relevante ou `// Define true.` antes de uma atribuição. Explique a decisão, por exemplo: `// Compartilha a renovação entre requisições rejeitadas na mesma sessão.` Não documente como fato um efeito que o código não realiza.

Documente cada contrato pela perspectiva do consumidor. Em classes, identifique a responsabilidade e a colaboração com outras camadas. Em interfaces, registre quem produz e consome os dados. Em propriedades e constantes, descreva a finalidade, a unidade, o valor inicial ou o significado de ausência quando pertinente. Em métodos, explique o resultado, a ordem dos efeitos e o comportamento diante de erro ou cancelamento. Use um `@param` por argumento na ordem da assinatura.

```typescript
/** Define o intervalo usado pela página para repetir uma consulta. */
interface PollingOptions {
  /** Tempo em milissegundos entre consultas. Zero desativa a repetição. */
  intervalMs: number;
}

/**
 * Converte a preferência de atualização para a unidade usada pelo temporizador.
 *
 * @param seconds Intervalo em segundos informado na tela de preferências.
 * @returns Configuração da consulta, com repetição desativada quando o intervalo é zero.
 * @throws RangeError Quando o intervalo é negativo ou não é finito.
 */
function createPollingOptions(seconds: number): PollingOptions {
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new RangeError('Intervalo inválido.');
  }

  return { intervalMs: seconds * 1000 };
}
```

Em métodos reativos, documente o que é emitido, se o fluxo pode concluir sem emitir e quais erros seguem para o assinante. Reserve `@throws` para lançamentos síncronos. Um comentário interno deve preservar uma decisão que a leitura isolada do código não explica. Antes de `takeLast(1)` na revogação, por exemplo, explique que a conclusão evita cancelar a própria chamada. Remova comentários que apenas leem o nome do operador ou descrevem uma versão anterior.

### 11.3. SCSS e demais arquivos

Use comentários de seção em PT-BR (Cores, Tipografia, Espaçamentos etc.). Preserve SassDoc nos mixins:

```scss
/// Configura um layout flexível com alinhamentos parametrizáveis.
/// Utilizado por páginas e componentes para padronizar a composição visual.
/// @param {String} $direction - Direção dos elementos no eixo principal.
/// @param {String} $align - Alinhamento no eixo transversal.
/// @param {String} $justify - Distribuição no eixo principal.
/// @param {Length} $gap - Espaçamento entre os elementos.
/// @param {String} $wrap - Comportamento de quebra dos elementos.
```

Documente a assinatura efetiva; o trecho ilustra o padrão. Comentários HTML/CSS devem explicar decisões não evidentes. Preserve diretivas técnicas (`@ts-expect-error`, `eslint-disable` etc.), licenças e avisos de terceiros. Markdown deve usar PT-BR, preservando comandos, identificadores, URLs e exemplos executáveis. Atualize referências internas se títulos mudarem. Em uma tarefa exclusivamente documental, não altere código, strings executáveis, nomes de testes, dependências ou contratos.

## 12. Testes e validação

Nos specs, agrupe por contexto. Mantenha juntas as instruções da mesma etapa e as asserções relacionadas. Separe com uma linha em branco a preparação, a ação e a verificação quando representarem etapas distintas. Em fluxos com várias interações, separe cada mudança de cenário.

Para cada componente novo, crie o arquivo `.component.scss` mesmo que vazio e o `.component.spec.ts` com pelo menos o teste padrão `should create`.

Utilize o runner, scripts e convenções existentes. Teste contratos públicos, não detalhes privados; use doubles para dependências externas em testes unitários. Cubra:

- Validators: valores válidos, inválidos, vazios e limites.
- Input/CVA: valor, touched, disabled, reset, atualizações sem emissão indevida, ícones e Eye/EyeOff.
- Handler/repository/API service: transformação, delegação e contrato HTTP conforme responsabilidade; no login, verifique que a sessão é estabelecida apenas após autenticação bem-sucedida. Operações simples não exigem testes de um handler inexistente.
- Organização dos módulos: verifique imports, providers, fronteiras de dependência, formulários mantidos em seus consumidores e ausência de camadas ou diretórios sem responsabilidade concreta.
- Sessão: expiração, renovação, concorrência, falha, recursão e isolamento de origem.
- UI: loading, disabled, erros, teclado, temas, breakpoints e overflow (login: largura 1024px e alturas úteis 634–768px, com erros simultâneos).

```typescript
it('rejects invalid domain extensions', () => {
  for (const value of ['teste@teste.c', 'teste@teste.c1', 'teste@teste']) {
    expect(emailValidator(new FormControl(value))).toEqual({ email: true });
  }
});
```

Adapte o exemplo ao runner real. Preserve descrições executáveis dos testes; comentários em PT-BR. Execute build, testes e lint disponíveis em `package.json`. Não declare sucesso de verificações não executadas nem corrija falhas preexistentes fora do escopo.

## 13. Fluxo de trabalho e definição de concluído

1. Inspecione tarefa, instruções locais, código, configurações e `git status`.
2. Determine causa, camada responsável e menor solução coerente.
3. Implemente preservando contratos, estado, segurança e Design System. Remova somente código comprovadamente obsoleto.
4. Atualize documentação afetada em PT-BR e testes pertinentes.
5. Execute verificações disponíveis e cenários de regressão.
6. Revise `git diff` em busca de alterações indevidas, duplicações, tokens locais, segredos e documentação desatualizada.
7. Informe alterações, decisões, arquivos, verificações realizadas, falhas e limitações. Não faça commit ou push sem solicitação.

Considere a tarefa concluída quando atende ao requisito, preserva comportamentos alheios ao escopo e segue este manual. Se uma necessidade concreta conflitar com o padrão, não estabeleça uma nova convenção silenciosamente: explique a decisão e preserve a menor alteração necessária.

### 13.1. Checklist obrigatório de revisão

Antes de concluir, confira cada item aplicável e registre na entrega qualquer verificação que não pôde executar.

- [ ] Comparei o estado inicial e final do Git, incluindo arquivos novos, e preservei as alterações manuais.
- [ ] Conferi contratos e consumidores, responsabilidades de cada camada, escopo dos providers e ausência de dependências desnecessárias.
- [ ] Revisei nomes em inglês, sufixos de Observables, visibilidade, ordem de inicialização, imports, indentação, agrupamento por contexto nos specs e quebras de linha de cada `.pipe(` após a formatação.
- [ ] Verifiquei sucesso, erro, cancelamento, concorrência e descarte de inscrições. Para autenticação, conferi também 401 tardio, renovação única, encerramento e navegação pública e protegida.
- [ ] Conferi acessibilidade, responsividade, temas e componentes compartilhados nas telas afetadas.
- [ ] Revisei a documentação dos métodos, propriedades, constantes e variáveis, incluindo parâmetros, retornos, exceções reais, exemplos e referências.
- [ ] Executei os testes pertinentes e o build, verifiquei o resultado de cada comando e revisei o diff final.
- [ ] Informei mudanças, decisões e limitações sem publicar alterações sem autorização.

## 14. Padrão de commits

Adote Conventional Commits como convenção oficial do projeto.

Formato: `tipo(escopo opcional): descrição`.

- Escreva tipos e escopos em inglês.
- Escreva descrições e detalhamentos em português brasileiro.
- Utilize frases objetivas no presente do indicativo.
- Selecione o tipo conforme a natureza da alteração: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `perf`, `build`, `ci`, `chore` ou `revert`.
- Priorize commits coesos e com responsabilidades bem definidas.
- Identifique alterações incompatíveis com `!` ou `BREAKING CHANGE:`.
- Não execute commits ou pushes sem autorização.

Exemplos:

- `feat(auth): implementa a recuperação de senha`
- `fix(theme): corrige a inicialização do tema`
- `refactor(core): simplifica o gerenciamento de sessão`
- `docs(design-system): atualiza o catálogo de tokens`

Consulte o [README.md](README.md#padrão-de-commits) para informações complementares.
