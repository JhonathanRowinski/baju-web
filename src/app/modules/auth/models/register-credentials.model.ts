/**
 * Dados que o formulário entrega ao `RegisterHandler` para criar a conta.
 *
 * A confirmação da senha serve apenas para a comparação no formulário.
 */
export interface RegisterCredentialsModel {
  /** Nome com acentos normalizados e sem espaços nas extremidades. */
  name: string;

  /** E-mail da nova conta, sem espaços nas extremidades. */
  email: string;

  /** Senha escolhida pelo usuário e reutilizada no login automático. */
  password: string;
}
