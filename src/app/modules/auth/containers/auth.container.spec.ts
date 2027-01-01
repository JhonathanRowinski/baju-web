import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject } from 'rxjs';

import { routes } from '../../../app.routes';
import { ToastService } from '../../../core/services/toast.service';
import { AuthRepository } from '../../../data/auth/auth.repository';

describe('AuthContainerComponent', () => {
  let fixture: RouterTestingHarness['fixture'];
  let creation: Subject<void>;
  let register: ReturnType<typeof vi.fn>;
  let response: Subject<void>;
  let authenticate: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    creation = new Subject<void>();
    register = vi.fn(() => creation);

    response = new Subject<void>();
    authenticate = vi.fn(() => response);

    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthRepository, useValue: { login: authenticate, register } },
      ],
    }).compileComponents();

    const harness = await RouterTestingHarness.create('/login');
    fixture = harness.fixture;
    await fixture.whenStable();
  });

  function enterCredentials(password = 'password123'): void {
    for (const [id, value] of [
      ['email', 'user@example.com'],
      ['password', password],
    ]) {
      const input = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }

    fixture.detectChanges();
  }

  async function toggleForm(): Promise<HTMLFormElement> {
    fixture.nativeElement.querySelector('.auth-switch button').click();
    await fixture.whenStable();
    fixture.detectChanges();

    return fixture.nativeElement.querySelector('form');
  }

  async function fillRegistration(): Promise<HTMLFormElement> {
    const form = await toggleForm();
    enterCredentials('Senha1!a');

    for (const [id, value] of [
      ['name', '  Ana Silva  '],
      ['passwordConfirmation', 'Senha1!a'],
    ]) {
      const input = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }

    fixture.detectChanges();

    return form;
  }

  it('validates required fields and returns to login without replacing the artwork', async () => {
    const art = fixture.nativeElement.querySelector('login-art-component');
    const form = await toggleForm();

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(form.querySelectorAll('input[aria-invalid="true"]')).toHaveLength(4);
    expect(register).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/cadastro');
    expect((await toggleForm()).querySelectorAll('input')).toHaveLength(2);
    expect(TestBed.inject(Router).url).toBe('/login');
    expect(fixture.nativeElement.querySelector('login-art-component')).toBe(art);
  });

  it.each([
    ['name', '   '],
    ['name', '!!!'],
    ['name', 'Ana😀'],
    ['name', 'Ana-Maria'],
    ['name', "D'Ávila"],
    ['name', 'Ana  Silva'],
    ['name', 'Ana\tSilva'],
    ['name', 'Ana_2'],
    ['name', 'Ana1️⃣'],
    ['name', 'A'.repeat(101)],
    ['email', 'ana@baju.c'],
    ['email', 'ana@@baju.com'],
    ['email', 'usuario@gmail'],
    ['password', 'Senha1!'],
    ['password', 'senha1!a'],
    ['password', 'SENHA1!A'],
    ['password', 'Senha!!a'],
    ['password', 'Senha12a'],
    ['password', 'Senha1 a'],
    ['password', '        '],
    ['passwordConfirmation', 'different'],
  ])('rejects invalid registration input in %s', async (id, value) => {
    const form = await fillRegistration();
    const input = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;

    input.value = value;
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    if (id === 'name' && value.length > 100) {
      expect(form.querySelector('#name-error')?.textContent?.trim()).toBe(
        'Nome deve ter no máximo 100 caracteres.',
      );
    }
    expect(register).not.toHaveBeenCalled();
    expect(authenticate).not.toHaveBeenCalled();
  });

  it('trims the registration email before submission', async () => {
    const form = await fillRegistration();
    const email = form.querySelector<HTMLInputElement>('#email')!;

    email.value = '\u00a0ana@example.com\u00a0';
    email.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));

    expect(register).toHaveBeenCalledWith(expect.objectContaining({ email: 'ana@example.com' }));
  });

  it.each([
    ['123', '123'],
    ['A', 'A'],
    ['  João 2  ', 'João 2'],
    ['Jose\u0301 Silva', 'José Silva'],
  ])('accepts and normalizes the name %s', async (value, expected) => {
    const form = await fillRegistration();
    const name = form.querySelector<HTMLInputElement>('#name')!;

    name.value = value;
    name.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));

    expect(register).toHaveBeenCalledWith(expect.objectContaining({ name: expected }));
  });

  it.each([' ', '!', '1', '😀'.repeat(100), 'a'.repeat(101)])(
    'passes a nonempty login password unchanged',
    (password) => {
      enterCredentials(password);
      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

      expect(authenticate).toHaveBeenCalledWith({ email: 'user@example.com', password });
    },
  );

  it('blocks an empty login password', () => {
    enterCredentials('');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

    expect(authenticate).not.toHaveBeenCalled();
  });

  it.each([101, 1024])(
    'submits a valid registration password of %i characters unchanged',
    async (length) => {
      const form = await fillRegistration();
      const password = 'Ab1!' + '😀'.repeat(length - 4);

      for (const id of ['password', 'passwordConfirmation']) {
        const input = form.querySelector<HTMLInputElement>('#' + id)!;
        input.value = password;
        input.dispatchEvent(new Event('input'));
      }
      fixture.detectChanges();

      expect(form.querySelectorAll('li.completed')).toHaveLength(5);
      expect(form.querySelector('li')?.textContent).toContain('8 caracteres ou mais');
      expect(form.querySelector('#password-error')).toBeNull();
      expect(form.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(false);

      form.dispatchEvent(new Event('submit'));
      expect(register).toHaveBeenCalledWith(expect.objectContaining({ password }));
    },
  );

  it('updates all five requirements and confirmation while typing and deleting', async () => {
    const form = await fillRegistration();
    const password = form.querySelector<HTMLInputElement>('#password')!;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    for (const [value, count, enabled] of [
      ['', 0, false],
      ['S', 1, false],
      ['Se', 2, false],
      ['Senha1', 3, false],
      ['Senha1!', 4, false],
      ['Senha1!a', 5, true],
      ['Senha1!b', 5, false],
      ['senha1!b', 4, false],
    ] as const) {
      password.value = value;
      password.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(form.querySelectorAll('li.completed')).toHaveLength(count);
      expect(form.querySelector('.requirements-heading')?.textContent).toContain(count + ' de 5');
      expect(submit.disabled).toBe(!enabled);
      expect(form.querySelector('#passwordConfirmation-error')).toBeNull();
    }

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(form.querySelector('#password-error')).toBeNull();
    expect(form.querySelector('#passwordConfirmation-error')?.textContent?.trim()).toBe(
      'As senhas não coincidem.',
    );
    expect(password.getAttribute('aria-describedby')).toBe('password-requirements');
    expect(register).not.toHaveBeenCalled();
  });

  it('shows confirmation errors after blur and clears them when the passwords match', async () => {
    const form = await fillRegistration();
    const confirmation = form.querySelector<HTMLInputElement>('#passwordConfirmation')!;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    confirmation.value = '';
    confirmation.dispatchEvent(new Event('input'));
    confirmation.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();

    expect(form.querySelector('#passwordConfirmation-error')?.textContent?.trim()).toBe(
      'Confirme sua senha.',
    );
    expect(confirmation.getAttribute('aria-describedby')).toBe('passwordConfirmation-error');
    expect(submit.disabled).toBe(true);

    confirmation.value = 'Senha1!a';
    confirmation.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(form.querySelector('#passwordConfirmation-error')).toBeNull();
    expect(confirmation.hasAttribute('aria-describedby')).toBe(false);
    expect(submit.disabled).toBe(false);
  });

  it('accepts the name limit and cancels a pending registration when leaving the container', async () => {
    const form = await fillRegistration();
    const input = fixture.nativeElement.querySelector('#name') as HTMLInputElement;

    input.value = 'Á'.repeat(100);
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));

    expect(register).toHaveBeenCalledOnce();

    fixture.destroy();
    creation.next();

    expect(authenticate).not.toHaveBeenCalled();
    expect(creation.observed).toBe(false);
  });

  it('submits only account data once and delegates login before navigation', async () => {
    const form = await fillRegistration();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    form.dispatchEvent(new Event('submit'));
    form.dispatchEvent(new Event('submit'));

    const credentials = { email: 'user@example.com', password: 'Senha1!a' };
    expect(register).toHaveBeenCalledExactlyOnceWith({ name: 'Ana Silva', ...credentials });
    expect(authenticate).not.toHaveBeenCalled();

    creation.next();
    creation.complete();
    fixture.detectChanges();

    expect(authenticate).toHaveBeenCalledExactlyOnceWith(credentials);
    expect(form.querySelector('button:disabled[type="submit"]')).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();

    response.next();
    response.complete();
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/');
  });

  it.each([
    [409, 'Usuário já cadastrado.'],
    [400, 'Informe um e-mail válido.'],
    [500, 'Não foi possível criar a conta.'],
  ] as const)('shows the API message after registration fails with %i', async (status, message) => {
    const form = await fillRegistration();

    form.dispatchEvent(new Event('submit'));
    creation.error(
      new HttpErrorResponse({
        status,
        error: { statusCode: status, code: null, message, detail: null },
      }),
    );
    fixture.detectChanges();

    expect(form.querySelector('[role="alert"]')?.textContent?.trim()).toBe(message);
    expect(form.querySelector('button:enabled[type="submit"]')).toBeTruthy();
    expect(authenticate).not.toHaveBeenCalled();
  });

  it.each([409, 500])('preserves the form after registration failure %i', async (status) => {
    const form = await fillRegistration();

    form.dispatchEvent(new Event('submit'));
    creation.error(new HttpErrorResponse({ status }));
    fixture.detectChanges();

    expect(authenticate).not.toHaveBeenCalled();
    expect(form.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Não foi possível criar a conta. Tente novamente.',
    );
    expect(form.querySelector('button:enabled[type="submit"]')).toBeTruthy();
  });

  it.each([null, 'Não foi possível concluir o login.'])(
    'offers manual login after automatic login fails without resubmitting',
    async (message) => {
      (await fillRegistration()).dispatchEvent(new Event('submit'));
      creation.next();
      creation.complete();

      response.error(
        message
          ? new HttpErrorResponse({
              status: 500,
              error: { statusCode: 500, code: null, message, detail: null },
            })
          : new Error('Rejected'),
      );

      await fixture.whenStable();
      fixture.detectChanges();

      expect(TestBed.inject(Router).url).toBe('/login');

      const root = fixture.nativeElement as HTMLElement;
      expect(root.querySelector('login-form-component [role="alert"]')).toBeNull();
      expect(TestBed.inject(ToastService).current()).toEqual({
        title: 'Falha no login automático',
        message: 'Sua conta foi criada. Faça login para continuar.',
        type: 'error',
      });
      expect(root.querySelector<HTMLInputElement>('#password')?.value).toBe('');
      expect(root.querySelector('.auth-switch button:enabled')).toBeTruthy();
      expect(register).toHaveBeenCalledOnce();
    },
  );

  it('submits credentials once while a request is in flight and navigates on success', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    enterCredentials();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(authenticate).toHaveBeenCalledExactlyOnceWith({
      email: 'user@example.com',
      password: 'password123',
    });
    expect(form.querySelector('button[type="submit"]')?.textContent).toContain('Entrando');

    response.next();
    response.complete();
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith('/');
  });

  it.each([
    [
      ' Verifique seus dados e tente novamente. ',
      'Credenciais inválidas. Verifique seus dados e tente novamente.',
    ],
    [null, 'Credenciais inválidas.'],
    ['   ', 'Credenciais inválidas.'],
    [42, 'Credenciais inválidas.'],
  ])(
    'displays the public login message with detail %j and clears it on retry',
    (detail, expected) => {
      enterCredentials();
      const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;

      form.dispatchEvent(new Event('submit'));
      response.error(
        new HttpErrorResponse({
          status: 401,
          error: {
            statusCode: 401,
            code: 'INVALID_CREDENTIALS',
            message: 'Credenciais inválidas.',
            detail,
          },
        }),
      );
      fixture.detectChanges();

      expect(form.querySelector('[role="alert"]')?.textContent?.trim()).toBe(expected);

      response = new Subject<void>();
      form.dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      expect(form.querySelector('[role="alert"]')).toBeNull();
      expect(authenticate).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    new HttpErrorResponse({ status: 0, error: { message: 'Network error' } }),
    new HttpErrorResponse({ status: 500, error: { statusCode: 500, message: '  ' } }),
    new HttpErrorResponse({ status: 500, error: { statusCode: 500, message: ['Invalid'] } }),
    new HttpErrorResponse({ status: 502, error: '<html>Bad Gateway</html>' }),
  ])('uses the local login message without a public API message', (error) => {
    enterCredentials();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;

    form.dispatchEvent(new Event('submit'));
    response.error(error);
    fixture.detectChanges();

    expect(form.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Não foi possível entrar. Tente novamente.',
    );
  });

  it('announces authentication errors and allows retries', async () => {
    enterCredentials();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(form.querySelector('[role="alert"]')).toBeNull();

    form.dispatchEvent(new Event('submit'));
    response.error(new Error('Rejected'));
    await fixture.whenStable();

    const alert = form.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Não foi possível entrar');
    expect(alert?.previousElementSibling?.contains(form.querySelector('.password-recovery'))).toBe(
      true,
    );
    expect(alert?.nextElementSibling).toBe(submit);
    expect(submit?.disabled).toBe(false);
  });

  const emailPrefix = 'a'.repeat(64) + '@' + 'b'.repeat(63) + '.' + 'c'.repeat(63) + '.';

  it.each(['a@b.co', 'ana+teste@site.com.br', emailPrefix + 'd'.repeat(61)])(
    'accepts a valid login email up to 254 characters',
    (value) => {
      enterCredentials(' ');
      const root = fixture.nativeElement as HTMLElement;
      const email = root.querySelector<HTMLInputElement>('#email')!;

      email.value = value;
      email.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(root.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(false);

      root.querySelector('form')!.dispatchEvent(new Event('submit'));
      expect(authenticate).toHaveBeenCalledWith({ email: value, password: ' ' });
    },
  );

  it.each(['', '   ', 'usuario@gmail', 'a@@b.com', 'a', emailPrefix + 'd'.repeat(62)])(
    'blocks empty or invalid login emails',
    (value) => {
      enterCredentials();
      const root = fixture.nativeElement as HTMLElement;
      const email = root.querySelector<HTMLInputElement>('#email')!;

      email.value = value;
      email.dispatchEvent(new Event('input'));
      root.querySelector('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      expect(root.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
      expect(root.querySelector('#email-error')?.textContent?.trim()).toBe(
        value.trim() ? 'Informe um e-mail válido.' : 'Informe seu email.',
      );
      expect(authenticate).not.toHaveBeenCalled();
    },
  );

  it('toggles password visibility without submitting and marks the visual controls as unavailable', () => {
    const root = fixture.nativeElement as HTMLElement;
    const password = root.querySelector<HTMLInputElement>('#password')!;

    root.querySelector<HTMLButtonElement>('[aria-controls="password"]')!.click();
    fixture.detectChanges();

    expect(password.type).toBe('text');
    expect(authenticate).not.toHaveBeenCalled();
    expect(root.querySelectorAll('.login-providers button:disabled')).toHaveLength(2);
    expect(root.querySelectorAll('[role="link"][aria-disabled="true"]')).toHaveLength(1);
    expect(root.querySelectorAll('a[href]')).toHaveLength(0);
  });
});
