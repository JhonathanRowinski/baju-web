/**
 * Represents the authentication session metadata returned by the API.
 */
export interface AuthSessionModel {
  /** UTC expiration date of the access token. */
  accessTokenExpiresAtUtc: string;

  /** UTC expiration date of the refresh token. */
  refreshTokenExpiresAtUtc: string;
}
