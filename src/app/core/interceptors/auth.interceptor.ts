import { HttpXsrfTokenExtractor, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, takeUntil, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthRepository } from '../../data/auth/auth.repository';
import { ErrorCode, isTokenError } from '../models/error-response.model';
import { AuthSession } from '../services/auth-session';

/** Operações que não dependem do access token e não devem iniciar outra renovação. */
const PUBLIC_PATHS = ['/auth/register', '/auth/login', '/auth/refresh', '/auth/csrf'];

/**
 * Restringe cookies e o cabeçalho CSRF à origem e ao caminho da API configurada.
 * Nas escritas entre origens, o extrator do Angular lê apenas o cookie público de CSRF.
 * Se outra chamada renovou a sessão durante a espera, reutiliza as credenciais atuais.
 * Caso contrário, aguarda a renovação compartilhada antes de repetir a chamada.
 * A repetição usa o próximo interceptor diretamente e não passa novamente pelo tratamento do 401.
 *
 * @param request Requisição original do HttpClient.
 * @param next Encaminha a operação pelos demais interceptores.
 * @returns Eventos da chamada ou de sua única repetição, até o encerramento da sessão. Outras falhas
 *   são propagadas pelo canal de erro do Observable.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const url = new URL(request.url, document.baseURI);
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

  const authenticated = request.clone({
    withCredentials: true,
    redirect: 'error',
    headers: token ? request.headers.set('X-XSRF-TOKEN', token) : request.headers,
  });

  const path = url.pathname.slice(base.pathname.length).replace(/\/+$/, '').toLowerCase();

  if (PUBLIC_PATHS.includes(path)) {
    return next(authenticated);
  }

  const authSession = inject(AuthSession);
  const authRepository = inject(AuthRepository);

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
