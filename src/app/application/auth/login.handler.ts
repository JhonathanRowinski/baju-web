import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { LoginCredentialsModel } from './models/login-credentials.model';
import { AuthRepository } from '../../data/auth/auth.repository';
import type { LoginRequestDTO } from '../../data/auth/dtos/login-request.dto';
import type { LoginResponseDTO } from '../../data/auth/dtos/login-response.dto';

/** Coordinates the application-level login flow between credentials and auth data access. */
@Injectable()
export class LoginHandler {
  /**
   * @param authRepository Repository used to perform the authentication request.
   * @param clientDeviceService Provides the stable identifier sent with browser logins.
   */
  constructor(private readonly authRepository: AuthRepository) {}

  /**
   * Called by the login page to map credentials and browser identity to the API request DTO.
   * @param credentials Email and password submitted by the form.
   * @returns An observable that emits the login response.
   */
  authenticate(credentials: LoginCredentialsModel): Observable<LoginResponseDTO> {
    const loginRequestDTO: LoginRequestDTO = {
      email: credentials.email,
      password: credentials.password,
    };

    return this.authRepository.login(loginRequestDTO);
  }
}
