# AGENTS.md — Baju Web

Manual técnico para agentes que atuam no frontend Angular do Baju. Aplica-se ao repositório `baju-web`, respeitando instruções mais específicas nos diretórios subordinados.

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
| Backend | API ASP.NET Core, projeto separado |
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
    │   │   ├── auth.api.service.ts
    │   │   └── auth.repository.ts
    │   ├── modules/auth/
    │   │   ├── auth.routes.ts
    │   │   ├── components/
    │   │   │   ├── login-art/
    │   │   │   └── login-form/    # Reactive Forms no componente
    │   │   ├── handlers/
    │   │   │   └── login.handler.ts
    │   │   ├── models/
    │   │   │   └── login-credentials.model.ts
    │   │   └── pages/login/      # .page.ts, .page.html, .page.scss
    │   └── shared/
    │       ├── components/input/
    │       └── validators/email.validator.ts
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

Não crie interfaces para todos os repositories por padrão. Utilize interfaces ou `InjectionToken` somente quando houver necessidade concreta. Não controle navegação, estado visual ou validações de formulário nesta camada.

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

A resposta percorre o caminho inverso; no login, o handler também coordena a atualização da sessão antes de disponibilizar o resultado ao consumidor. A apresentação continua responsável por estados visuais e navegação conforme o fluxo existente.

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
| Serviços e repositories | `AuthApiService`, `AuthRepository` |
| Páginas | `login.page.ts`, `LoginPageComponent` |
| Componentes | `input.component.ts`, `.html`, `.scss` |
| Testes | `email.validator.spec.ts` |
| Classes CSS | `.login-panel`, `.ds-button--compact` |

Preserve aliases e nomes existentes. Utilize `import type` para tipos quando compatível; tokens de DI precisam existir em runtime.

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

```typescript
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { LoginResponseDTO } from './dtos/login-response.dto';
import { environment } from '../../../environments/environment';

/**
 * Centraliza as requisições HTTP de autenticação utilizadas pelo repository.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  /** @param httpClient - Cliente HTTP utilizado na comunicação com a API. */
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Envia as credenciais ao endpoint de login.
   *
   * Chamado pelo repository; executado quando o Observable recebe uma inscrição.
   *
   * @param loginRequestDTO - Credenciais no formato esperado pela API.
   * @returns Observable que emite a resposta do endpoint de autenticação.
   */
  login(loginRequestDTO: LoginRequestDTO): Observable<LoginResponseDTO> {
    return this.httpClient.post<LoginResponseDTO>(
      `${environment.apiBaseUrl}/auth/login`,
      loginRequestDTO,
      // Utilize a política de credenciais efetivamente adotada pelo projeto.
      { withCredentials: true },
    );
  }
}
```

`withCredentials` ilustra comunicação por cookies entre origens. Se centralizado em interceptor, não duplique. Restrinja à origem confiável da API.

### 6.3. Repository

```typescript
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { AuthApiService } from './auth.api.service';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { LoginResponseDTO } from './dtos/login-response.dto';

/** Disponibiliza à aplicação as operações de acesso a dados de autenticação. */
@Injectable()
export class AuthRepository {
  /** @param authApiService - Serviço responsável pelo transporte HTTP. */
  constructor(private readonly authApiService: AuthApiService) {}

  /**
   * Encaminha ao serviço de API a solicitação de autenticação,
   * ocultando dos consumidores os detalhes de transporte.
   *
   * @param loginRequestDTO - Credenciais formatadas para o contrato da API.
   * @returns Observable que emite a resposta da autenticação.
   */
  login(loginRequestDTO: LoginRequestDTO): Observable<LoginResponseDTO> {
    return this.authApiService.login(loginRequestDTO);
  }
}
```

### 6.4. Handler de uma funcionalidade

O handler pertence ao módulo que coordena a operação. O exemplo abaixo ilustra a combinação do repository com o serviço global de sessão. Os nomes `AuthSessionService` e `setSession`, seu caminho e os campos utilizados são ilustrativos: confira a API real da infraestrutura de sessão e preserve o mapeamento existente. Não crie um novo serviço de sessão nem altere o contrato do backend para reproduzir o exemplo.

