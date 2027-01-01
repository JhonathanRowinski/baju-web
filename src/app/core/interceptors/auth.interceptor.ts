import { HttpXsrfTokenExtractor, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, takeUntil, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthRepository } from '../../data/auth/auth.repository';
import { ErrorCode, isTokenError } from '../models/error-response.model';
import { AuthSession } from '../services/auth-session';

/** Caminhos da API que podem ser chamados sem uma sessão válida e não iniciam a renovação do acesso. */
const PUBLIC_PATHS = ['/auth/register', '/auth/login', '/auth/refresh', '/auth/csrf'];

/**
 * Envia cookies e o cabeçalho CSRF apenas para a API configurada.
 *
 * Se a API rejeitar o access token de uma chamada protegida, verifica se outra requisição já
 * renovou o acesso. Caso contrário, aguarda a renovação compartilhada. Repete a chamada uma
 * única vez, evitando que outra rejeição inicie um ciclo de novas tentativas.
 *
 * @param request Requisição que o `HttpClient` vai enviar.
 * @param next Função que encaminha a requisição aos próximos interceptores e ao servidor.
 * @returns Eventos da requisição ou da sua repetição. O encerramento da sessão interrompe
 *   as chamadas protegidas pendentes. Os demais erros chegam a quem fez a requisição.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  // A URL completa permite comparar também os destinos informados com caminhos relativos.
  const url = new URL(request.url, document.baseURI);
  // Endereço da API usado para conferir a origem e o caminho antes de enviar cookies.
  const base = new URL(environment.apiBaseUrl, document.baseURI);

  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname + '/')) {
    return next(
      request.clone({
        withCredentials: false,
        credentials: 'omit',
        headers: request.headers.delete('X-XSRF-TOKEN'),
      }),
    );
  }

  // O interceptor XSRF nativo não acrescenta o cabeçalho entre origens distintas.
  const isWrite = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
  const token = isWrite ? inject(HttpXsrfTokenExtractor).getToken() : null;

  // Cópia da requisição configurada para enviar os cookies da API e rejeitar redirecionamentos.
  const authenticated = request.clone({
    withCredentials: true,
    redirect: 'error',
    headers: token ? request.headers.set('X-XSRF-TOKEN', token) : request.headers,
  });

  // Caminho relativo à base da API, sem barras finais, usado na lista de rotas públicas.
  const path = url.pathname.slice(base.pathname.length).replace(/\/+$/, '').toLowerCase();

  if (PUBLIC_PATHS.includes(path)) {
    return next(authenticated);
  }

  const authSession = inject(AuthSession);
  const authRepository = inject(AuthRepository);

  // Identificador da renovação no momento do envio, usado para reconhecer uma resposta 401 atrasada.
  const renewed = authSession.sessionRenewed();

  return next(authenticated)
    .pipe(
      catchError((error: unknown) => {
        if (!isTokenError(error, ErrorCode.ACCESS_TOKEN_INVALID)) {
          return throwError(() => error);
        }

        if (renewed !== authSession.sessionRenewed()) {
          return next(authenticated);
        }

        return authRepository.refresh()
          .pipe(
            switchMap(() => next(authenticated)),
          );
      }),
      takeUntil(authSession.sessionEnded$),
    );
};
