import { Component, Input, output, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import type { LoginCredentialsModel } from '../../../../application/auth/models/login-credentials.model';
import { createLoginForm } from '../../forms/login-form';

/**
 * Presents the login fields, validates their values, and emits valid credentials.
 * Request state and API errors are provided by the hosting login page.
 */
@Component({
  selector: 'login-form-component',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
})
export class LoginFormComponent {
  /** Whether a login request is currently being processed by the hosting page. */
  @Input()
  public isSubmittingLogin = false;

  /** General request error to display below the submit button, if one exists. */
  @Input()
  public loginErrorMessage: string | null = null;

  /** Emits the entered credentials after the form passes local validation. */
  public readonly loginRequested = output<LoginCredentialsModel>();

  /** Reactive form group containing the email and password controls. */
  public readonly loginForm = createLoginForm();

  /** Controls whether the password input is displayed as plain text. */
  public readonly isPasswordVisible = signal(false);

  /** Called by the password visibility button to switch between masked and plain-text input. */
  public togglePasswordVisibility(): void {
    this.isPasswordVisible.update((isVisible) => !isVisible);
  }

  /**
   * Used by the template to display validation feedback for a touched email or password field.
   * @param field The login field to inspect.
   * @returns Its validation message, or `null` when no message should be displayed.
   */
  public getValidationMessage(field: 'email' | 'password'): string | null {
    const control = this.loginForm.controls[field];

    if (!control.touched || control.valid) {
      return null;
    }

    if (control.hasError('required')) {
      return field === 'email' ? 'Informe seu email.' : 'Informe sua senha.';
    }

    if (field === 'email' && control.hasError('email')) {
      return 'Informe um email válido.';
    }

    if (field === 'password' && control.hasError('minlength')) {
      return 'A senha deve ter pelo menos 8 caracteres.';
    }

    return 'Campo inválido.';
  }

  /**
   * Called by the form's `ngSubmit` event when the user clicks Login or presses Enter.
   * Reveals validation errors or emits valid credentials to the login page.
   */
  public submitForm(): void {
    if (this.isSubmittingLogin) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const credentials: LoginCredentialsModel = {
      email: this.loginForm.controls.email.value,
      password: this.loginForm.controls.password.value,
    };

    this.loginRequested.emit(credentials);
  }
}