```typescript
// modules/auth/handlers/login.handler.ts
import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import type { Observable } from 'rxjs';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { AuthRepository } from '../../../data/auth/auth.repository';
import type { LoginRequestDTO } from '../../../data/auth/dtos/login-request.dto';
import type { LoginResponseDTO } from '../../../data/auth/dtos/login-response.dto';
import type { LoginCredentialsModel } from '../models/login-credentials.model';

/**
 * Coordena a autenticação e o estabelecimento da sessão do usuário.
 *
 * Integra o repository de autenticação ao serviço global de sessão,
 * mantendo essa coordenação fora do componente de formulário.
 */
@Injectable()
export class LoginHandler {
  /**
   * @param authRepository - Repository que disponibiliza a operação de login.
   * @param authSessionService - Serviço responsável pelo estado da sessão.
   */
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly authSessionService: AuthSessionService,
  ) {}

  /**
   * Autentica as credenciais e estabelece a sessão após uma resposta válida.
   *
   * Chamado pelo formulário após sua validação, converte os dados para
   * o contrato da API e delega o gerenciamento da sessão ao serviço global.
   *
   * @param credentials - Credenciais fornecidas pelo formulário consumidor.
   * @returns Observable que emite o resultado após a atualização da sessão.
   */
  authenticate(credentials: LoginCredentialsModel): Observable<LoginResponseDTO> {
    const loginRequestDTO: LoginRequestDTO = {
      email: credentials.email,
      password: credentials.password,
    };

    return this.authRepository.login(loginRequestDTO).pipe(
      tap((response) => {
        this.authSessionService.setSession({
          accessTokenExpiresAtUtc: response.accessTokenExpiresAtUtc,
          refreshTokenExpiresAtUtc: response.refreshTokenExpiresAtUtc,
        });
      }),
    );
  }
}
```

Esse esqueleto pressupõe uma atualização síncrona da sessão. Se o contrato real for assíncrono, preserve a ordem do fluxo por composição adequada de Observables. Não capture falhas de autenticação como sucesso nem estabeleça sessão quando a operação falhar. Preserve a validação, os efeitos, o retorno e os providers existentes.

Para operações simples de outros módulos que não exigem coordenação, o componente pode chamar o método do repository diretamente. Não introduza um handler intermediário apenas para reproduzir o exemplo de login.

### 6.5. Rotas e escopo dos providers

```typescript
import { Routes } from '@angular/router';
import { LoginPageComponent } from './pages/login/login.page';
import { LoginHandler } from './handlers/login.handler';
import { AuthRepository } from '../../data/auth/auth.repository';

/** Rotas e dependências específicas da área de autenticação. */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: LoginPageComponent,
    providers: [LoginHandler, AuthRepository],
  },
];
```

```typescript
// Exemplo de entrada nas rotas globais.
{
  path: 'login',
  loadChildren: () =>
    import('./modules/auth/auth.routes').then((m) => m.AUTH_ROUTES),
}
```

Prefira providers no escopo necessário. Não registre outra instância de um serviço global de sessão na página. Preserve guards, redirects e providers reais.

## 7. Autenticação, sessão e HTTP

Preserve a estratégia definida: tokens em cookies gerenciados pela API, metadados de expiração em UTC disponibilizados ao frontend. Confira os DTOs atuais de login e refresh; não confunda com autenticação Bearer armazenada pelo JavaScript.

- Login bem-sucedido: o `LoginHandler` coordena o estabelecimento da sessão por meio do serviço de `core/`; o fluxo de apresentação realiza o redirecionamento conforme a implementação existente. Não replique o gerenciamento de sessão dentro do componente de formulário.
- Antes de requisição autenticada: se a sessão for inválida ou refresh token expirado, encerre a sessão local e encaminhe ao login. Se o access token expirar e o refresh for válido, renove antes de enviar a requisição; caso contrário, prossiga normalmente.
- Atualize as datas após a renovação. Falha de refresh encerra a sessão conforme fluxo existente.
- Compartilhe renovações em andamento quando aplicável; evite rotações concorrentes e recursão do interceptor nos endpoints de autenticação.
- Compare datas UTC como instantes e trate valores inválidos. A API continua sendo a autoridade de autenticação e autorização.
- Não leia cookies HttpOnly via JavaScript nem grave tokens em storage, logs ou URLs. Restrinja credenciais à origem confiável; preserve políticas CORS, cookies e CSRF acordadas com o backend.
- Centralize HTTP transversal em interceptors e controle de navegação em guards. Guards não substituem autorização no servidor. Não implemente refresh em cada página.

## 8. Angular, formulários e componentes compartilhados

Utilize componentes standalone, templates e SCSS separados. Preserve DI, signals, Observables e detecção de mudanças conforme padrão local. Não migre APIs por preferência pessoal.

