/** Response body currently expected from the backend login endpoint. */
export interface LoginResponseDTO {
  /** Access token issued for the authenticated session. */
  accessToken: string;

  /** Rotating refresh token issued for the authenticated session. */
  refreshToken: string;

  /** Token scheme used in the authorization header. */
  tokenType: string;

  /** UTC expiration time of the access token. */
  accessTokenExpiresAtUtc: string;

  /** UTC expiration time of the refresh token. */
  refreshTokenExpiresAtUtc: string;
}
