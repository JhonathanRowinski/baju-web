import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputComponent, type InputIcon, type InputType } from './input.component';

@Component({
  imports: [InputComponent, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <app-input
        inputId="password"
        label="Senha"
        type="password"
        [icon]="passwordIcon()"
        formControlName="password"
      />
      <app-input
        inputId="standard"
        [type]="type()"
        [formControl]="standaloneControl"
        [readOnly]="readOnly()"
      />
    </form>
  `,
})
class FormsHostComponent {
  readonly type = signal<InputType>('text');
  readonly passwordIcon = signal<InputIcon | undefined>(undefined);
  readonly readOnly = signal(false);
  readonly form = new FormGroup({
    password: new FormControl('initial-value', { nonNullable: true }),
  });
  readonly standaloneControl = new FormControl('direct-value', {
    nonNullable: true,
    updateOn: 'blur',
  });
  readonly submit = vi.fn();
}

function edit(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function leave(field: HTMLElement, relatedTarget: HTMLElement | null = null): void {
  field.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget }));
}

describe('InputComponent', () => {
  let fixture: ComponentFixture<InputComponent>;
  let root: HTMLElement;

  const field = () => root.querySelector('input')!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(InputComponent);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('defaults to text with a generated ID, accessible label and no icon or error markup', async () => {
    const second = TestBed.createComponent(InputComponent);
    await second.whenStable();

    expect(field().type).toBe('text');
    expect(field().id).toBeTruthy();
    expect(field().id).not.toBe(second.nativeElement.querySelector('input').id);

    const label = root.querySelector('label')!;
    expect(label.htmlFor).toBe(field().id);
    expect(label.textContent?.trim()).toBe('Campo');
    expect(label.classList.contains('input-label--hidden')).toBe(true);
    expect(root.querySelector('.input-icon, .password-toggle, .input-error')).toBeNull();
    expect(field().classList.contains('has-icon')).toBe(false);
    expect(field().hasAttribute('aria-describedby')).toBe(false);
  });

  it.each(['text', 'email'] as const)(
    'renders a %s field with an optional leading icon and no toggle',
    async (type) => {
      fixture.componentRef.setInput('type', type);
      await fixture.whenStable();
      expect(root.querySelector('.input-icon, .password-toggle')).toBeNull();

      fixture.componentRef.setInput('icon', type === 'text' ? 'person' : 'mail');
      await fixture.whenStable();
      expect(field().type).toBe(type);
      expect(field().classList.contains('has-icon')).toBe(true);
      expect(root.querySelector('.input-icon')?.textContent?.trim()).toBe(
        type === 'text' ? 'person' : 'mail',
      );
      expect(root.querySelector('.input-icon')?.getAttribute('aria-hidden')).toBe('true');
      expect(root.querySelector('.password-toggle')).toBeNull();
    },
  );

  it('forwards native attributes and associates validation feedback with the input', async () => {
    fixture.componentRef.setInput('inputId', 'contact-email');
    fixture.componentRef.setInput('name', 'email');
    fixture.componentRef.setInput('autocomplete', 'email');
    fixture.componentRef.setInput('label', 'E-mail');
    fixture.componentRef.setInput('hideLabel', true);
    fixture.componentRef.setInput('placeholder', 'Seu e-mail');
    fixture.componentRef.setInput('isRequired', true);
    fixture.componentRef.setInput('invalid', true);
    await fixture.whenStable();

    expect(field().id).toBe('contact-email');
    expect(field().labels?.[0].textContent?.trim()).toBe('E-mail');
    expect(field().name).toBe('email');
    expect(field().autocomplete).toBe('email');
    expect(field().placeholder).toBe('Seu e-mail');
    expect(field().required).toBe(true);
    expect(field().getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.input-error')).toBeNull();

    fixture.componentRef.setInput('error', 'Informe um e-mail válido.');
    await fixture.whenStable();

    const error = root.querySelector('.input-error')!;
    expect(error.textContent?.trim()).toBe('Informe um e-mail válido.');
    expect(error.getAttribute('aria-live')).toBe('polite');
    expect(field().getAttribute('aria-describedby')).toBe(error.id);

    fixture.componentRef.setInput('error', null);
    fixture.componentRef.setInput('invalid', false);
    await fixture.whenStable();
    expect(root.querySelector('.input-error')).toBeNull();
    expect(field().hasAttribute('aria-describedby')).toBe(false);
    expect(field().getAttribute('aria-invalid')).toBe('false');
  });
});

describe('InputComponent with Reactive Forms', () => {
  let fixture: ComponentFixture<FormsHostComponent>;
  let host: FormsHostComponent;
  let root: HTMLElement;

  const passwordField = () => root.querySelector<HTMLInputElement>('#password')!;
  const standardField = () => root.querySelector<HTMLInputElement>('#standard')!;
  const toggle = () => root.querySelector<HTMLButtonElement>('.password-toggle')!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(FormsHostComponent);
    host = fixture.componentInstance;
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it.each([undefined, 'lock'] as const)(
    'reveals and masks a password with leading icon %s',
    async (icon) => {
      host.passwordIcon.set(icon);
      await fixture.whenStable();

      const control = host.form.controls.password;
      const valueChanged = vi.fn();
      control.valueChanges.subscribe(valueChanged);

      expect(passwordField().type).toBe('password');
      expect(passwordField().classList.contains('has-icon')).toBe(!!icon);
      expect(toggle().type).toBe('button');
      expect(toggle().getAttribute('aria-controls')).toBe('password');
      expect(toggle().getAttribute('aria-label')).toBe('Mostrar senha');
      expect(toggle().textContent?.trim()).toBe('visibility');

      toggle().click();
      await fixture.whenStable();

      expect(passwordField().type).toBe('text');
      expect(toggle().getAttribute('aria-label')).toBe('Ocultar senha');
      expect(toggle().textContent?.trim()).toBe('visibility_off');
      expect(passwordField().value).toBe('initial-value');
      expect(control.value).toBe('initial-value');

      toggle().click();
      await fixture.whenStable();

      expect(passwordField().type).toBe('password');
      expect(valueChanged).not.toHaveBeenCalled();
      expect(control.pristine).toBe(true);
      expect(control.untouched).toBe(true);
      expect(host.submit).not.toHaveBeenCalled();
    },
  );

  it('reports changes and touched for formControlName only when appropriate', async () => {
    const password = passwordField();
    const control = host.form.controls.password;
    const valueChanged = vi.fn();
    control.valueChanges.subscribe(valueChanged);

    edit(password, 'edited-value');
    expect(control.value).toBe('edited-value');
    expect(control.dirty).toBe(true);
    expect(valueChanged).toHaveBeenCalledExactlyOnceWith('edited-value');

    leave(password, toggle());
    expect(control.untouched).toBe(true);

    leave(toggle(), standardField());
    expect(control.touched).toBe(true);

    control.setValue('new-model-value', { emitEvent: false });
    await fixture.whenStable();

    expect(password.value).toBe('new-model-value');
    expect(valueChanged).toHaveBeenCalledTimes(1);
  });

  it('honors updateOn blur for a standalone formControl', async () => {
    const field = standardField();
    const control = host.standaloneControl;
    const valueChanged = vi.fn();
    control.valueChanges.subscribe(valueChanged);
    expect(field.value).toBe('direct-value');

    edit(field, 'draft');
    expect(field.value).toBe('draft');
    expect(control.value).toBe('direct-value');
    expect(control.pristine).toBe(true);
    expect(valueChanged).not.toHaveBeenCalled();

    leave(field, toggle());
    expect(control.value).toBe('draft');
    expect(control.touched && control.dirty).toBe(true);
    expect(valueChanged).toHaveBeenCalledExactlyOnceWith('draft');

    control.setValue('model update', { emitEvent: false });
    await fixture.whenStable();

    expect(field.value).toBe('model update');
    expect(valueChanged).toHaveBeenCalledTimes(1);
  });

  it('mirrors disable, enable and reset to the native controls', async () => {
    const control = host.form.controls.password;

    control.disable();
    await fixture.whenStable();
    expect(passwordField().disabled && toggle().disabled).toBe(true);

    toggle().click();
    expect(passwordField().type).toBe('password');
    expect(passwordField().value).toBe('initial-value');

    control.enable();
    await fixture.whenStable();
    expect(passwordField().disabled || toggle().disabled).toBe(false);

    toggle().click();
    edit(passwordField(), 'new-secret');
    await fixture.whenStable();
    expect(passwordField().type).toBe('text');

    host.form.reset();
    await fixture.whenStable();

    expect(passwordField().value).toBe('initial-value');
    expect(passwordField().type).toBe('password');
    expect(control.pristine && control.untouched).toBe(true);
  });

  it('sets readonly on the native input without disabling the form control', async () => {
    host.readOnly.set(true);
    await fixture.whenStable();

    expect(standardField().readOnly).toBe(true);
    expect(standardField().disabled).toBe(false);
    expect(host.standaloneControl.enabled).toBe(true);
  });
});
