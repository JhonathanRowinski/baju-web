import { Injectable, inject } from '@angular/core';
import { catchError, EMPTY, takeLast, tap, type Observable } from 'rxjs';

import { AuthRepository } from '../../data/auth/auth.repository';
import { AuthSession } from './auth-session';

/** Consulta a API ao iniciar a aplicação para descobrir se o usuário já está autenticado. */
@Injectable({ providedIn: 'root' })
export class SessionVerificationService {
  /** Serviço que consulta a sessão e permite que o interceptor renove credenciais vencidas. */
  private readonly repository = inject(AuthRepository);

  /** Estado de autenticação que recebe a confirmação de acesso quando a consulta termina com sucesso. */
  private readonly session = inject(AuthSession);

  /**
   * Confirma o acesso somente se a consulta emitir uma resposta e terminar com sucesso.
   *
   * Uma falha temporária mantém a sessão como `unverified`. Se a API rejeitar o refresh token,
   * o método preserva o estado `unauthenticated` definido pelo `AuthRepository`.
   *
   * @returns Emite a última resposta da consulta. Em caso de erro ou conclusão sem resposta,
   *   termina sem emitir e permite que a aplicação conclua a inicialização.
   */
  verify(): Observable<void> {
    return this.repository.session()
    .pipe(
      takeLast(1),
      tap(() => this.session.setSession()),
      catchError(() => EMPTY),
    );
  }
}
