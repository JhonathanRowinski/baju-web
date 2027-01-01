import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { authInterceptor } from './core/interceptors/auth.interceptor';
import { ThemeService } from './core/services/theme.services';
import { SessionVerificationService } from './core/services/session-verification.service';
import { routes } from './app.routes';

/**
 * Configura as rotas, o tratamento de erros e o cliente HTTP usado pela aplicação.
 *
 * Antes de exibir a primeira tela, o Angular restaura o tema e aguarda a verificação da sessão.
 * As chamadas à API passam pelo interceptor de autenticação e pela proteção XSRF.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),
      withInterceptors([authInterceptor]),
    ),
    provideAppInitializer(() => inject(SessionVerificationService).verify()),
    provideAppInitializer(() => {
      inject(ThemeService).initialize();
    }),
  ],
};
