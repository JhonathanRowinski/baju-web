import { type ValidatorFn, Validators } from '@angular/forms';

/**
 * Valida o formato do e-mail usado no formulário de login e em outros formulários que o adotem.
 *
 * Complementa `Validators.email` com uma extensão final de pelo menos duas letras ASCII.
 * A obrigatoriedade continua sob responsabilidade de `Validators.required`.
 *
 * @param control - Controle que contém o endereço informado.
 * @returns `{ email: true }` para um formato inválido ou `null` para um valor válido ou vazio.
 */
export const emailValidator: ValidatorFn = (control) => {
  const value: unknown = control.value;
  if (value == null || value === '') {
    return null;
  }

  if (typeof value !== 'string' || Validators.email(control)) {
    return { email: true };
  }

  const domain = value.slice(value.lastIndexOf('@') + 1);
  return /\.[a-z]{2,}$/i.test(domain) ? null : { email: true };
};
