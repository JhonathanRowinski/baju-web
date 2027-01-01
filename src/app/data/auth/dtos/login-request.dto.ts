/**
 * Define os campos que o `AuthService` envia à API para autenticar uma conta.
 */
export interface LoginRequestDTO {
  /** E-mail que identifica a conta na tentativa de login. */
  email: string;

  /** Senha que a API deve conferir para autorizar o acesso. */
  password: string;
}
