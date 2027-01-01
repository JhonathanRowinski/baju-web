/** Define os campos que o `AuthService` envia à API para criar uma conta. */
export interface RegisterRequestDTO {
  /** Nome que a API deve salvar na nova conta. */
  name: string;

  /** E-mail que identificará a conta nos próximos logins. */
  email: string;

  /** Senha escolhida pelo usuário para acessar a nova conta. */
  password: string;
}
