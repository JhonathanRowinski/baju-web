# Baju · Frontend Angular

O projeto `baju-web` representa a aplicação frontend do Baju, uma plataforma de conexão entre clientes e prestadores de serviços, que combina recursos de rede social e marketplace.

Atualmente, a aplicação disponibiliza os fluxos de cadastro e autenticação e protege a rota inicial conforme o estado da sessão. A interface utiliza Reactive Forms, componentes compartilhados e uma infraestrutura visual centralizada no [Design System](DESIGN-SYSTEM.md), com suporte aos temas claro e escuro.

## Instalação e execução

Use Node.js compatível com o Angular CLI 22.0.8 instalado pelo arquivo de lock (`^22.22.3`, `^24.15.0` ou `>=26.0.0`). O `package.json` declara npm `11.17.0` como gerenciador de pacotes.

### Instalação das dependências e execução local

O desenvolvimento usa HTTPS em `localhost`. Mantenha `baju-web` e `baju-api` lado a lado. O Angular usa o certificado local confiável e a chave já configurados em `../baju-api/.certs/localhost.crt` e `../baju-api/.certs/localhost.key`. Se estiverem em outro local, informe os caminhos com `npm start -- --ssl-cert <certificado> --ssl-key <chave>`. Não publique a chave.

Inicie a API com `CORS_ORIGINS=https://localhost:4200` e reinicie os dois servidores após alterar a configuração.

```sh
npm ci
npm start
```

Acesse `https://localhost:4200/`. O navegador se comunica diretamente com `https://localhost:3000/api`. Use `localhost` em ambos os endereços para compartilhar os cookies entre as portas.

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
│   │       ├── auth.service.ts
│   │       └── auth.repository.ts
│   ├── modules/
│   │   └── auth/
│   │       ├── components/
│   │       ├── handlers/
│   │       │   ├── login.handler.ts
│   │       │   └── register.handler.ts
│   │       ├── models/
│   │       │   ├── login-credentials.model.ts
│   │       │   └── register-credentials.model.ts
│   │       ├── containers/
│   │       │   └── auth.container.ts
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

O módulo de autenticação é carregado sob demanda ao abrir `/login` ou `/cadastro`. O `RouterOutlet` do `AuthContainerComponent` exibe o formulário da rota filha sem recriar a arte. Os handlers são fornecidos pelo contêiner.

Os critérios permanentes de arquitetura, organização, Clean Code e implementação estão documentados no [AGENTS.md](AGENTS.md).

## Configuração de ambientes

O diretório `src/environments/` concentra as configurações específicas dos ambientes da aplicação, como a URL base da API.

As configurações de ambiente permanecem separadas das camadas funcionais e são selecionadas conforme a configuração de execução ou build do Angular.

Não armazene senhas, tokens, chaves privadas ou outros segredos nesses arquivos, pois seus valores podem ficar disponíveis no código distribuído ao navegador.

## Fluxo de autenticação

A URL base vem de `environment.apiBaseUrl`, sem barra final. Em desenvolvimento, `src/environments/environment.dev.ts` define a URL absoluta da API. Em produção, `src/environments/environment.ts` mantém `/api` na origem da aplicação. Configure `CSRF_SIGNING_KEY` na API antes de iniciar os projetos.

