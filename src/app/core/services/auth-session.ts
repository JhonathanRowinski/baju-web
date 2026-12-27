import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

import type { AuthSessionModel } from '../models/auth-session.model';

/**
 * Mantém em memória a última confirmação de acesso e sinaliza mudanças de sessão.
 * A renovação dos cookies mantém a mesma identidade e não autentica o usuário por si só.
 */
@Injectable({ providedIn: 'root' })
export class AuthSession {
  /** Estado gravável restrito às transições de autenticação. */
  private readonly session = signal<AuthSessionModel>('unverified');

  /** Notifica o encerramento apenas aos consumidores da sessão em curso. */
  private readonly sessionEnded = new Subject<void>();

  /** Cada renovação confirmada recebe uma identidade única, sem armazenar credenciais. */
  private readonly renewed = signal<symbol>(Symbol());

  /** Estado consultado pelos guards e pela apresentação durante a inicialização. */
  readonly currentSession = this.session.asReadonly();

  /** Interrompe operações vinculadas à sessão anterior no encerramento. */
  readonly sessionEnded$ = this.sessionEnded.asObservable();

  /** Permite que requisições já enviadas reconheçam uma renovação concluída enquanto aguardavam. */
  readonly sessionRenewed = this.renewed.asReadonly();

  /** Confirma o acesso após o login ou a consulta inicial bem-sucedida. */
  setSession(): void {
    this.session.set('authenticated');
  }

  /** Sinaliza a rotação confirmada pela API sem alterar o estado de autenticação. */
  renewSession(): void {
    this.renewed.set(Symbol());
  }

  /** Encerra o acesso local antes de cancelar as operações protegidas pendentes. */
  clearSession(): void {
    this.session.set('unauthenticated');
    this.sessionEnded.next();
  }
}
