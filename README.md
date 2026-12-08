# Baju · Frontend Angular

O projeto `baju-web` representa a aplicação frontend do Baju, uma plataforma de conexão entre clientes e prestadores de serviços, que combina recursos de rede social e marketplace.

Atualmente, a aplicação disponibiliza o fluxo de autenticação e protege a rota inicial conforme o estado da sessão. A interface utiliza Reactive Forms, componentes compartilhados e uma infraestrutura visual centralizada no [Design System](DESIGN-SYSTEM.md), com suporte aos temas claro e escuro.

## Instalação e execução

Use Node.js compatível com o Angular CLI 22.0.8 instalado pelo arquivo de lock (`^22.22.3`, `^24.15.0` ou `>=26.0.0`). O `package.json` declara npm `11.17.0` como gerenciador de pacotes.

### Instalação das dependências e execução local

```sh
npm ci
npm start
```

Acesse `http://localhost:4200/`.

Para testar o login com o backend local, execute a API em `https://localhost:7219`. O servidor de desenvolvimento encaminha as requisições de `/api/**` conforme `proxy.config.dev.json`.

### Build e testes

```sh
npm run build
npm test -- --watch=false
```

O build de produção gera a aplicação em `dist/baju-web/browser`.

Use `npm test` para manter os testes em modo de observação. A execução dos testes usa Vitest e jsdom.

O projeto ainda não configura um script de lint.

## Organização do frontend

| Local | Responsabilidade |
| --- | --- |
| `src/app/core` | Infraestrutura global, incluindo sessão, serviços, guards, interceptors e models associados. |
| `src/app/data` | API services, repositories concretos e DTOs dos contratos externos. |
| `src/app/modules` | Páginas, componentes, models e coordenação dos fluxos específicos de cada funcionalidade. |
| `src/app/shared` | Componentes, validators e outros recursos genéricos reutilizáveis entre funcionalidades. |
| `src/environments` | Configurações dos ambientes da aplicação. |
| `src/styles` | Tokens, temas, mixins e estilos compartilhados do Design System. |
| `src/assets` | Recursos estáticos, fontes, ícones e elementos da identidade visual. |

### Estrutura de diretórios

```text
src/
├── app/
│   ├── core/
│   │   └── models/
│   │       └── auth-session.model.ts
│   ├── data/
│   │   └── auth/
│   │       ├── dtos/
│   │       ├── auth.api.service.ts
│   │       └── auth.repository.ts
│   ├── modules/
│   │   └── auth/
│   │       ├── components/
│   │       ├── handlers/
│   │       │   └── login.handler.ts
│   │       ├── models/
│   │       │   └── login-credentials.model.ts
│   │       ├── pages/
│   │       │   └── login/
│   │       └── auth.routes.ts
│   ├── shared/
│   │   ├── components/
│   │   └── validators/
│   ├── app.config.ts
│   └── app.routes.ts
├── assets/
├── environments/
├── styles/
├── styles.scss
├── index.html
└── main.ts
```

### Organização dos módulos

Os diretórios internos de um módulo surgem conforme a necessidade da funcionalidade, evitando estruturas e abstrações desnecessárias.

Models específicos ficam no módulo, models de infraestrutura ficam em `core/` e os DTOs permanecem em `data/`.

O formulário pertence ao componente que o utiliza. Um diretório `forms/` faz sentido quando a complexidade ou a reutilização justificarem sua extração.

Handlers são utilizados quando uma operação exige coordenação, processamento ou efeitos colaterais que justifiquem sua separação da camada de apresentação.

### Fluxo de comunicação

Em operações simples, a página ou o componente pode acessar o repository diretamente.

```text
Page / Component
        ↓
    Repository
        ↓
    API Service
        ↓
      Backend
```

Em operações que necessitam de coordenação, utilize um handler.

```text
Page / Component
        ↓
      Handler → Core (quando necessário)
        ↓
    Repository
        ↓
    API Service
        ↓
      Backend
```

No login, `LoginHandler` utiliza o repository para autenticar o usuário e a infraestrutura global para estabelecer a sessão antes da navegação.

