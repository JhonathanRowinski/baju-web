import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSessionState } from '../services/auth-session.state';

/**
 * Prevents unauthenticated users from accessing protected routes.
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