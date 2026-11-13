/** Credentials submitted by a user to start the login use case. */
export interface LoginCredentialsModel {
  /** Email address entered in the login form. */
  email: string;

  /** Password entered in the login form. */
  password: string;
}
