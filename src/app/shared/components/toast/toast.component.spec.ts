import { TestBed } from '@angular/core/testing';

import { ToastService } from '../../../core/services/toast.service';
import { ToastComponent } from './toast.component';

describe('ToastComponent', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(TestBed.createComponent(ToastComponent).componentInstance).toBeTruthy();
  });

  it.each(['error', 'success', 'info', 'warning'] as const)('shows and dismisses %s', (type) => {
    const fixture = TestBed.createComponent(ToastComponent);
    const root = fixture.nativeElement as HTMLElement;

    TestBed.inject(ToastService).show('Mensagem de teste', 'Título', type);
    fixture.detectChanges();

    expect(root.querySelector('strong')?.textContent).toBe('Título');
    expect(root.querySelector('.toast')?.getAttribute('data-type')).toBe(type);
    expect(
      root.querySelector(type === 'error' ? '[role="alert"]' : '[role="status"]')?.textContent,
    ).toContain('Mensagem de teste');

    root.querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();

    expect(root.querySelector('.toast')).toBeNull();
  });

  it('restarts the timer for a new notification and waits while focused', () => {
    vi.useFakeTimers();

    const fixture = TestBed.createComponent(ToastComponent);
    const service = TestBed.inject(ToastService);

    service.show('Primeira');
    fixture.detectChanges();
    vi.advanceTimersByTime(6000);

    service.show('Segunda');
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(service.current()?.message).toBe('Segunda');

    const close = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    close.focus();
    fixture.detectChanges();
    vi.advanceTimersByTime(7000);
    expect(service.current()?.message).toBe('Segunda');

    close.blur();
    fixture.detectChanges();
    vi.advanceTimersByTime(7000);
    expect(service.current()).toBeNull();
  });
});
