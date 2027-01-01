import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSession } from '../services/auth-session';

/**
 * Decide se o usuário pode abrir uma página protegida.
 *
 * @returns `true` para uma sessão autenticada, a rota de login para uma sessão encerrada
 *   ou `false` para cancelar a navegação enquanto a sessão estiver indefinida.
 */
export const authGuard: CanActivateFn = () => {
  const session = inject(AuthSession).currentSession();
  const router = inject(Router);

  if (session === 'unauthenticated') {
    return router.createUrlTree(['/login']);
  }

  return session === 'authenticated';
};

/**
 * Decide se o usuário pode abrir o login ou o cadastro.
 *
 * @returns A rota inicial se o usuário já estiver autenticado. Nos demais casos, retorna `true`,
 *   inclusive quando a API ainda não confirmou o estado da sessão.
 */
export const loginGuard: CanActivateFn = () => {
  const session = inject(AuthSession).currentSession();
  const router = inject(Router);

  if (session === 'authenticated') {
    return router.createUrlTree(['/']);
  }

  return true;
};
