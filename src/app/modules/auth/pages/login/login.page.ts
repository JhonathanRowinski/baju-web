import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { LoginHandler } from '../../../../application/auth/login.handler';
import type { LoginCredentialsModel } from '../../../../application/auth/models/login-credentials.model';
import { LoginFormComponent } from '../../components/login-form/login-form.component';

/** Hosts the login form and coordinates the login use case and request feedback. */
@Component({
  selector: 'login-page-component',
  standalone: true,
  imports: [LoginFormComponent],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPageComponent {
  /** Application use case that authenticates the supplied login credentials. */
  private readonly loginHandler = inject(LoginHandler);

  /** Indicates whether the login request is currently in progress. */
  public readonly isSubmittingLogin = signal(false);

  /** Holds the generic request error message currently displayed by the form. */
  public readonly loginErrorMessage = signal<string | null>(null);

  /**
   * Called when the login form emits valid credentials; starts authentication and manages loading/error feedback.
   * @param credentials Email and password emitted by the login form.
   */
  public onLoginRequested(credentials: LoginCredentialsModel): void {
    this.isSubmittingLogin.set(true);
    this.loginErrorMessage.set(null);

    this.loginHandler
      .authenticate(credentials)
      .pipe(finalize(() => this.isSubmittingLogin.set(false)))
      .subscribe({
        error: () => {
          this.loginErrorMessage.set('Não foi possível entrar. Tente novamente.');
        },
      });
  }
}
