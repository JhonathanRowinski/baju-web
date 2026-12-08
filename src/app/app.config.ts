import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { ThemeService } from './core/services/theme.services';
import { routes } from './app.routes';

/**
 * Configura os providers globais e inicializa a infraestrutura da aplicação.
 *
 * Responsável por registrar o roteamento, configurar o cliente HTTP com o
 * interceptor de autenticação e restaurar a preferência de tema do usuário
 * antes da renderização dos componentes.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAppInitializer(() => {
      inject(ThemeService).initialize();
    }),
  ],
};
