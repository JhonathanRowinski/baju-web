import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { AuthApiService } from './auth.api.service';
import { AuthSessionModel } from '../../application/auth/models/auth-session.model';
import { LoginCredentialsModel } from '../../application/auth/models/login-credentials.model';

/**
 * Provides authentication data operations to the application layer.
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly authApiService: AuthApiService) {}

  /**
   * Sends the submitted credentials to the authentication API.
   * Returns the expiration metadata required to initialize the local session.
   */
  login(request: LoginCredentialsModel): Observable<AuthSessionModel> {
    return this.authApiService.login(request);
  }

  /**
   * Requests token rotation through the authentication API.
   * Returns the updated expiration metadata after successful rotation.
   */
  refresh(): Observable<AuthSessionModel> {
    return this.authApiService.refresh();
  }

  /**
   * Requests the revocation of the current authentication session.
   */
  logout(): Observable<void> {
    return this.authApiService.logout();
  }
}
