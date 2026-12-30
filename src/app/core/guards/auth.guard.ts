import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSession } from '../services/auth-session';

/**
 * Restringe o acesso às rotas protegidas aos usuários cuja
 * sessão foi confirmada pela API.
 *
 * Redireciona usuários não autenticados para o login e bloqueia
 * a navegação enquanto a validade da sessão for indeterminada.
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
 * Impede que usuários autenticados acessem as páginas de login e cadastro,
 * redirecionando-os para a página inicial da aplicação.
 */
export const loginGuard: CanActivateFn = () => {
  const session = inject(AuthSession).currentSession();
  const router = inject(Router);

  if (session === 'authenticated') {
    return router.createUrlTree(['/']);
  }

  return true;
};
