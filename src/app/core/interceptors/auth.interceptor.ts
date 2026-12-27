import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, takeUntil, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthRepository } from '../../data/auth/auth.repository';
import { ErrorCode, isTokenError } from '../models/error-response.model';
import { AuthSession } from '../services/auth-session';

/** Operações que não dependem do access token e não devem iniciar outra renovação. */
const PUBLIC_PATHS = ['/auth/login', '/auth/refresh', '/auth/csrf'];

/**
 * Restringe credenciais à API de mesma origem e recupera apenas rejeições do access token.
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
  const base = environment.apiBaseUrl;

  if (url.origin !== location.origin || !url.pathname.startsWith(base + '/')) {
    return next(
      request.clone({
        withCredentials: false,
        credentials: 'omit',
        headers: request.headers.delete('X-XSRF-TOKEN'),
      }),
    );
  }

  const authenticated = request.clone({ withCredentials: true, redirect: 'error' });
  const path = url.pathname.slice(base.length).replace(/\/+$/, '').toLowerCase();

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
