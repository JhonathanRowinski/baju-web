import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  catchError,
  finalize,
  of,
  shareReplay,
  switchMap,
  takeLast,
  takeUntil,
  tap,
  throwError,
  type Observable,
} from 'rxjs';

import { ErrorCode, isTokenError } from '../../core/models/error-response.model';
import { AuthSession } from '../../core/services/auth-session';
import { AuthService } from './auth.service';
import type { LoginRequestDTO } from './dtos/login-request.dto';
import type { RegisterRequestDTO } from './dtos/register-request.dto';

/**
 * Organiza as chamadas à API necessárias para criar contas, entrar, renovar o acesso e sair.
 *
 * Prepara a proteção CSRF antes do login e do cadastro. Quando várias chamadas precisam renovar
 * o acesso ao mesmo tempo, todas aguardam a mesma resposta da API.
 */
@Injectable({ providedIn: 'root' })
export class AuthRepository {
  /** Renovação em andamento ou `undefined` quando não há uma chamada de renovação pendente. */
  private refreshInFlight$?: Observable<void>;

  /**
   * Recebe o cliente da API e o estado local da sessão.
   *
   * @param authService Envia as requisições de autenticação à API.
   * @param authSession Registra renovações de credenciais e avisa quando a sessão termina.
   */
  constructor(
    private readonly authService: AuthService,
    private readonly authSession: AuthSession,
  ) {}

  /**
   * Consulta a API para verificar se o usuário continua autenticado.
   *
   * Se o access token for rejeitado, o interceptor pode renovar o acesso e repetir a consulta.
   *
   * @returns Emite a confirmação da sessão sem corpo de resposta. Se a sessão for encerrada,
   *   a consulta pode terminar sem emitir. As demais falhas chegam a quem fez a consulta.
   */
  session(): Observable<void> {
    return this.authService.session();
  }

  /**
   * Prepara o cookie CSRF antes de enviar os dados da nova conta.
   *
   * @param request Nome, e-mail e senha que a API usará para criar a conta.
   * @returns Emite a confirmação do cadastro ou repassa o erro da preparação ou da criação da conta.
   */
  register(request: RegisterRequestDTO): Observable<void> {
    return this.authService
      .initializePreSession()
      .pipe(
        switchMap(() => this.authService.register(request)),
      );
  }

  /**
   * Prepara o cookie CSRF antes de enviar as credenciais de login.
   *
   * @param request E-mail e senha da conta que o usuário quer acessar.
   * @returns Emite a confirmação do login ou repassa o erro da preparação ou da autenticação.
   */
  login(request: LoginRequestDTO): Observable<void> {
    return this.authService
      .initializePreSession()
      .pipe(
        switchMap(() => this.authService.login(request)),
      );
  }

  /**
   * Renova as credenciais uma única vez para todas as requisições que aguardam acesso.
   *
   * A renovação continua se um dos interessados deixar de aguardá-la. Quando a API aceita a
   * renovação, o interceptor pode repetir as chamadas pendentes. Se a API rejeitar o refresh
   * token, o repository encerra a sessão e cancela as chamadas protegidas.
   *
   * @returns Emite a confirmação da renovação ou conclui sem emitir se a sessão terminar.
   *   As falhas da renovação são repassadas aos assinantes que continuam ativos.
   */
  refresh(): Observable<void> {
    if (this.refreshInFlight$) {
      return this.refreshInFlight$;
    }

    this.refreshInFlight$ = this.authService.refresh()
      .pipe(
        takeUntil(this.authSession.sessionEnded$),
        tap({
          next: () => this.authSession.renewSession(),
          error: (error: unknown) => {
            if (isTokenError(error, ErrorCode.REFRESH_TOKEN_INVALID)) {
              this.authSession.clearSession();
            }
          },
        }),
        finalize(() => {
          this.refreshInFlight$ = undefined;
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    return this.refreshInFlight$;
  }

  /**
   * Pede à API que encerre a sessão e atualiza o acesso local quando a saída é confirmada.
   *
   * Se a API ainda responder com HTTP 401 após o tratamento do interceptor, considera que
   * o usuário já perdeu o acesso e conclui a saída local.
   *
   * @returns Emite a confirmação de saída no sucesso ou no HTTP 401. Se a chamada for cancelada,
   *   conclui sem emitir. As demais falhas são repassadas sem encerrar a sessão local.
   */
  revoke(): Observable<void> {
    return this.authService.revoke()
      .pipe(
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            return of(undefined);
          }

          return throwError(() => error);
        }),
        // Aguarda a conclusão para que o encerramento não cancele a própria revogação.
        takeLast(1),
        tap(() => this.authSession.clearSession()),
      );
  }
}
