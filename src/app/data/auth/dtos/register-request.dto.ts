/** Reúne os dados do cadastro público sem incluir a confirmação de senha. */
export interface RegisterRequestDTO {
  /** Nome informado para a nova conta. */
  name: string;
  /** Endereço de e-mail que identifica a nova conta na API. */
  email: string;
  /** Senha enviada para a criação da conta. */
  password: string;
}
