import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { catchError, EMPTY, takeLast, tap, type Observable } from 'rxjs';

import { authInterceptor } from './core/interceptors/auth.interceptor';
import { ThemeService } from './core/services/theme.services';
import { AuthSession } from './core/services/auth-session';
import { AuthRepository } from './data/auth/auth.repository';
import { routes } from './app.routes';

/**
 * Aguarda a consulta inicial e a eventual repetição pelo interceptor.
 * A ausência de corpo no 204 confirma o acesso. Falhas transitórias deixam a sessão indeterminada.
 *
 * @returns Fluxo que libera a navegação inicial após a conclusão da consulta.
 */
export function initializeSession(): Observable<void> {
  const authRepository = inject(AuthRepository);
  const authSession = inject(AuthSession);

  return authRepository.session()
    .pipe(
      takeLast(1),
      tap(() => authSession.setSession()),
      catchError(() => EMPTY),
    );
}

/**
 * Configura os providers globais e inicializa a infraestrutura da aplicação.
 *
 * Responsável por registrar o roteamento, configurar o cliente HTTP com o
 * interceptor de autenticação e XSRF, verificar a sessão e restaurar o tema
 * antes da renderização dos componentes.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),
      withInterceptors([authInterceptor]),
    ),
    provideAppInitializer(initializeSession),
    provideAppInitializer(() => {
      inject(ThemeService).initialize();
    }),
  ],
};
