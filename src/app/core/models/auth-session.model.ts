/**
 * Representa os horários de expiração usados pela aplicação para gerenciar a sessão.
 *
 * O interceptor e o guard consultam esses metadados. Os tokens ficam em cookies `HttpOnly`.
 */
export interface AuthSessionModel {
  /** Expiração do access token em UTC, usada pelo interceptor para decidir quando renová-lo. */
  accessTokenExpiresAtUtc: string;

  /** Expiração do refresh token em UTC, usada para verificar se a sessão pode ser renovada. */
  refreshTokenExpiresAtUtc: string;
}
