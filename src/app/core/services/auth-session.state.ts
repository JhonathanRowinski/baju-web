
import { Injectable, signal } from '@angular/core';
import type { AuthSessionModel } from '../models/auth-session.model';

/**
 * Mantém os metadados de expiração da sessão em memória e no `localStorage`.
 *
 * O guard usa a validade do refresh token para liberar rotas. O interceptor usa os dois
 * prazos para decidir se encaminha a requisição, renova a sessão ou redireciona para o login.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthSessionState {
  /** Chave de armazenamento local dos metadados de expiração. */
  private static readonly STORAGE_KEY = 'auth_session';

  /** Signal interno iniciado com os dados lidos do `localStorage`. */
  private readonly session = signal<AuthSessionModel | null>(this.loadSession());

  /** Signal de leitura exposto aos consumidores do estado da sessão. */
  readonly currentSession = this.session.asReadonly();

  /**
   * Verifica a presença dos metadados da sessão.
   *
   * @returns `true` quando há metadados em memória, independentemente da expiração.
   */
  hasSession(): boolean {
    return this.session() !== null;
  }

  /**
   * Verifica se o access token ainda pode ser usado, com base no horário armazenado.
   *
   * @returns `true` quando a sessão está ausente, o horário é inválido ou a expiração foi atingida.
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
   * Verifica se o prazo do refresh token permite renovar a sessão.
   *
   * @returns `true` quando a sessão está ausente, o horário é inválido ou a expiração foi atingida.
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
   * Atualiza o signal e grava as datas de expiração no `localStorage` após login ou renovação.
   *
   * @param session - Metadados mais recentes retornados pela API.
   */
  setSession(session: AuthSessionModel): void {
    this.session.set(session);

    localStorage.setItem(
      AuthSessionState.STORAGE_KEY,
      JSON.stringify(session)
    );
  }

  /**
   * Limpa os metadados em memória e no `localStorage`. O guard e o interceptor usam essa
   * operação quando a sessão local deixa de ser utilizável.
   */
  clearSession(): void {
    this.session.set(null);
    localStorage.removeItem(AuthSessionState.STORAGE_KEY);
  }

  /**
   * Restaura os metadados do `localStorage` na inicialização do serviço.
   *
   * Descarta o registro quando o conteúdo não pode ser lido ou as datas não são válidas.
   *
   * @returns Metadados recuperados ou `null` quando não há dados utilizáveis.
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
