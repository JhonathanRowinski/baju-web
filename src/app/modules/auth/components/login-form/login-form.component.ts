import { Component, inject, type OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { exhaustMap, Subject } from 'rxjs';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { emailValidator } from '../../../../shared/validators/validation-patterns';
import { LoginHandler } from '../../handlers/login.handler';
import type { LoginCredentialsModel } from '../../models/login-credentials.model';

/**
 * Exibe o formulário de login, valida o e-mail e exige uma senha preenchida.
 *
 * Envia as credenciais ao `LoginHandler` e mostra a mensagem de erro se a tentativa falhar.
 */
@Component({
  selector: 'login-form-component',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
})
export class LoginFormComponent implements OnDestroy {
  /** Handler que envia as credenciais e informa o resultado da tentativa de login. */
  private readonly loginHandler = inject(LoginHandler);

  /** Recebe o e-mail e a senha a cada envio válido do formulário de login. */
  private readonly loginRequests = new Subject<LoginCredentialsModel>();

  /** Indica se a tentativa de login ainda está em andamento. */
  protected readonly isSubmittingLogin = this.loginHandler.isSubmittingLogin;

  /** Mensagem da última falha de login ou `null` quando não há erro para exibir. */
  protected readonly loginErrorMessage = this.loginHandler.loginErrorMessage;

  /** Campos de e-mail e senha do login, com os valores e as regras de validação de cada um. */
  public readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, emailValidator],
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  /** Envia uma tentativa de login por vez e cancela a inscrição quando o formulário é destruído. */
  constructor() {
    this.loginRequests
      .pipe(
        exhaustMap((credentials) => this.loginHandler.login(credentials)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /** Limpa a mensagem de erro ao sair do login para que ela não reapareça na próxima visita. */
  ngOnDestroy(): void {
    this.loginErrorMessage.set(null);
  }

  /**
   * Escolhe a mensagem de erro do campo de login indicado.
   *
   * @param field - Campo de e-mail ou senha consultado pelo formulário.
   * @returns Mensagem do erro ou `null` se o campo for válido ou ainda não estiver marcado como tocado.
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
      return 'Informe um e-mail válido.';
    }

    return 'Campo inválido.';
  }

  /**
   * Mostra os erros de preenchimento ou envia o e-mail e a senha para autenticação.
   *
   * Ignora o envio se já houver uma tentativa em andamento.
   */
  public submitForm(): void {
    if (this.isSubmittingLogin()) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    // O login remove espaços das extremidades do e-mail e preserva a senha como foi digitada.
    const credentials: LoginCredentialsModel = {
      email: this.loginForm.controls.email.value.trim(),
      password: this.loginForm.controls.password.value,
    };

    this.loginRequests.next(credentials);
  }
}
