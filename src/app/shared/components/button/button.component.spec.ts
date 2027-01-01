import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ButtonComponent, type ButtonVariant } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `
    <form (submit)="$event.preventDefault(); submitCount = submitCount + 1">
      <button app-button>Action</button>
      <button
        app-button
        type="submit"
        [variant]="variant()"
        compact
        [disabled]="disabled()"
        [loading]="loading()"
      >
        <span aria-hidden="true">✓</span>
        Save
      </button>
      <button app-button type="reset">Reset</button>
      <button app-button variant="outline" preview disabled>Upcoming</button>
    </form>
  `,
})
class ButtonFormTestComponent {
  readonly variant = signal<ButtonVariant>('primary');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  submitCount = 0;
}

describe('ButtonComponent', () => {
  const variants: ButtonVariant[] = ['primary', 'secondary', 'info', 'outline'];

  it('applies each selected variant to the native button and projects its content', () => {
    const fixture = TestBed.createComponent(ButtonFormTestComponent);
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    const button = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    expect(button.classList.contains('ds-button')).toBe(true);
    expect(button.classList.contains('ds-button--compact')).toBe(true);
    expect(button.querySelector('span')?.getAttribute('aria-hidden')).toBe('true');
    expect(button.textContent).toContain('Save');

    for (const variant of variants) {
      fixture.componentInstance.variant.set(variant);
      fixture.detectChanges();

      expect(variants.filter((name) => button.classList.contains(`ds-button--${name}`))).toEqual([
        variant,
      ]);
    }
  });

  it('keeps native submit and reset behavior and blocks disabled or loading actions', () => {
    const fixture = TestBed.createComponent(ButtonFormTestComponent);
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    const [action, submit, reset, preview] = host.querySelectorAll('button');

    expect(action.type).toBe('button');
    expect(action.classList.contains('ds-button--primary')).toBe(true);
    expect(reset.type).toBe('reset');

    const onReset = vi.fn();
    host.querySelector('form')?.addEventListener('reset', onReset);
    action.click();
    reset.click();

    expect(onReset).toHaveBeenCalledOnce();
    expect(fixture.componentInstance.submitCount).toBe(0);

    submit.click();
    expect(fixture.componentInstance.submitCount).toBe(1);

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(submit.disabled).toBe(true);
    expect(submit.getAttribute('aria-busy')).toBeNull();
    submit.click();

    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(submit.disabled).toBe(true);
    expect(submit.getAttribute('aria-busy')).toBe('true');
    submit.click();
    expect(fixture.componentInstance.submitCount).toBe(1);
    expect(preview.disabled).toBe(true);
    expect(preview.classList.contains('ds-button--preview')).toBe(true);

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();

    expect(submit.getAttribute('aria-busy')).toBeNull();
    submit.click();
    expect(fixture.componentInstance.submitCount).toBe(2);
  });
});
