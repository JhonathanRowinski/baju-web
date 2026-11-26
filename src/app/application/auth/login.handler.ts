import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
import type { AuthSessionModel } from './models/auth-session.model';
import type { LoginCredentialsModel } from './models/login-credentials.model';
import { AuthSessionState } from '../../core/services/auth-session.state';
import { AuthRepository } from '../../data/auth/auth.repository';

/**
 * Coordinates authentication and initializes the application session after successful login.
 * Delegates credential conversion and persistence to their respective dependencies.
 */
@Injectable()
export class LoginHandler {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly authSessionState: AuthSessionState
  ) {}

  /**
   * Converts credentials, authenticates the user, and stores the returned session metadata.
   * The session is initialized before the successful result is returned to the presentation layer.
   */
  authenticate(credentials: LoginCredentialsModel): Observable<AuthSessionModel> {
    return this.authRepository.login(credentials).pipe(
      map((session) => {
        this.authSessionState.setSession(session);
        return session;
      })
    );
  }
}
