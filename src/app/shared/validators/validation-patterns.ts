import { type ValidationErrors, type ValidatorFn, Validators } from '@angular/forms';

/** Exige pelo menos uma letra no nome e rejeita controles e separadores de linha ou parágrafo. */
export const NAME_PATTERN = /^(?=.*\p{L})[^\p{Cc}\p{Cs}\p{Zl}\p{Zp}]+$/u;

/** Regras independentes da senha de cadastro, avaliadas em caracteres Unicode. */
export const PASSWORD_PATTERNS = {
  minimumLength: /^[^\p{Cs}\r\n\u2028\u2029]{8,}$/u,
  uppercase: /\p{Lu}/u,
  lowercase: /\p{Ll}/u,
  digit: /\p{Nd}/u,
  specialCharacter: /[\p{P}\p{S}]/u,
};

/** Exige uma extensão final de domínio com pelo menos duas letras ASCII. */
export const EMAIL_DOMAIN_EXTENSION_PATTERN = /\.[a-z]{2,}$/i;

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
  return EMAIL_DOMAIN_EXTENSION_PATTERN.test(domain) ? null : { email: true };
};
