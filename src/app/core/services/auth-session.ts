import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

import type { AuthSessionModel } from '../models/auth-session.model';

/**
 * Guarda em memória o estado de autenticação que as páginas e os guards consultam.
 *
 * Avisa o interceptor quando a sessão termina e registra cada renovação de credenciais.
 * A renovação sozinha não confirma que a consulta inicial da sessão teve sucesso.
 */
@Injectable({ providedIn: 'root' })
export class AuthSession {
  /** Estado de autenticação atual. Começa em `unverified` até que haja uma resposta conclusiva. */
  private readonly session = signal<AuthSessionModel>('unverified');

  /** Emite um aviso quando `clearSession()` encerra o acesso local. */
  private readonly sessionEnded = new Subject<void>();

  /** Identificador da última renovação. Muda a cada sucesso e não contém dados dos tokens. */
  private readonly renewed = signal<symbol>(Symbol());

  /** Estado de autenticação disponível para leitura pelas páginas e pelos guards. */
  readonly currentSession = this.session.asReadonly();

  /** Evento que o interceptor recebe ao fim da sessão para cancelar chamadas pendentes. */
  readonly sessionEnded$ = this.sessionEnded.asObservable();

  /** Identificador que permite saber se outra chamada já renovou o acesso após o envio da requisição. */
  readonly sessionRenewed = this.renewed.asReadonly();

  /** Marca o usuário como autenticado após a confirmação do login ou da sessão pela API. */
  setSession(): void {
    this.session.set('authenticated');
  }

  /** Atualiza o identificador que sinaliza a renovação das credenciais ao interceptor. */
  renewSession(): void {
    this.renewed.set(Symbol());
  }

  /** Marca o usuário como não autenticado e avisa as chamadas pendentes que a sessão terminou. */
  clearSession(): void {
    this.session.set('unauthenticated');
    this.sessionEnded.next();
  }
}
