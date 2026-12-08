import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { LoginHandler } from '../../handlers/login.handler';
import { LoginPageComponent } from './login.page';

describe('LoginPageComponent', () => {
  let fixture: ComponentFixture<LoginPageComponent>;
  let response: Subject<void>;
  let authenticate: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    response = new Subject<void>();
    authenticate = vi.fn(() => response);
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [provideRouter([]), { provide: LoginHandler, useValue: { authenticate } }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    await fixture.whenStable();
  });

  function enterCredentials(): void {
    for (const [id, value] of [
      ['email', 'user@example.com'],
      ['password', 'password123'],
    ]) {
      const input = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
  }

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
    expect(root.querySelectorAll('[role="link"][aria-disabled="true"]')).toHaveLength(2);
    expect(root.querySelectorAll('a[href]')).toHaveLength(0);
  });
});
