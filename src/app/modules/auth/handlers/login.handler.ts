import { Injectable } from '@angular/core';
import { tap, type Observable } from 'rxjs';

import { AuthSession } from '../../../core/services/auth-session';
import { AuthRepository } from '../../../data/auth/auth.repository';
import type { LoginCredentialsModel } from '../models/login-credentials.model';

/** Confirma a sessão em memória antes de a página navegar para a área autenticada. */
@Injectable()
export class LoginHandler {
  /**
   * Associa o fluxo de login ao estado consultado pelos guards.
   *
   * @param authRepository Coordena o pré-CSRF e o envio das credenciais.
   * @param authSession Disponibiliza a confirmação de acesso aos guards.
   */
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly authSession: AuthSession,
  ) {}

  /**
   * Registra a sessão somente após a conclusão bem-sucedida das duas etapas do login.
   *
   * @param credentials Credenciais validadas pelo formulário.
   * @returns Confirmação do acesso ou a falha propagada pelo repository.
   */
  authenticate(credentials: LoginCredentialsModel): Observable<void> {
    return this.authRepository.login(credentials)
      .pipe(
        tap(() => this.authSession.setSession()),
      );
  }
}
