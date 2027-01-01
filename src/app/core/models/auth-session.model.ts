/**
 * Indica o que a aplicação sabe sobre o acesso do usuário.
 *
 * - `unverified` indica que a consulta ainda não terminou ou falhou sem confirmar o acesso.
 * - `authenticated` indica que a API confirmou o login ou a sessão atual.
 * - `unauthenticated` indica que o usuário saiu ou que a API rejeitou a renovação da sessão.
 */
export type AuthSessionModel = 'unverified' | 'authenticated' | 'unauthenticated';