O módulo de autenticação é carregado sob demanda ao abrir `/login`.

Os critérios permanentes de arquitetura, organização, Clean Code e implementação estão documentados no [AGENTS.md](AGENTS.md).

## Configuração de ambientes

O diretório `src/environments/` concentra as configurações específicas dos ambientes da aplicação, como a URL base da API.

As configurações de ambiente permanecem separadas das camadas funcionais e são selecionadas conforme a configuração de execução ou build do Angular.

Não armazene senhas, tokens, chaves privadas ou outros segredos nesses arquivos, pois seus valores podem ficar disponíveis no código distribuído ao navegador.

## Fluxo de autenticação

1. `LoginFormComponent` cria o grupo de Reactive Forms e valida o e-mail e a senha usando o input compartilhado. O `emailValidator` complementa a validação do Angular com uma extensão final de domínio de pelo menos duas letras ASCII. `Validators.required` verifica a obrigatoriedade.

2. `LoginPageComponent` recebe as credenciais válidas e aciona `LoginHandler`. O handler encaminha o login a `AuthRepository`, que chama `AuthApiService`. O serviço envia `POST /api/auth/login` e recebe as datas de expiração da sessão. A página navega para `/` após o registro da sessão. Em caso de erro, exibe uma mensagem geral acima do botão Entrar.

3. O backend utiliza cookies `HttpOnly` para os tokens de acesso e renovação. `AuthSessionState` mantém em memória e no `localStorage` apenas os metadados `accessTokenExpiresAtUtc` e `refreshTokenExpiresAtUtc`. O `authGuard` libera `/` quando existem metadados de sessão e a data de expiração do refresh token ainda não foi atingida. Caso contrário, limpa o estado local e redireciona para `/login`.

4. `authInterceptor` encaminha as requisições da API com credenciais. Quando existe uma sessão e o access token expirou, o interceptor verifica se ainda é possível renovar a sessão. Requisições concorrentes compartilham a chamada a `POST /api/auth/refresh`. Quando a renovação é bem-sucedida, o interceptor registra as novas datas de expiração e encaminha as requisições pendentes.

5. Em caso de falha na renovação ou expiração do refresh token nesse fluxo, o interceptor limpa o estado local e redireciona para `/login`. Os próprios endpoints de login e renovação passam pelo interceptor sem acionar a verificação de expiração.

Há uma operação de revogação em `AuthRepository.logout()`, delegada a `POST /api/auth/logout`. As rotas e páginas atuais ainda não oferecem uma ação de logout.

Google, Outlook, cadastro e recuperação de senha aparecem apenas como opções indisponíveis na interface.

### Segurança e responsabilidades

Os tokens de autenticação são gerenciados pelo backend por meio de cookies `HttpOnly`, sem armazenamento de seus valores no `localStorage` ou acesso direto pelo JavaScript da aplicação.

Os metadados de expiração permitem ao frontend coordenar a navegação, o gerenciamento da sessão e a renovação dos tokens.

O `authGuard` controla o acesso às rotas do frontend com base nesses metadados. Essa verificação não substitui a autenticação e a autorização realizadas pelo backend.

A validação efetiva dos tokens, da validade da sessão e das permissões de acesso aos recursos é responsabilidade da API.

## Design System e identidade visual

O Baju possui uma infraestrutura visual centralizada em `src/styles/`, responsável por manter a consistência entre páginas, componentes e estados de interação.

O Design System disponibiliza:

- Tokens primitivos e semânticos.
- Temas claro e escuro.
- Paleta de cores e escalas tipográficas.
- Espaçamentos, dimensões, bordas, sombras e animações.
- Mixins Sass de layout, tipografia, responsividade e acessibilidade.
- Classes, variantes e estados visuais compartilhados.
- Componentes Angular reutilizáveis.

Páginas e componentes devem adaptar-se aos recursos existentes do Design System, evitando a duplicação de estilos, a criação desnecessária de tokens e a sobrescrita local de propriedades semânticas.

Novos tokens devem ser introduzidos somente quando houver uma necessidade concreta, utilizando nomenclatura genérica e a estrutura global de tokens.

