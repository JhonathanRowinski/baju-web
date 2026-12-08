import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
import type { AuthSessionModel } from '../../../core/models/auth-session.model';
import type { LoginCredentialsModel } from '../models/login-credentials.model';
import { AuthSessionState } from '../../../core/services/auth-session.state';
import { AuthRepository } from '../../../data/auth/auth.repository';

/**
 * Coordena o login no módulo de autenticação.
 *
 * Delega a requisição ao `AuthRepository` e registra a sessão para que a página possa
 * navegar após a autenticação.
 */
@Injectable()
export class LoginHandler {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly authSessionState: AuthSessionState,
  ) {}

  /**
   * Encaminha as credenciais ao repository e registra os metadados recebidos antes de
   * disponibilizar o resultado à página.
   *
   * @param credentials - Credenciais validadas pelo formulário de login.
   * @returns Observable que emite os metadados após o registro da sessão ou propaga a falha da API.
   */
  authenticate(credentials: LoginCredentialsModel): Observable<AuthSessionModel> {
    return this.authRepository.login(credentials).pipe(
      map((session) => {
        this.authSessionState.setSession(session);
        return session;
      }),
    );
  }
}
