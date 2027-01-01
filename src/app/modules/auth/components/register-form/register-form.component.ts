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

/**
 * Exibe o formulário de criação de conta e mostra os requisitos da senha conforme o usuário digita.
 *
 * Compara as duas senhas no próprio formulário e envia apenas nome, e-mail e senha ao `RegisterHandler`.
 */
@Component({
  selector: 'register-form-component',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.scss',
})
export class RegisterFormComponent implements OnDestroy {
  /** Handler que solicita a criação da conta e tenta fazer login em seguida. */
  private readonly registerHandler = inject(RegisterHandler);

  /** Recebe os dados da nova conta a cada envio válido do formulário. */
  private readonly registerRequests = new Subject<RegisterCredentialsModel>();

  /** Indica se a criação da conta ou o login automático está em andamento. */
  protected readonly isSubmittingRegister = this.registerHandler.isSubmittingRegister;

  /** Mensagem da última falha ao criar a conta ou `null` quando não há erro para exibir. */
  protected readonly registerErrorMessage = this.registerHandler.registerErrorMessage;

  /**
   * Requisitos exibidos abaixo da senha, na ordem em que aparecem no formulário.
   * Cada item contém o texto visível (`label`) e a chave do erro que indica uma regra pendente (`key`).
   */
  protected readonly passwordRequirements = [
    { key: 'minimumLength', label: '8 caracteres ou mais' },
    { key: 'uppercase', label: 'Uma letra maiúscula' },
    { key: 'lowercase', label: 'Uma letra minúscula' },
    { key: 'digit', label: 'Um número' },
    { key: 'specialCharacter', label: 'Um caractere especial' },
  ] satisfies { key: keyof typeof PASSWORD_PATTERNS; label: string }[];

  /** Campos e regras do cadastro, incluindo a comparação entre a senha e a confirmação. */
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

  /** Processa um cadastro por vez e cancela a inscrição quando o formulário é destruído. */
  constructor() {
    this.registerRequests
      .pipe(
        exhaustMap((credentials) => this.registerHandler.register(credentials)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /** Limpa o erro de cadastro ao sair do formulário para que ele não reapareça na próxima visita. */
  ngOnDestroy(): void {
    this.registerErrorMessage.set(null);
  }

  /**
   * Conta quantos requisitos a senha atual já atende.
   *
   * @returns Zero para uma senha vazia ou a quantidade de regras sem erro no campo de senha.
   */
  protected get completedRequirements(): number {
    const password = this.registerForm.controls.password;

    if (!password.value) {
      return 0;
    }

    return this.passwordRequirements.filter(({ key }) => !password.hasError(key)).length;
  }

  /**
   * Escolhe a mensagem de erro do nome, do e-mail ou da confirmação de senha.
   *
   * O formulário compara as duas senhas e mostra a divergência no campo de confirmação.
   *
   * @param field Campo cuja mensagem será exibida.
   * @returns Mensagem do erro ou `null` se o campo for válido ou ainda não estiver marcado como tocado.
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

  /**
   * Mostra os erros de preenchimento ou envia os dados para criar a conta.
   *
   * Remove os espaços externos do nome e do e-mail, normaliza os acentos do nome e preserva a senha.
   */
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
