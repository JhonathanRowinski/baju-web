
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import { environment } from '../../../environments/environment';
import { AuthSessionResponseDTO } from './dtos/auth-session-response.dto';

/**
 * Comunica-se com os endpoints de autenticação da API.
 *
 * O navegador envia os cookies `HttpOnly` nas requisições. A resposta de login e renovação
 * expõe os horários de expiração ao frontend.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  /** Prefixo dos endpoints de autenticação, derivado da configuração do ambiente. */
  private readonly endpoint = `${environment.apiBaseUrl}/auth`;

  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Envia as credenciais ao endpoint de login. Cabe ao backend gravar os cookies da sessão.
   *
   * @param request - Corpo da requisição no formato aceito pela API.
   * @returns Observable dos horários de expiração retornados pelo backend.
   */
  login(request: LoginRequestDTO): Observable<AuthSessionResponseDTO> {
    return this.httpClient.post<AuthSessionResponseDTO>(`${this.endpoint}/login`, request, {
      withCredentials: true,
    });
  }

  /**
   * Solicita a renovação da sessão com as credenciais enviadas pelo navegador.
   *
   * @returns Observable dos novos prazos de expiração usados para atualizar a sessão.
   */
  refresh(): Observable<AuthSessionResponseDTO> {
    return this.httpClient.post<AuthSessionResponseDTO>(
      `${this.endpoint}/refresh`,
      {},
      { withCredentials: true }
    );
  }

  /**
   * Solicita ao backend a revogação da sessão e a remoção dos cookies de autenticação.
   *
   * @returns Observable que conclui quando a API responde ao pedido de logout.
   */
  logout(): Observable<void> {
    return this.httpClient.post<void>(
      `${this.endpoint}/logout`,
      {},
      { withCredentials: true }
    );
  }
}
