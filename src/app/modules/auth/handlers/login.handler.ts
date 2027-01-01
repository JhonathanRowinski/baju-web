import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, finalize, tap, type Observable } from 'rxjs';

import { getApiErrorMessage } from '../../../core/models/error-response.model';
import { AuthSession } from '../../../core/services/auth-session';
import { AuthRepository } from '../../../data/auth/auth.repository';
import type { LoginCredentialsModel } from '../models/login-credentials.model';

/**
 * Autentica o usuário e abre a página inicial quando a API confirma o login.
 *
 * O login manual e o login após o cadastro compartilham a autenticação, mas exibem erros diferentes.
 */
@Injectable()
export class LoginHandler {
  /** Indica se o usuário está aguardando a resposta do login manual. */
  readonly isSubmittingLogin = signal(false);

  /** Mensagem de erro exibida no formulário de login ou `null` quando não há erro. */
  readonly loginErrorMessage = signal<string | null>(null);

  /**
   * Recebe os serviços usados para autenticar o usuário e abrir a página inicial.
   *
   * @param authRepository Prepara a proteção CSRF e envia o e-mail e a senha à API.
   * @param authSession Guarda a confirmação de acesso consultada pelos guards.
   * @param router Abre a página inicial após o login.
   */
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly authSession: AuthSession,
    private readonly router: Router,
  ) {}

  /**
   * Processa o envio do formulário de login e atualiza o estado do botão de entrada.
   *
   * Se o login falhar, mostra a mensagem e o detalhe enviados pela API, quando disponíveis.
   * Usa uma mensagem local se a resposta não contiver uma mensagem pública válida.
   *
   * @param credentials E-mail e senha informados no formulário de login.
   * @returns Emite a confirmação do login ou, em caso de erro, mostra a falha e conclui sem emitir.
   */
  login(credentials: LoginCredentialsModel): Observable<void> {
    this.isSubmittingLogin.set(true);
    this.loginErrorMessage.set(null);

    return this.authenticate(credentials)
      .pipe(
        catchError((error: unknown) => {
          this.loginErrorMessage.set(
            getApiErrorMessage(error, { includeDetail: true }) ??
              'Não foi possível entrar. Tente novamente.',
          );
          return EMPTY;
        }),
        finalize(() => this.isSubmittingLogin.set(false)),
      );
  }

  /**
   * Autentica o usuário, registra a sessão e inicia a navegação para a página inicial.
   *
   * O login manual mostra a falha no formulário. Após o cadastro, o `RegisterHandler` usa um toast
   * para explicar que a conta foi criada e que o usuário precisa entrar manualmente.
   *
   * @param credentials E-mail e senha do login ou da conta recém-criada.
   * @returns Emite a confirmação do login ou repassa o erro a quem solicitou a autenticação.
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
