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
import type { AuthSessionModel } from '../../application/auth/models/auth-session.model';
import { AuthApiService } from '../../data/auth/auth.api.service';
import { environment } from '../../../environments/environment';
import { AuthSessionState } from '../services/auth-session.state';

/** Shared refresh operation used by concurrent requests in the current application instance. */
let refreshInFlight$: Observable<AuthSessionModel> | null = null;

/**
 * Checks token expiration before sending API requests and coordinates refresh operations.
 * Login and refresh endpoints bypass expiration checks to prevent recursive interception.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authSessionState = inject(AuthSessionState);
  const authApiService = inject(AuthApiService);
  const router = inject(Router);

  const isApiRequest = request.url.startsWith(environment.apiBaseUrl);

  if (!isApiRequest) {
    return next(request);
  }

  /** Ensures authentication cookies are included in the outgoing API request. */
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
 * Identifies authentication endpoints that must bypass the expiration check.
 * Only exact endpoint paths and their query-string variants are excluded.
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
