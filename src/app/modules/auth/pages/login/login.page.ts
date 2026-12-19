import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { LoginHandler } from '../../handlers/login.handler';
import type { LoginCredentialsModel } from '../../models/login-credentials.model';
import { LoginArtComponent } from '../../components/login-art/login-art.component';
import { LoginFormComponent } from '../../components/login-form/login-form.component';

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
  private readonly loginHandler = inject(LoginHandler);

  private readonly router = inject(Router);

  /** Indica se o formulário deve exibir o carregamento e bloquear um novo envio. */
  public readonly isSubmittingLogin = signal(false);

  /** Mensagem geral exibida no formulário quando a autenticação falha. */
  public readonly loginErrorMessage = signal<string | null>(null);

  /**
   * Inicia a autenticação, atualiza o estado de carregamento e trata o resultado.
   *
   * Descarta novos envios enquanto a requisição está em andamento. Ao obter sucesso, navega para
   * a rota inicial. Em caso de falha, exibe a mensagem geral de autenticação.
   *
   * @param credentials - E-mail e senha emitidos pelo formulário após a validação local.
   */
  public onLoginRequested(credentials: LoginCredentialsModel): void {
    if (this.isSubmittingLogin()) {
      return;
    }

    this.isSubmittingLogin.set(true);
    this.loginErrorMessage.set(null);

    this.loginHandler
      .authenticate(credentials)
      .pipe(finalize(() => this.isSubmittingLogin.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/');
        },
        error: () => {
          this.loginErrorMessage.set('Não foi possível entrar. Tente novamente.');
        },
      });
  }
}
