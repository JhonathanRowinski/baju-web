import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject } from 'rxjs';

import { routes } from '../../../app.routes';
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
    ['name', '123'],
    ['name', 'A'.repeat(101)],
    ['email', 'ana@baju.c'],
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
    expect(register).not.toHaveBeenCalled();
    expect(authenticate).not.toHaveBeenCalled();
  });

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

  it.each([409, 500])('preserves the form after registration failure %i', async (status) => {
    const form = await fillRegistration();
    form.dispatchEvent(new Event('submit'));
    creation.error(new HttpErrorResponse({ status }));
    fixture.detectChanges();

    expect(authenticate).not.toHaveBeenCalled();
    expect(form.querySelector('[role="alert"]')?.textContent).toContain(
      status === 409 ? 'já está cadastrado' : 'Não foi possível criar',
    );
    expect(form.querySelector('button:enabled[type="submit"]')).toBeTruthy();
  });

  it('offers manual login after automatic login fails without resubmitting', async () => {
    (await fillRegistration()).dispatchEvent(new Event('submit'));
    creation.next();
    creation.complete();
    response.error(new Error('Rejected'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/login');

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('login-form-component [role="alert"]')?.textContent).toContain(
      'Conta criada',
    );
    expect(root.querySelector<HTMLInputElement>('#password')?.value).toBe('');
    expect(root.querySelector('.auth-switch button:enabled')).toBeTruthy();
    expect(register).toHaveBeenCalledOnce();
  });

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

  it('rejects a domain without a dot before submitting login credentials', async () => {
    enterCredentials();
    const root = fixture.nativeElement as HTMLElement;
    const email = root.querySelector<HTMLInputElement>('#email')!;
    email.value = 'usuario@gmail';
    email.dispatchEvent(new Event('input'));
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(root.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    expect(email.getAttribute('aria-describedby')).toBe('email-error');
    expect(root.querySelector('#email-error')?.textContent?.trim()).toBe(
      'Informe um email válido.',
    );
    expect(authenticate).not.toHaveBeenCalled();
  });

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
