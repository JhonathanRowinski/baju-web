/**
 * Representa o estado de autenticação do usuário no frontend,
 * determinado a partir da validação da sessão pela API.
 *
 * - unverified: a sessão ainda não foi verificada.
 * - authenticated: a API confirmou uma sessão válida.
 * - unauthenticated: não existe uma sessão válida ou recuperável.
 */
export type AuthSessionModel = 'unverified' | 'authenticated' | 'unauthenticated';
