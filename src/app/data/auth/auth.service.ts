import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { RegisterRequestDTO } from './dtos/register-request.dto';

/**
 * Centraliza a comunicação com os endpoints de autenticação da API.
 *
 * Disponibiliza as operações de verificação, abertura, renovação e
 * encerramento de sessões, cujo gerenciamento de credenciais é
 * realizado pelo backend através de cookies HttpOnly.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  /** URL base dos endpoints de autenticação da API. */
  private readonly endpoint = `${environment.apiBaseUrl}/auth`;

  /** @param httpClient Cliente que aplica a política de credenciais e o cabeçalho XSRF. */
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Solicita à API a inicialização da pré-sessão necessária
   * para a proteção CSRF do cadastro e do login.
   *
   * @returns Observable cuja resposta bem-sucedida confirma
   * a preparação ou a preservação dos cookies existentes.
   */
  initializePreSession(): Observable<void> {
    return this.httpClient.get<void>(`${this.endpoint}/csrf`);
  }

  /**
   * Consulta a validade da sessão atual junto à API.
   *
   * Utilizado durante a inicialização da aplicação para verificar
   * se o usuário possui uma sessão autenticada.
   *
   * @returns Confirmação HTTP 204 sem corpo, inclusive após uma renovação.
   */
  session(): Observable<void> {
    return this.httpClient.get<void>(`${this.endpoint}/session`);
  }

  /**
   * Envia o cadastro público sem iniciar uma sessão.
   *
   * @param request Nome e credenciais da nova conta.
   * @returns Confirmação sem corpo ou a falha da operação.
   */
  register(request: RegisterRequestDTO): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/register`, request);
  }

  /**
   * Envia as credenciais do usuário para autenticação na API.
   *
   * Quando as credenciais são válidas, o backend estabelece a sessão
   * e disponibiliza os tokens através dos respectivos cookies.
   *
   * @param request Credenciais fornecidas pelo usuário.
   * @returns Observable cuja resposta bem-sucedida confirma o login.
   */
  login(request: LoginRequestDTO): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/login`, request);
  }

  /**
   * Solicita a renovação da sessão através do refresh token
   * apresentado pelo navegador.
   *
   * Quando a renovação é bem-sucedida, o backend rotaciona as
   * credenciais e atualiza os cookies de autenticação.
   *
   * @returns Observable cuja resposta bem-sucedida confirma a renovação.
   */
  refresh(): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/refresh`, {});
  }

  /**
   * Solicita o encerramento da sessão atual, revogando sua validade
   * no backend e removendo os cookies de autenticação e proteção CSRF.
   *
   * @returns Observable cuja resposta bem-sucedida confirma o encerramento da sessão.
   */
  revoke(): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/logout`, {});
  }
}
