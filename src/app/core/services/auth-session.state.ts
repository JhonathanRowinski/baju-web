
import { Injectable, signal } from '@angular/core';
import { AuthSessionModel } from '../../application/auth/models/auth-session.model';

/**
 * Maintains authentication session metadata in memory and localStorage.
 * Its expiration checks determine when the authentication interceptor must rotate tokens.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthSessionState {
  /** Key used to persist authentication metadata in localStorage. */
  private static readonly STORAGE_KEY = 'auth_session';

  /** Current authentication metadata, restored from localStorage when the service is initialized. */
  private readonly session = signal<AuthSessionModel | null>(this.loadSession());

  /** Read-only access to the current authentication session. */
  readonly currentSession = this.session.asReadonly();

  /**
   * Indicates whether valid session metadata is available in the browser.
   */
  hasSession(): boolean {
    return this.session() !== null;
  }

  /**
   * Checks whether the access token has reached its expiration timestamp.
   * Returns true when the session is missing or the stored date is invalid.
   */
  isAccessTokenExpired(): boolean {
    const session = this.session();

    if (!session) {
      return true;
    }

    const expiration = Date.parse(session.accessTokenExpiresAtUtc);

    return !Number.isFinite(expiration) || Date.now() >= expiration;
  }

  /**
   * Checks whether the refresh token has reached its expiration timestamp.
   * Returns true when the session is missing or the stored date is invalid.
   */
  isRefreshTokenExpired(): boolean {
    const session = this.session();

    if (!session) {
      return true;
    }

    const expiration = Date.parse(session.refreshTokenExpiresAtUtc);

    return !Number.isFinite(expiration) || Date.now() >= expiration;
  }

  /**
   * Updates the in-memory session and persists its expiration metadata.
   * Called after successful login or refresh operations.
   */
  setSession(session: AuthSessionModel): void {
    this.session.set(session);

    localStorage.setItem(
      AuthSessionState.STORAGE_KEY,
      JSON.stringify(session)
    );
  }

  /**
   * Clears the in-memory session and removes its persisted metadata.
   * Called when authentication is explicitly terminated or can no longer be renewed.
   */
  clearSession(): void {
    this.session.set(null);
    localStorage.removeItem(AuthSessionState.STORAGE_KEY);
  }

  /**
   * Restores authentication metadata from localStorage during service initialization.
   * Invalid or incomplete data is discarded before it can be used by the interceptor.
   */
  private loadSession(): AuthSessionModel | null {
    const storedSession = localStorage.getItem(AuthSessionState.STORAGE_KEY);

    if (!storedSession) {
      return null;
    }

    try {
      const session = JSON.parse(storedSession) as AuthSessionModel;

      const accessExpiration = Date.parse(session.accessTokenExpiresAtUtc);
      const refreshExpiration = Date.parse(session.refreshTokenExpiresAtUtc);

      if (
        !Number.isFinite(accessExpiration) ||
        !Number.isFinite(refreshExpiration)
      ) {
        localStorage.removeItem(AuthSessionState.STORAGE_KEY);
        return null;
      }

      return session;
    } catch {
      localStorage.removeItem(AuthSessionState.STORAGE_KEY);
      return null;
    }
  }
}
