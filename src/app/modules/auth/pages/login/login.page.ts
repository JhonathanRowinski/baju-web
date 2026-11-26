import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { LoginHandler } from '../../../../application/auth/login.handler';
import type { LoginCredentialsModel } from '../../../../application/auth/models/login-credentials.model';
import { LoginFormComponent } from '../../components/login-form/login-form.component';

/**
 * Hosts the login form and coordinates authentication feedback and navigation.
 * Delegates the authentication flow and session initialization to the application handler.
 */
@Component({
  selector: 'login-page-component',
  standalone: true,
  imports: [LoginFormComponent],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPageComponent {
  /** Application handler responsible for authentication and session initialization. */
  private readonly loginHandler = inject(LoginHandler);

  /** Handles navigation after the authentication flow is completed. */
  private readonly router = inject(Router);

  /** Indicates whether the login request is currently in progress. */
  public readonly isSubmittingLogin = signal(false);

  /** Holds the generic request error message currently displayed by the form. */
  public readonly loginErrorMessage = signal<string | null>(null);

  /**
   * Starts authentication and manages the loading, error, and navigation feedback.
   * @param credentials Email and password emitted by the login form.
   */
  public onLoginRequested(credentials: LoginCredentialsModel): void {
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
