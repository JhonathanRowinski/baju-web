import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { RegisterRequestDTO } from './dtos/register-request.dto';

/**
 * Envia à API as requisições de cadastro, login e gerenciamento da sessão.
 *
 * O navegador envia os cookies de autenticação definidos pela API. As chamadas retornam ao
 * `AuthRepository`, que coordena a ordem das operações e o estado da sessão.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  /** Endereço comum a todas as rotas de autenticação da API. */
  private readonly endpoint = `${environment.apiBaseUrl}/auth`;

  /**
   * Recebe o cliente HTTP configurado pela aplicação.
   *
   * @param httpClient Cliente que envia as requisições pelo interceptor de autenticação.
   */
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Pede à API que prepare os cookies de proteção CSRF antes do login ou do cadastro.
   *
   * @returns Emite uma confirmação sem corpo quando a API prepara ou mantém os cookies.
   *   Se a preparação falhar, repassa o erro HTTP.
   */
  initializePreSession(): Observable<void> {
    return this.httpClient.get<void>(`${this.endpoint}/csrf`);
  }

  /**
   * Pergunta à API se os cookies do navegador identificam uma sessão válida.
   *
   * @returns Emite uma confirmação sem corpo no HTTP 204. Pode terminar sem emitir se a sessão
   *   for encerrada durante a consulta. As demais falhas são repassadas ao repository.
   */
  session(): Observable<void> {
    return this.httpClient.get<void>(`${this.endpoint}/session`);
  }

  /**
   * Envia os dados para criar uma conta. O login é solicitado em uma chamada separada.
   *
   * @param request Nome, e-mail e senha da nova conta.
   * @returns Emite a confirmação da criação da conta ou repassa o erro HTTP.
   */
  register(request: RegisterRequestDTO): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/register`, request);
  }

  /**
   * Envia o e-mail e a senha para a API iniciar uma sessão.
   *
   * Se o login for aceito, a API define os cookies de autenticação no navegador.
   *
   * @param request Credenciais usadas para entrar na conta.
   * @returns Emite a confirmação do login ou repassa o erro HTTP.
   */
  login(request: LoginRequestDTO): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/login`, request);
  }

  /**
   * Solicita novas credenciais usando o refresh token enviado pelo navegador.
   *
   * @returns Emite uma confirmação quando a API atualiza os cookies ou repassa o erro HTTP.
   */
  refresh(): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/refresh`, {});
  }

  /**
   * Solicita à API que encerre a sessão e remova os cookies de autenticação e de proteção CSRF.
   *
   * @returns Emite a confirmação da saída ou repassa o erro HTTP. Pode terminar sem emitir
   *   se a sessão for encerrada enquanto a chamada estiver em andamento.
   */
  revoke(): Observable<void> {
    return this.httpClient.post<void>(`${this.endpoint}/logout`, {});
  }
}
