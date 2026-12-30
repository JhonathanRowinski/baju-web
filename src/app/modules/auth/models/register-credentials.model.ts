/** Reúne os dados do cadastro público sem incluir a confirmação de senha. */
export interface RegisterCredentialsModel {
  /** Nome informado para a nova conta. */
  name: string;
  /** E-mail informado para identificar a nova conta. */
  email: string;
  /** Senha escolhida para a nova conta. */
  password: string;
}
