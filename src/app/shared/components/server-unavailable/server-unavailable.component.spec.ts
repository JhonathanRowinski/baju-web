import { TestBed } from '@angular/core/testing';

import { ServerUnavailableComponent } from './server-unavailable.component';

describe('ServerUnavailableComponent', () => {
  it('should create', () => {
    expect(TestBed.createComponent(ServerUnavailableComponent).componentInstance).toBeTruthy();
  });

  it('requests another verification only while idle', () => {
    const fixture = TestBed.createComponent(ServerUnavailableComponent);
    const retry = vi.fn();

    fixture.componentInstance.retry.subscribe(retry);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.textContent).toContain('Tentar novamente');

    button.click();
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Verificando sessão…');

    button.click();
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
