/**
 * Representa o corpo enviado ao endpoint de login, conforme o contrato da API.
 */
export interface LoginRequestDTO {
  email: string;
  password: string;
}
