import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { LoginResponseDTO } from './dtos/login-response.dto';
import { environment } from '../../../environments/environment';

/** Sends authentication requests to the backend over HTTP. */
@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  /**
   * @param httpClient Angular HTTP client used to send API requests.
   */
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Called by the auth repository; sends the login request when the returned observable is subscribed.
   * @param loginRequestDTO Request body matching the backend login contract.
   * @returns An observable that emits the authentication response DTO.
   */
  login(loginRequestDTO: LoginRequestDTO): Observable<LoginResponseDTO> {
    return this.httpClient.post<LoginResponseDTO>(`${environment.apiBaseUrl}/auth/login`, loginRequestDTO);
  }
}
