/**
 * Representa as credenciais que o formulário entrega ao handler para iniciar o login.
 */
export interface LoginCredentialsModel {
  /** E-mail informado no formulário de entrada. */
  email: string;
  /** Senha fornecida para a tentativa atual de autenticação. */
  password: string;
}