O consumidor possui os `FormControl`, validators, mensagens, condições de erro e submissão; o input cuida da apresentação e interação. A definição do formulário de login permanece no componente de formulário do módulo `auth`, não em uma pasta `forms/` separada. Não extraia a configuração simples do Reactive Forms apenas para diminuir o tamanho do componente.

Exemplo parcial de configuração no componente de formulário (adapte ao tipo e aos validators já existentes):

```typescript
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { emailValidator } from '../../../../shared/validators/email.validator';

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

### 8.1. Validator de e-mail

Mantenha o validator em `shared/validators`, independente do componente. A obrigatoriedade pertence a `Validators.required`. Preserve a validação nativa do Angular e exija extensão final com pelo menos duas letras ASCII. Não restrinja a `.com` nem consulte DNS. Não há suporte a TLDs IDN/Punycode nesta etapa; validação de formato não verifica existência.

```typescript
import { Validators } from '@angular/forms';
import type { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Valida o formato de e-mail utilizado nos formulários da aplicação.
 *
 * Complementa o validator nativo do Angular exigindo uma extensão de
 * domínio com pelo menos duas letras. A obrigatoriedade permanece sob
 * responsabilidade de `Validators.required`.
 *
 * @param control - Controle que contém o endereço informado.
 * @returns Erro de e-mail quando o formato é inválido ou `null` quando
 * o valor é válido ou vazio.
 */
export function emailValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string' || Validators.email(control)) {
    return { email: true };
  }

  const domain = value.substring(value.lastIndexOf('@') + 1);
  return /\.[a-z]{2,}$/i.test(domain) ? null : { email: true };
}
```

Aplique `[Validators.required, emailValidator]` no consumidor, nunca automaticamente pelo tipo visual. Aceite `teste@c1.com` e `teste@empresa.com.br`; rejeite `teste@empresa`, `teste@empresa.c`, `teste@empresa.c1`.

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

Login convencional é funcional. Google, Outlook, cadastro e recuperação são ações visuais até implementação explícita. Preserve aparência e cursores, sem inventar ações. Erro geral fica acima de Entrar, alinhado à esquerda; erros de campo são associados aos respectivos inputs. Não reserve espaço para erros ausentes.

## 11. Padrão de documentação (JSDoc/TSDoc e SassDoc)

Documentação autoral em PT-BR; símbolos, arquivos, comandos, chaves, contratos, strings executáveis e tags técnicas intactos. Preserve termos consolidados como handler, repository, DTO, access token, refresh token e Design System.

JavaDoc, neste contexto, corresponde a JSDoc/TSDoc (`/** ... */`). Explique **o que faz, sua responsabilidade e como participa do fluxo ou arquitetura**. Use linguagem técnica, impessoal, no presente, e crases para identificadores.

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
- Documente classes, componentes, interfaces, DTOs, métodos públicos e métodos privados relevantes, bem como estados e propriedades cuja finalidade contextual não seja evidente. Não documente toda variável local trivial.
- Comentários curtos podem ocupar uma linha. Métodos centrais e fluxos complexos merecem mais contexto. Não imponha tamanho arbitrário nem comentários extensos para operações triviais.

### 11.2. Exemplos

Classe/componente:

```typescript
/**
 * Componente compartilhado responsável pela apresentação e interação
 * dos campos de entrada de texto.
 *
 * Integra-se ao Angular Reactive Forms por meio de `ControlValueAccessor`,
 * permitindo a reutilização sem assumir as regras do formulário consumidor.
 */
```

Propriedade com relevância no fluxo:

```typescript
/**
 * Data e horário de expiração do access token em UTC.
 * Utilizada para verificar a necessidade de renovação antes de uma
 * requisição autenticada.
 */
accessTokenExpiresAtUtc: string;
```

Função com contrato de retorno:

```typescript
/**
 * Verifica se o instante de expiração informado ainda é válido.
 *
 * Utilizado no fluxo de sessão para impedir o envio de requisições
 * que dependam de credenciais já expiradas.
 *
 * @param expiresAtUtc - Data e horário de expiração em UTC.
 * @returns `true` quando a data é válida e ainda não foi atingida.
 */
function isExpirationValid(expiresAtUtc: string): boolean {
  const expiresAt = Date.parse(expiresAtUtc);
  return Number.isFinite(expiresAt) && Date.now() < expiresAt;
}
```

Evite `/** Realiza o login. */` para um handler relevante ou `// Define true.` antes de uma atribuição. Explique a decisão, por exemplo: `// Renova a sessão antes de encaminhar a requisição autenticada.` Não documente como fato um efeito que o código não realiza.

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