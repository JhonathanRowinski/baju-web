import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, finalize, switchMap, type Observable } from 'rxjs';

import { getApiErrorMessage } from '../../../core/models/error-response.model';
import { ToastService } from '../../../core/services/toast.service';
import { AuthRepository } from '../../../data/auth/auth.repository';
import type { RegisterCredentialsModel } from '../models/register-credentials.model';
import { LoginHandler } from './login.handler';

/**
 * Cria a conta e tenta entrar com as mesmas credenciais.
 *
 * Se a conta já foi criada e apenas o login falhar, orienta o usuário a entrar manualmente.
 */
@Injectable()
export class RegisterHandler {
  /** Indica se a criação da conta ou o login automático ainda está em andamento. */
  readonly isSubmittingRegister = signal(false);

  /** Mensagem exibida no formulário quando a criação da conta falha ou `null` se não houver erro. */
  readonly registerErrorMessage = signal<string | null>(null);

  /**
   * Recebe os serviços usados no cadastro e na primeira tentativa de login.
   *
   * @param authRepository Prepara a proteção CSRF e envia os dados da nova conta à API.
   * @param loginHandler Autentica o usuário com o e-mail e a senha do cadastro.
   * @param router Abre o formulário de login se a entrada automática falhar.
   * @param toast Exibe a orientação para entrar manualmente, inclusive após a troca de página.
   */
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly loginHandler: LoginHandler,
    private readonly router: Router,
    private readonly toast: ToastService,
  ) {}

  /**
   * Solicita a criação da conta e tenta fazer login assim que a API confirma o cadastro.
   *
   * Se a criação falhar, mostra o erro no formulário. Se apenas o login falhar, abre a tela
   * de login e exibe um toast informando que a conta já foi criada.
   *
   * @param registration Nome, e-mail e senha validados no cadastro.
   * @returns Emite a confirmação do login automático ou conclui sem emitir após tratar uma falha.
   */
  register(registration: RegisterCredentialsModel): Observable<void> {
    this.isSubmittingRegister.set(true);
    this.registerErrorMessage.set(null);

    const { email, password } = registration;

    return this.authRepository.register(registration)
      .pipe(
        catchError((error: unknown) => {
          this.registerErrorMessage.set(
            getApiErrorMessage(error) ?? 'Não foi possível criar a conta. Tente novamente.',
          );
          return EMPTY;
        }),
        switchMap(() => this.loginHandler.authenticate({ email, password })),
        catchError(() => {
          this.toast.show(
            'Sua conta foi criada. Faça login para continuar.',
            'Falha no login automático',
            'error',
          );
          void this.router.navigateByUrl('/login', { replaceUrl: true });
          return EMPTY;
        }),
        finalize(() => this.isSubmittingRegister.set(false)),
      );
  }
}