1. O inicializador em `app.config.ts` aguarda `GET /api/auth/session`. A resposta `204 No Content` confirma a sessão sem exigir um corpo JSON. Se uma falha de rede, servidor ou CSRF impedir a verificação, `AuthSession` mantém o estado `unverified` e a aplicação exibe a tela de indisponibilidade. O botão **Tentar novamente** recarrega o endereço atual do navegador, como F5. Na nova página, o `SessionVerificationService` consulta a sessão e os guards decidem se o usuário pode acessar a rota.
2. Em chamadas protegidas, apenas um 401 com `ACCESS_TOKEN_INVALID` aciona a renovação. O `AuthRepository` compartilha uma única chamada a `POST /api/auth/refresh` por vez na aba. Se o acesso já foi renovado durante a chamada, o interceptor aproveita essa renovação. Cada chamada pode ser repetida uma vez.
3. Se a renovação retornar 401 com `REFRESH_TOKEN_INVALID`, o repository chama `clearSession()`. O `AppComponent` redireciona para `/login` apenas quando a rota ativa está protegida pelo `authGuard`. Durante a inicialização, o guard decide a rota após a consulta. O encerramento da sessão cancela chamadas protegidas pendentes.
4. No cadastro, o repository prepara a pré-sessão com `GET /api/auth/csrf` e envia apenas `name`, `email` e `password` a `POST /api/auth/register`. O nome aceita até 100 caracteres, apenas letras e números, com espaços simples entre palavras. A senha deve ter pelo menos 8 caracteres no cadastro e incluir uma letra maiúscula, uma minúscula, um número e um caractere especial (pontuação ou símbolo). O login aceita qualquer senha não vazia, inclusive espaços. Login e cadastro removem espaços externos do e-mail e validam o formato ASCII com o mesmo padrão da API, até 254 caracteres. A lista abaixo da senha indica os requisitos atendidos a cada edição. A confirmação deve coincidir exatamente com a senha e é validada apenas no formulário. Se a criação falhar, o formulário permanece disponível. Após o HTTP 201, o `RegisterHandler` chama o `LoginHandler` com e-mail e senha. Se a entrada automática falhar, a página confirma a criação e apresenta o login manual.
5. No login, o repository usa `switchMap` para enviar `POST /api/auth/login` após o sucesso de `GET /api/auth/csrf`. O interceptor valida a origem e o caminho da API antes de habilitar credenciais. Nas escritas, usa `HttpXsrfTokenExtractor` para copiar o cookie legível `XSRF-TOKEN` para o cabeçalho `X-XSRF-TOKEN`, inclusive entre portas distintas. O servidor substitui o token temporário ao autenticar. O `LoginHandler` confirma a sessão e navega para `/`.
6. A ação **Sair** chama `AuthRepository.revoke()`. A requisição protegida `POST /api/auth/logout` segue as mesmas regras de renovação e repetição. Após o tratamento do interceptor, sucesso ou qualquer HTTP 401 encerra a sessão local, independentemente do código de erro. Outras falhas preservam a sessão e são propagadas. Os formulários e a página inicial usam `exhaustMap` para ignorar novos envios enquanto a entrada ou a saída está em andamento.

Os formulários de login e cadastro exibem o campo `message` da resposta de erro da API. No login manual, o formulário acrescenta o texto de `detail` quando preenchido. Em falhas de rede ou respostas sem mensagem pública válida, exibem uma orientação local. Se apenas o login automático falhar, um toast de erro confirma a criação da conta e orienta a entrada manual. O aviso permanece visível ao navegar para o login.

O navegador administra os cookies HttpOnly. O contrato de erro inclui `statusCode`, `code`, `message` e `detail`. Os campos `code` e `detail` podem ser nulos. A API sempre envia `code` com um valor de `ErrorCode` ou `null`. Credenciais inválidas (`INVALID_CREDENTIALS`), respostas 401 com `code: null` e 403 com `CSRF_TOKEN_INVALID` não disparam renovação nem logout pelo interceptor. A aplicação não tenta recuperar CSRF automaticamente.

Para verificar a integração, execute `npm test -- --watch=false` e `npm run build`. Com a API em execução, abra a aplicação em localhost, autentique-se e recarregue a página. Confira na aba de rede a consulta inicial e, após o vencimento do acesso, uma única renovação seguida da repetição da consulta.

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
- Explique o que cada propriedade representa, quando um evento é emitido e qual resultado o método produz. Para um booleano, diga quando ele vale `true`. Acrescente o contexto de uso apenas quando ajudar a entender a declaração. Consulte os [exemplos de documentação](AGENTS.md#11-padrão-de-documentação-jsdoctsdoc-e-sassdoc).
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
