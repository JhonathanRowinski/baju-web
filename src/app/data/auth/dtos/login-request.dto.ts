/**
 * Representa o corpo enviado ao endpoint de login, conforme o contrato da API.
 */
export interface LoginRequestDTO {
  /** Endereço de e-mail que identifica a conta na API. */
  email: string;
  /** Senha enviada para validação pelo servidor. */
  password: string;
}
