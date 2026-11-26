/**
 * Contains the expiration metadata of the authenticated session.
 *
 * Received after login or refresh and stored in memory by AuthSessionState.
 * Authentication tokens remain exclusively in HttpOnly cookies.
 */
export interface AuthSessionResponseDTO {
  /** UTC expiration date of the access token. */
  accessTokenExpiresAtUtc: string;

  /** UTC expiration date of the refresh token. */
  refreshTokenExpiresAtUtc: string;
}
