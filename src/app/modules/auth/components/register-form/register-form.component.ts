import { Component, inject, type OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { exhaustMap, Subject } from 'rxjs';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import {
  emailValidator,
  nameValidator,
  type PASSWORD_PATTERNS,
  passwordValidator,
} from '../../../../shared/validators/validation-patterns';
import { RegisterHandler } from '../../handlers/register.handler';
import type { RegisterCredentialsModel } from '../../models/register-credentials.model';

/** Valida os dados da nova conta e mantém a confirmação de senha restrita ao formulário. */
@Component({
  selector: 'register-form-component',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.scss',
})
export class RegisterFormComponent implements OnDestroy {
  private readonly registerHandler = inject(RegisterHandler);
  private readonly registerRequests = new Subject<RegisterCredentialsModel>();

  /** Bloqueia novos envios enquanto o handler processa os dados. */
  protected readonly isSubmittingRegister = this.registerHandler.isSubmittingRegister;

  /** Apresenta a falha identificada pelo handler. */
  protected readonly registerErrorMessage = this.registerHandler.registerErrorMessage;

  /** Relaciona cada item da lista à chave de erro produzida pelo validador da senha. */
  protected readonly passwordRequirements = [
    { key: 'minimumLength', label: '8 caracteres ou mais' },
    { key: 'uppercase', label: 'Uma letra maiúscula' },
    { key: 'lowercase', label: 'Uma letra minúscula' },
    { key: 'digit', label: 'Um número' },
    { key: 'specialCharacter', label: 'Um caractere especial' },
  ] satisfies { key: keyof typeof PASSWORD_PATTERNS; label: string }[];

  /** Reavalia a correspondência sempre que uma das senhas muda. */
  public readonly registerForm = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, nameValidator],
      }),

      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, emailValidator],
      }),

      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, passwordValidator],
      }),

      passwordConfirmation: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    {
      validators: (group) =>
        group.value.password === group.value.passwordConfirmation
          ? null
          : { passwordMismatch: true },
    },
  );

  /** Ignora envios repetidos e cancela a operação ao sair da rota. */
  constructor() {
    this.registerRequests
      .pipe(
        exhaustMap((credentials) => this.registerHandler.register(credentials)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /** Evita reapresentar uma falha anterior ao retornar ao formulário. */
  ngOnDestroy(): void {
    this.registerErrorMessage.set(null);
  }

  /** Conta os requisitos atendidos com base nos mesmos erros que bloqueiam o envio. */
  protected get completedRequirements(): number {
    const password = this.registerForm.controls.password;

    if (!password.value) {
      return 0;
    }

    return this.passwordRequirements.filter(({ key }) => !password.hasError(key)).length;
  }

  /**
   * Associa a divergência de senhas à confirmação e os demais erros ao campo tocado.
   *
   * @param field Campo consultado pelo template.
   * @returns Mensagem de validação ou null quando não há erro a exibir.
   */
  public getValidationMessage(
    field: 'name' | 'email' | 'passwordConfirmation',
  ): string | null {
    const control = this.registerForm.controls[field];

    if (!control.touched) {
      return null;
    }

    if (field === 'passwordConfirmation') {
      if (control.hasError('required')) {
        return 'Confirme sua senha.';
      }

      return this.registerForm.hasError('passwordMismatch')
        ? 'As senhas não coincidem.'
        : null;
    }

    if (control.valid) {
      return null;
    }

    if (field === 'name') {
      if (control.hasError('required')) {
        return 'Informe seu nome.';
      }

      return control.hasError('maxlength')
        ? 'Nome deve ter no máximo 100 caracteres.'
        : 'Use apenas letras e números, com um único espaço entre palavras.';
    }

    return control.hasError('required')
      ? 'Informe seu e-mail.'
      : 'Informe um e-mail válido.';
  }

  /** Exibe os erros pendentes ou envia somente os três campos do contrato de cadastro. */
  public submitForm(): void {
    if (this.isSubmittingRegister()) {
      return;
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.registerForm.getRawValue();

    this.registerRequests.next({
      name: name.trim().normalize('NFC'),
      email: email.trim(),
      password: password
    });
  }
}
