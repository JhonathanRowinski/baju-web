import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { LoginResponseDTO } from './dtos/login-response.dto';
import { AuthApiService } from './auth.api.service';

/** Provides the application with access to authentication data operations. */
@Injectable()
export class AuthRepository {
  /**
   * @param authApiService HTTP service used to communicate with the auth API.
   */
  constructor(private readonly authApiService: AuthApiService) {}

  /**
   * Called by the login handler to forward the request DTO to the authentication API service.
   * @param loginRequestDTO Credentials formatted for the API contract.
   * @returns An observable that emits the API response.
   */
  login(loginRequestDTO: LoginRequestDTO): Observable<LoginResponseDTO> {
    return this.authApiService.login(loginRequestDTO);
  }
}
