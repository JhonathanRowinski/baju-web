import { type ValidationErrors, type ValidatorFn } from '@angular/forms';

/** Aceita letras e algarismos separados por um único espaço entre palavras. */
export const NAME_PATTERN = /^[\p{L}\p{Nd}]+(?: [\p{L}\p{Nd}]+)*$/u;

/** Valida o nome após remover espaços externos e compor letras acentuadas. */
export const nameValidator: ValidatorFn = (control) => {
  const value: unknown = control.value;
  const name = typeof value === 'string' ? value.trim().normalize('NFC') : '';

  if (!name) {
    return { required: true };
  }

  if (Array.from(name).length > 100) {
    return { maxlength: true };
  }

  return NAME_PATTERN.test(name) ? null : { pattern: true };
};

/** Regras independentes da senha de cadastro, avaliadas em caracteres Unicode. */
export const PASSWORD_PATTERNS = {
  minimumLength: /^[^\p{Cs}\r\n\u2028\u2029]{8,}$/u,
  uppercase: /\p{Lu}/u,
  lowercase: /\p{Ll}/u,
  digit: /\p{Nd}/u,
  specialCharacter: /[\p{P}\p{S}]/u,
};

/** Mesmo formato ASCII usado pela API no login e no cadastro, com até 254 caracteres. */
export const EMAIL_PATTERN = /^(?=.{1,254}$)(?=[^@]{1,64}@)(?!\.)(?!.*\.[.@])[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

/**
 * Identifica cada requisito pendente para que o formulário apresente o progresso da senha.
 *
 * @param control Controle da senha de cadastro.
 * @returns Erros por requisito ou null para uma senha válida ou vazia. A obrigatoriedade
 *   fica a cargo de Validators.required.
 */
export const passwordValidator: ValidatorFn = (control) => {
  const value: unknown = control.value;

  if (value == null || value === '') {
    return null;
  }

  const errors: ValidationErrors = {};

  for (const [key, pattern] of Object.entries(PASSWORD_PATTERNS)) {
    if (typeof value !== 'string' || !pattern.test(value)) {
      errors[key] = true;
    }
  }

  return Object.keys(errors).length ? errors : null;
};

/**
 * Valida o formato do e-mail no login e no cadastro após remover espaços externos.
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

  return typeof value === 'string' && EMAIL_PATTERN.test(value.trim()) ? null : { email: true };
};