Consulte o [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) para obter o catálogo completo de tokens, mixins, classes, componentes e exemplos de utilização.

### Gerenciamento de temas

O `ThemeService` é responsável por gerenciar a preferência de tema da aplicação e sincronizá-la com a infraestrutura global de estilos.

Sua inicialização é registrada no `app.config.ts` por meio de `provideAppInitializer`, permitindo restaurar a preferência antes da renderização dos componentes.

O tema ativo é aplicado ao elemento raiz do documento por meio do atributo `data-theme`, utilizando os valores `light` ou `dark`.

A preferência é persistida no `localStorage`. Na ausência de uma preferência válida, o tema claro é utilizado como padrão.

Páginas e componentes herdam naturalmente os tokens semânticos do tema ativo. A seleção explícita de um tema em um elemento interno deve ocorrer somente quando houver necessidade intencional de isolar um contexto visual.

## Padrão de documentação

- Escreva a documentação autoral, os comentários e as descrições de tags em **português brasileiro**. Mantenha os identificadores do código e as tags técnicas em inglês. Preserve comandos, contratos, configurações, diretivas de ferramentas e descrições executáveis dos testes.
- Use JSDoc ou TSDoc para explicar o que a declaração faz e seu papel na arquitetura ou no fluxo. Use SassDoc nos mixins e nas funções Sass relevantes. Prefira frases diretas no presente e utilize `@param`, `@returns` e `@throws` quando acrescentarem informação.
- Descreva efeitos observáveis, responsabilidades entre camadas e decisões que precisam de contexto. Mantenha comentários proporcionais à complexidade e evite repetir nomes ou tipos que já estão no código.
- Preserve termos técnicos consolidados, como Design System, Reactive Forms, guard e interceptor.
- Destaque identificadores com crases e revise a documentação correspondente sempre que o comportamento mudar.

## Padrão de commits

O projeto utiliza a convenção [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) para padronizar o histórico de alterações.

### Estrutura

```text
tipo(escopo opcional): descrição

Corpo opcional

Rodapé opcional
```

Os tipos e escopos devem ser escritos em inglês. As descrições e os detalhamentos devem ser escritos em português brasileiro, utilizando frases objetivas no presente do indicativo.

### Tipos de commit

| Tipo | Finalidade |
| --- | --- |
| `feat` | Implementação de novas funcionalidades ou recursos. |
| `fix` | Correção de comportamentos incorretos. |
| `refactor` | Reestruturação de código sem alteração funcional. |
| `docs` | Alterações na documentação. |
| `style` | Alterações de formatação do código sem mudança de comportamento. |
| `test` | Criação ou atualização de testes. |
| `perf` | Melhorias de desempenho. |
| `build` | Alterações no processo de build ou dependências. |
| `ci` | Alterações nos processos de integração e entrega contínua. |
| `chore` | Tarefas gerais de manutenção. |
| `revert` | Reversão de alterações anteriores. |

### Exemplos

```text
feat(auth): implementa o fluxo de autenticação
feat(design-system): adiciona o componente de input compartilhado
fix(login): corrige o overflow vertical da página
fix(theme): corrige a inicialização do tema da aplicação
refactor(core): simplifica o gerenciamento de sessão
docs: atualiza a documentação técnica do projeto
test(auth): adiciona testes de renovação da sessão
chore: atualiza as dependências do projeto
```

Priorize commits coesos, com responsabilidades bem definidas. Utilize o corpo da mensagem quando for necessário detalhar alterações relevantes.

Alterações incompatíveis devem ser identificadas por `!` após o tipo ou escopo, ou pelo rodapé `BREAKING CHANGE:`.

## Documentação complementar

| Documento | Finalidade |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Manual técnico de arquitetura, padrões de desenvolvimento, Clean Code, convenções e instruções de implementação. |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | Catálogo técnico da infraestrutura visual, tokens, temas, mixins, componentes compartilhados e exemplos de utilização. |

Mantenha os documentos consistentes com a implementação atual. O código-fonte representa a fonte de verdade para contratos, configurações e comportamentos da aplicação.