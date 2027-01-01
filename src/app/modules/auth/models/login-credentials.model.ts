/**
 * Dados que o `LoginHandler` usa para entrar na conta pelo formulário ou após o cadastro.
 */
export interface LoginCredentialsModel {
  /** E-mail da conta, sem espaços nas extremidades. */
  email: string;

  /** Senha da conta, preservada como o usuário a digitou. */
  password: string;
}
