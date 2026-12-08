/**
 * Representa o corpo retornado pela API no login e na renovação.
 *
 * A resposta contém os horários de expiração. Os tokens são enviados separadamente
 * em cookies `HttpOnly`.
 */
export interface AuthSessionResponseDTO {
  /** Horário de expiração do access token em UTC, usado para decidir quando renovar a sessão. */
  accessTokenExpiresAtUtc: string;

  /** Horário de expiração do refresh token em UTC, usado para verificar se a renovação é possível. */
  refreshTokenExpiresAtUtc: string;
}
