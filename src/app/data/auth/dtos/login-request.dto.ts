/** Request body expected by the backend login endpoint. */
export interface LoginRequestDTO {
  /** User email sent to the authentication endpoint. */
  email: string;

  /** User password sent to the authentication endpoint. */
  password: string;
}
