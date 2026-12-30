import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, finalize, switchMap, type Observable } from 'rxjs';

import { AuthRepository } from '../../../data/auth/auth.repository';
import type { RegisterCredentialsModel } from '../models/register-credentials.model';
import { LoginHandler } from './login.handler';

/** Coordena o cadastro e delega a autenticação da nova conta ao fluxo de login. */
@Injectable()
export class RegisterHandler {
  /** Mantém o envio bloqueado até o fim do cadastro e do login automático. */
  readonly isSubmittingRegister = signal(false);

  /** Mensagem apresentada quando a criação da conta falha. */
  readonly registerErrorMessage = signal<string | null>(null);

  /**
   * Reúne as operações independentes de cadastro e autenticação.
   *
   * @param authRepository Prepara o CSRF e solicita o cadastro.
   * @param loginHandler Confirma a sessão e conduz o usuário à página inicial.
   * @param router Conduz ao login manual se a autenticação automática falhar.
   */
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly loginHandler: LoginHandler,
    private readonly router: Router,
  ) {}

  /**
   * Inicia o login somente após a criação da conta. Se a autenticação falhar,
   * apresenta a entrada manual sem repetir o cadastro.
   *
   * @param registration Nome e credenciais validados pelo formulário.
   * @returns Confirmação do acesso ou conclusão sem emissão após tratar a falha.
   */
  register(registration: RegisterCredentialsModel): Observable<void> {
    this.isSubmittingRegister.set(true);
    this.registerErrorMessage.set(null);

    const { email, password } = registration;

    return this.authRepository.register(registration)
      .pipe(
        catchError((error: unknown) => {
          const conflict = error instanceof HttpErrorResponse && error.status === 409;
          this.registerErrorMessage.set(
            conflict
              ? 'Este e-mail já está cadastrado.'
              : 'Não foi possível criar a conta. Tente novamente.',
          );
          return EMPTY;
        }),
        switchMap(() => this.loginHandler.authenticate({ email, password })),
        catchError(() => {
          this.loginHandler.loginErrorMessage.set(
            'Conta criada, mas não foi possível entrar automaticamente. Faça login para continuar.',
          );
          void this.router.navigateByUrl('/login', { replaceUrl: true });
          return EMPTY;
        }),
        finalize(() => this.isSubmittingRegister.set(false)),
      );
  }
}
