import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  catchError,
  finalize,
  Observable,
  shareReplay,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import type { AuthSessionModel } from '../models/auth-session.model';
import { AuthApiService } from '../../data/auth/auth.api.service';
import { environment } from '../../../environments/environment';
import { AuthSessionState } from '../services/auth-session.state';

/** Renovação compartilhada pelas requisições concorrentes desta instância da aplicação. */
let refreshInFlight$: Observable<AuthSessionModel> | null = null;

/**
 * Encaminha requisições da API com credenciais e coordena a renovação do access token expirado.
 *
 * As requisições de login e renovação seguem direto para o próximo interceptor, o que evita
 * recursão. Quando a renovação falha ou o refresh token está expirado, limpa a sessão
 * local e navega para `/login`.
 *
 * @param request - Requisição HTTP recebida pelo interceptor.
 * @param next - Próximo interceptor ou transporte HTTP.
 * @returns Observable da requisição encaminhada ou da falha de autenticação.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authSessionState = inject(AuthSessionState);
  const authApiService = inject(AuthApiService);
  const router = inject(Router);

  const isApiRequest = request.url.startsWith(environment.apiBaseUrl);

  if (!isApiRequest) {
    return next(request);
  }

  /** Solicita ao navegador o envio das credenciais, incluindo os cookies de autenticação. */
  const authenticatedRequest = request.clone({ withCredentials: true });

  if (isAuthenticationEndpoint(request.url, 'login', 'refresh')) {
    return next(authenticatedRequest);
  }

  if (!authSessionState.hasSession() || !authSessionState.isAccessTokenExpired()) {
    return next(authenticatedRequest);
  }

  if (authSessionState.isRefreshTokenExpired()) {
    authSessionState.clearSession();
    void router.navigate(['/login']);

    return throwError(
      () => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' })
    );
  }

  if (!refreshInFlight$) {
    refreshInFlight$ = authApiService.refresh().pipe(
      tap((session) => authSessionState.setSession(session)),
      catchError((error: unknown) => {
        authSessionState.clearSession();
        void router.navigate(['/login']);

        return throwError(() => error);
      }),
      finalize(() => {
        refreshInFlight$ = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  return refreshInFlight$.pipe(
    switchMap(() => next(authenticatedRequest))
  );
};

/**
 * Identifica os endpoints de autenticação que podem seguir sem checagem de expiração.
 *
 * @param url - URL recebida pelo interceptor. A comparação ignora a consulta e a barra final.
 * @param endpoints - Nomes dos endpoints comparados sob o prefixo de autenticação da API.
 * @returns `true` quando o caminho corresponde a um dos endpoints informados.
 */
function isAuthenticationEndpoint(
  url: string,
  ...endpoints: string[]
): boolean {
  const requestPath = url.split('?')[0].replace(/\/$/, '');

  return endpoints.some((endpoint) => {
    const endpointPath = `${environment.apiBaseUrl}/auth/${endpoint}`;

    return requestPath === endpointPath;
  });
}
