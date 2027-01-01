import { FormControl, Validators } from '@angular/forms';

import { emailValidator, passwordValidator } from './validation-patterns';

describe('emailValidator', () => {
  it.each([
    'a'.repeat(64) + '@' + 'b'.repeat(63) + '.' + 'c'.repeat(63) + '.' + 'd'.repeat(61),
    ' usuario@empresa.com',
    'usuario@empresa.com ',
    'usuario@empresa.com\n',
    'usuario@empresa.com\u00a0',
    'usuario@gmail.com',
    'usuario@hotmail.com',
    'usuario@empresa.com.br',
    'usuario@empresa.org',
    'usuario@empresa.net',
    'usuario@empresa.dev',
    'usuario@empresa.io',
    'nome.sobrenome@gmail.com',
    'usuario+contato@gmail.com',
    'usuario@mail.empresa.com',
    'usuario@subdominio.empresa.com.br',
    'teste@teste.com',
    'teste@teste.com.br',
    'teste@teste.io',
    'teste@teste.dev',
    'teste@teste.NET',
    'teste@c1.com',
    'teste@empresa-123.com.br',
    'teste@mail.empresa.com',
  ])('accepts %s', (value) => {
    expect(emailValidator(new FormControl(value))).toBeNull();
  });

  it.each([
    'usuario',
    'usuario@',
    '@gmail.com',
    'usuario@gmail',
    'usuario@empresa',
    'usuario@gmail.',
    'usuario@.com',
    'usuario@@gmail.com',
    'a'.repeat(64) + '@' + 'b'.repeat(63) + '.' + 'c'.repeat(63) + '.' + 'd'.repeat(62),
    'usuario@gmail..com',
    'teste@teste.c',
    'teste@teste.c1',
    'teste@teste.123',
    'teste@teste.co1',
    'teste@teste',
    'teste@teste.',
    'teste@teste..com',
    'teste@teste.c-o',
    'teste@teste.c_o',
    'teste@teste.рф',
    'teste@teste.xn--p1ai',
    'usuario nome@gmail.com',
    'usuario@empresa com.br',
    'usuario@-empresa.com',
    'usuario@empresa-.com',
    ' ',
    '\t',
    123,
    false,
    [],
    { email: 'usuario@empresa.com' },
  ])('rejects %j', (value) => {
    expect(emailValidator(new FormControl<unknown>(value))).toEqual({ email: true });
  });

  it.each(['', null, undefined])('leaves %j for the required validator', (value) => {
    const control = new FormControl<string | null | undefined>('', [
      Validators.required,
      emailValidator,
    ]);

    control.setValue(value);

    expect(emailValidator(control)).toBeNull();
    expect(control.errors).toEqual({ required: true });
  });
});

describe('passwordValidator', () => {
  it.each(['Senha1!a', 'Árvore2#', 'AbCD123!', 'Ab1!' + '😀'.repeat(96), ''])(
    'accepts a valid or empty value',
    (value) => {
      expect(passwordValidator(new FormControl(value))).toBeNull();
    },
  );

  it.each([
    ['Senha1!', 'minimumLength'],
    ['senha1!a', 'uppercase'],
    ['SENHA1!A', 'lowercase'],
    ['Senha!!a', 'digit'],
    ['Senha12a', 'specialCharacter'],
    ['Senha1 a', 'specialCharacter'],
  ])('identifies a missing requirement', (value, key) => {
    expect(passwordValidator(new FormControl(value))).toEqual({ [key]: true });
  });
});
