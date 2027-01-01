import { type ValidationErrors, type ValidatorFn } from '@angular/forms';

/** Formato do nome de cadastro. Aceita letras e dígitos com um único espaço entre palavras. */
export const NAME_PATTERN = /^[\p{L}\p{Nd}]+(?: [\p{L}\p{Nd}]+)*$/u;

/**
 * Valida o nome depois de remover espaços externos e normalizar os acentos.
 *
 * @param control Campo de nome do cadastro.
 * @returns `null` para um nome válido, `required` para um nome vazio, `maxlength` acima de
 *   100 caracteres ou `pattern` para caracteres e espaços não permitidos.
 */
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

/** Regras de cadastro verificadas separadamente para mostrar quais requisitos a senha já atende. */
export const PASSWORD_PATTERNS = {
  minimumLength: /^[^\p{Cs}\r\n\u2028\u2029]{8,}$/u,
  uppercase: /\p{Lu}/u,
  lowercase: /\p{Ll}/u,
  digit: /\p{Nd}/u,
  specialCharacter: /[\p{P}\p{S}]/u,
};

/**
 * Formato do e-mail no login e no cadastro. Aceita até 254 caracteres ASCII no total,
 * com no máximo 64 antes do `@`.
 */
export const EMAIL_PATTERN = /^(?=.{1,254}$)(?=[^@]{1,64}@)(?!\.)(?!.*\.[.@])[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

/**
 * Verifica cada requisito da senha de cadastro e identifica todos os que ainda faltam.
 *
 * O formulário usa esses erros para atualizar a lista de requisitos durante a digitação.
 *
 * @param control Campo de senha do cadastro.
 * @returns Um erro por requisito pendente ou `null` para uma senha válida ou vazia.
 *   O validador `Validators.required` trata a senha vazia.
 */
export const passwordValidator: ValidatorFn = (control) => {
  const value: unknown = control.value;

  if (value == null || value === '') {
    return null;
  }

  // Cada chave identifica uma regra que a senha ainda não atende.
  const errors: ValidationErrors = {};

  for (const [key, pattern] of Object.entries(PASSWORD_PATTERNS)) {
    if (typeof value !== 'string' || !pattern.test(value)) {
      errors[key] = true;
    }
  }

  return Object.keys(errors).length ? errors : null;
};

/**
 * Verifica se o e-mail tem o formato aceito pela API depois de remover espaços externos.
 *
 * @param control - Campo de e-mail do login ou do cadastro.
 * @returns `{ email: true }` se o formato for inválido ou `null` se o endereço for válido ou vazio.
 *   O validador `Validators.required` trata o campo vazio.
 */
export const emailValidator: ValidatorFn = (control) => {
  const value: unknown = control.value;
  if (value == null || value === '') {
    return null;
  }

  return typeof value === 'string' && EMAIL_PATTERN.test(value.trim()) ? null : { email: true };
};
