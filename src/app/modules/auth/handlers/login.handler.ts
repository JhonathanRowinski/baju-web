import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, finalize, tap, type Observable } from 'rxjs';

import { AuthSession } from '../../../core/services/auth-session';
import { AuthRepository } from '../../../data/auth/auth.repository';
import type { LoginCredentialsModel } from '../models/login-credentials.model';

/** Confirma a sessão em memória e conduz o usuário para a área autenticada. */
@Injectable()
export class LoginHandler {
  /** Bloqueia envios simultâneos do formulário de login. */
  readonly isSubmittingLogin = signal(false);

  /** Orienta a entrada manual após uma tentativa de autenticação malsucedida. */
  readonly loginErrorMessage = signal<string | null>(null);

  /**
   * Associa o fluxo de login ao estado consultado pelos guards.
   *
   * @param authRepository Coordena o pré-CSRF e o envio das credenciais.
   * @param authSession Disponibiliza a confirmação de acesso aos guards.
   * @param router Abre a página inicial após a confirmação da sessão.
   */
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly authSession: AuthSession,
    private readonly router: Router,
  ) {}

  /**
   * Controla a tentativa manual de entrada e libera o formulário ao terminar.
   *
   * @param credentials E-mail e senha validados no formulário de login.
   * @returns Confirmação do acesso ou conclusão sem emissão após exibir a falha.
   */
  login(credentials: LoginCredentialsModel): Observable<void> {
    this.isSubmittingLogin.set(true);
    this.loginErrorMessage.set(null);

    return this.authenticate(credentials)
      .pipe(
        catchError(() => {
          this.loginErrorMessage.set('Não foi possível entrar. Tente novamente.');
          return EMPTY;
        }),
        finalize(() => this.isSubmittingLogin.set(false)),
      );
  }

  /**
   * Registra a sessão somente após a conclusão bem-sucedida das duas etapas do login.
   *
   * @param credentials Credenciais validadas pelo formulário.
   * @returns Confirmação do acesso ou a falha propagada pelo repository.
   */
  authenticate(credentials: LoginCredentialsModel): Observable<void> {
    return this.authRepository.login(credentials)
      .pipe(
        tap(() => {
          this.authSession.setSession();
          void this.router.navigateByUrl('/');
        }),
      );
  }
}
