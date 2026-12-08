import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { AuthApiService } from './auth.api.service';
import type { AuthSessionModel } from '../../core/models/auth-session.model';
import type { LoginRequestDTO } from './dtos/login-request.dto';

/**
 * Expõe as operações de acesso aos dados de autenticação.
 *
 * Encaminha os pedidos ao `AuthApiService` e fornece os metadados no formato do modelo de sessão.
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly authApiService: AuthApiService) {}

  /**
   * Encaminha as credenciais à API no início do caso de uso de login.
   *
   * @param request - Credenciais no formato esperado pela API.
   * @returns Observable com os horários de expiração retornados pela API.
   */
  login(request: LoginRequestDTO): Observable<AuthSessionModel> {
    return this.authApiService.login(request);
  }

  /**
   * Delega ao serviço HTTP a solicitação de renovação dos tokens.
   *
   * @returns Observable com os horários de expiração da sessão renovada.
   */
  refresh(): Observable<AuthSessionModel> {
    return this.authApiService.refresh();
  }

  /**
   * Delega ao serviço HTTP o pedido de revogação da sessão.
   *
   * @returns Observable que conclui quando a API responde ao pedido.
   */
  logout(): Observable<void> {
    return this.authApiService.logout();
  }
}
