import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSessionState } from '../services/auth-session.state';

/**
 * Verifica se os metadados da sessão permitem abrir uma rota protegida.
 *
 * Limpa o estado local se a sessão estiver ausente ou se o refresh token estiver expirado.
 *
 * @returns `true` para liberar a rota ou uma `UrlTree` que redireciona para `/login`.
 */
export const authGuard: CanActivateFn = () => {
  const authSessionState = inject(AuthSessionState);
  const router = inject(Router);

  if (!authSessionState.hasSession() || authSessionState.isRefreshTokenExpired()) {
    authSessionState.clearSession();

    return router.createUrlTree(['/login']);
  }

  return true;
};