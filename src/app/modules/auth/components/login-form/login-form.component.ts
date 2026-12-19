import { Component, Input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { LoginCredentialsModel } from '../../models/login-credentials.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { emailValidator } from '../../../../shared/validators/email.validator';

/**
 * Apresenta os campos do login e emite as credenciais aprovadas pela validação local.
 *
 * A página de login fornece o status da requisição e a mensagem de erro da API.
 */
@Component({
  selector: 'login-form-component',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
})
export class LoginFormComponent {
  /** Indica se a requisição está em andamento e impede um novo envio nesse intervalo. */
  @Input()
  public isSubmittingLogin = false;

  /** Mensagem de falha de autenticação exibida acima do botão Entrar. */
  @Input()
  public loginErrorMessage: string | null = null;

  /** Emite as credenciais válidas para a página iniciar a autenticação. */
  public readonly loginRequested = output<LoginCredentialsModel>();

  /** Grupo de Reactive Forms que concentra os valores e as regras dos campos. */
  public readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, emailValidator],
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  /**
   * Seleciona a mensagem de validação individual após o campo ser marcado como `touched`.
   *
   * @param field - Campo do formulário cujo estado será consultado.
   * @returns Mensagem correspondente ao erro ou `null` quando não há mensagem a exibir.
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
   * Processa o envio do formulário quando a página está disponível para autenticar.
   *
   * Se o grupo estiver inválido, marca todos os controles como `touched` para exibir os erros. Se for
   * válido, emite as credenciais para a página de login.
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
