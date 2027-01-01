import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY, Subject } from 'rxjs';

import { AppComponent } from './app.component';
import { AuthSession } from './core/services/auth-session';
import { SessionVerificationService } from './core/services/session-verification.service';
import { AuthRepository } from './data/auth/auth.repository';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('should create', () => {
    expect(TestBed.createComponent(AppComponent).componentInstance).toBeTruthy();
  });

  it('requests a page reload while the session is unverified', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const reload = vi.spyOn(fixture.componentInstance, 'reloadPage').mockImplementation(() => {});
    fixture.detectChanges();

    fixture.nativeElement.querySelector('app-server-unavailable button').click();

    expect(reload).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeNull();
  });

  it.each(['authenticated', 'unauthenticated'])('renders the outlet when %s', (state) => {
    const session = TestBed.inject(AuthSession);
    const fixture = TestBed.createComponent(AppComponent);

    if (state === 'authenticated') {
      session.setSession();
    } else {
      session.clearSession();
    }
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-server-unavailable')).toBeNull();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-toast')).toBeTruthy();
  });
});

describe('SessionVerificationService', () => {
  it('keeps the session unverified on empty completion or a partial response followed by an error', () => {
    const response = new Subject<void>();
    const repository = { session: vi.fn().mockReturnValueOnce(EMPTY).mockReturnValue(response) };
    TestBed.configureTestingModule({
      providers: [{ provide: AuthRepository, useValue: repository }],
    });

    const service = TestBed.inject(SessionVerificationService);
    const session = TestBed.inject(AuthSession);

    service.verify().subscribe();
    expect(session.currentSession()).toBe('unverified');

    service.verify().subscribe();
    response.next();
    expect(session.currentSession()).toBe('unverified');

    response.error(new Error('Interrupted'));
    expect(session.currentSession()).toBe('unverified');
  });
});
