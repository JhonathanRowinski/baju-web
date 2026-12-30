import { Component, inject, type OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { exhaustMap, Subject } from 'rxjs';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { emailValidator } from '../../../../shared/validators/validation-patterns';
import { LoginHandler } from '../../handlers/login.handler';
import type { LoginCredentialsModel } from '../../models/login-credentials.model';

/** Valida as credenciais de entrada e encaminha o envio ao handler de login. */
@Component({
  selector: 'login-form-component',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
})
export class LoginFormComponent implements OnDestroy {
  private readonly loginHandler = inject(LoginHandler);
  private readonly loginRequests = new Subject<LoginCredentialsModel>();

  /** Bloqueia novos envios enquanto o handler processa os dados. */
  protected readonly isSubmittingLogin = this.loginHandler.isSubmittingLogin;

  /** Apresenta a falha identificada pelo handler. */
  protected readonly loginErrorMessage = this.loginHandler.loginErrorMessage;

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

  /** Ignora envios repetidos e cancela a operação ao sair da rota. */
  constructor() {
    this.loginRequests
      .pipe(
        exhaustMap((credentials) => this.loginHandler.login(credentials)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /** Evita reapresentar uma falha anterior ao retornar ao formulário. */
  ngOnDestroy(): void {
    this.loginErrorMessage.set(null);
  }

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

  /** Exibe os erros pendentes ou encaminha as credenciais validadas ao handler. */
  public submitForm(): void {
    if (this.isSubmittingLogin()) {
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

    this.loginRequests.next(credentials);
  }
}
