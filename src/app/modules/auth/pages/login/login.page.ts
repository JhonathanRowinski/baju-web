import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, EMPTY, exhaustMap, finalize, Subject } from 'rxjs';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { LoginArtComponent } from '../../components/login-art/login-art.component';
import { LoginFormComponent } from '../../components/login-form/login-form.component';
import { LoginHandler } from '../../handlers/login.handler';
import type { LoginCredentialsModel } from '../../models/login-credentials.model';

/**
 * Coordena a autenticação e o retorno visual no componente de página do login.
 *
 * Delega a requisição e o registro da sessão ao `LoginHandler` antes da navegação inicial.
 */
@Component({
  selector: 'login-page-component',
  standalone: true,
  imports: [LoginArtComponent, LoginFormComponent, ButtonComponent],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPageComponent {
  /** Confirma a sessão antes de liberar a navegação. */
  private readonly loginHandler = inject(LoginHandler);

  /** Conduz o usuário à página inicial após a autenticação. */
  private readonly router = inject(Router);

  /** Recebe as credenciais validadas a cada tentativa de entrada. */
  private readonly loginRequests = new Subject<LoginCredentialsModel>();

  /** Indica se o formulário deve exibir o carregamento e bloquear um novo envio. */
  public readonly isSubmittingLogin = signal(false);

  /** Mensagem geral exibida no formulário quando a autenticação falha. */
  public readonly loginErrorMessage = signal<string | null>(null);

  /**
   * Ignora novos envios desde o início do pré-CSRF até o término do login.
   * O tratamento de erro interno permite outra tentativa sem recriar a página.
   */
  constructor() {
    this.loginRequests
      .pipe(
        exhaustMap((credentials) => {
          this.isSubmittingLogin.set(true);
          this.loginErrorMessage.set(null);

          return this.loginHandler.authenticate(credentials)
            .pipe(
              catchError(() => {
                this.loginErrorMessage.set('Não foi possível entrar. Tente novamente.');
                return EMPTY;
              }),
              finalize(() => this.isSubmittingLogin.set(false)),
            );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        void this.router.navigateByUrl('/');
      });
  }

  /**
   * Encaminha a tentativa de login validada pelo formulário.
   *
   * @param credentials E-mail e senha enviados pelo usuário.
   */
  public onLoginRequested(credentials: LoginCredentialsModel): void {
    this.loginRequests.next(credentials);
  }
}
