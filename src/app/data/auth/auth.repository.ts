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
 * Coordena as operações que dependem da ordem das requisições ou da sessão atual.
 * A instância global compartilha a renovação entre o inicializador e as rotas carregadas sob demanda.
 */
@Injectable({ providedIn: 'root' })
export class AuthRepository {
  /** Referência mantida somente enquanto a API está renovando as credenciais. */
  private refreshInFlight$?: Observable<void>;

  /**
   * Reúne o transporte HTTP e o estado compartilhado pelas operações de sessão.
   *
   * @param authService Executa as chamadas HTTP de autenticação.
   * @param authSession Mantém o estado e sinaliza o encerramento das operações pendentes.
   */
  constructor(
    private readonly authService: AuthService,
    private readonly authSession: AuthSession,
  ) {}

  /**
   * Consulta o acesso pelo mesmo interceptor usado nas demais operações protegidas.
   *
   * @returns Confirmação sem corpo quando a API reconhece a sessão.
   */
  session(): Observable<void> {
    return this.authService.session();
  }

  /**
   * Prepara o CSRF antes de solicitar a criação da conta.
   *
   * @param request Nome e credenciais da nova conta.
   * @returns Confirmação sem corpo ou a falha da operação.
   */
  register(request: RegisterRequestDTO): Observable<void> {
    return this.authService
      .initializePreSession()
      .pipe(
        switchMap(() => this.authService.register(request)),
      );
  }

  /**
   * Aguarda o pré-CSRF para que o HttpClient encontre o cookie ao enviar as credenciais.
   *
   * @param request E-mail e senha recebidos do fluxo de login.
   * @returns Confirmação do login ou a falha de qualquer uma das etapas.
   */
  login(request: LoginRequestDTO): Observable<void> {
    return this.authService
      .initializePreSession()
      .pipe(
        switchMap(() => this.authService.login(request)),
      );
  }

  /**
   * Compartilha a rotação em curso mesmo que um dos consumidores desista.
   * O sucesso atualiza o marcador antes de liberar as chamadas em espera. Uma rejeição
   * definitiva do refresh token encerra a sessão e cancela as operações pendentes.
   * Outras falhas chegam aos consumidores sem alterar o estado da sessão.
   *
   * @returns Confirmação que libera a repetição de cada requisição pelo interceptor.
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
   * Solicita a revogação pelo fluxo protegido, que pode renovar o acesso e repetir a chamada.
   * Após o tratamento do interceptor, qualquer HTTP 401 equivale à saída local bem-sucedida.
   *
   * @returns Confirmação da saída após sucesso ou HTTP 401. O cancelamento conclui sem emitir.
   *   Os demais erros são propagados sem encerrar a sessão local.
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
