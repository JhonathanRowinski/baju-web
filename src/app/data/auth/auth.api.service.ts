
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import { environment } from '../../../environments/environment';
import { AuthSessionResponseDTO } from './dtos/auth-session-response.dto';

/**
 * Sends authentication requests to the backend and receives session metadata.
 * Authentication tokens are exchanged exclusively through HttpOnly cookies.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  /** Base URL shared by the authentication endpoints. */
  private readonly endpoint = `${environment.apiBaseUrl}/auth`;

  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Authenticates the submitted credentials and receives the session expiration dates.
   * The backend stores the access and refresh tokens in HttpOnly cookies.
   */
  login(request: LoginRequestDTO): Observable<AuthSessionResponseDTO> {
    return this.httpClient.post<AuthSessionResponseDTO>(`${this.endpoint}/login`, request, {
      withCredentials: true,
    });
  }

  /**
   * Requests token rotation using the refresh token stored in the browser cookie.
   * The returned expiration dates replace the previous local session metadata.
   */
  refresh(): Observable<AuthSessionResponseDTO> {
    return this.httpClient.post<AuthSessionResponseDTO>(
      `${this.endpoint}/refresh`,
      {},
      { withCredentials: true }
    );
  }

  /**
   * Requests revocation of the current authenticated session.
   * The backend is responsible for invalidating the session and deleting its cookies.
   */
  logout(): Observable<void> {
    return this.httpClient.post<void>(
      `${this.endpoint}/logout`,
      {},
      { withCredentials: true }
    );
  }
}
