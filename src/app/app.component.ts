import { Component, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AuthSession } from './core/services/auth-session';
import { ThemeService } from './core/services/theme.services';

/**
 * Exibe o resultado da verificação inicial e acompanha o encerramento da sessão.
 * Os guards controlam a entrada nas rotas. A raiz conduz ao login quem perdeu
 * o acesso enquanto já estava em uma área protegida.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  standalone: true,
  template: `@if (session() === 'unverified') {
      <p role="alert">
        Não foi possível verificar a sessão. Recarregue a página para tentar novamente.
      </p>
    } @else {
      <router-outlet />
    }`,
})
export class AppComponent {
  /** Permite consultar a rota ativa após a conclusão de uma navegação. */
  private readonly router = inject(Router);

  /** Disponibiliza o estado atual da sessão. */
  readonly session = inject(AuthSession).currentSession;

  /** Disponibiliza o serviço de tema no componente raiz. */
  readonly theme = inject(ThemeService);

  /**
   * Redireciona o usuário ao login quando a sessão é encerrada
   * durante a permanência em uma rota protegida.
   */
  constructor() {
    effect(() => {
      if (this.session() !== 'unauthenticated' || this.router.currentNavigation()) {
        return;
      }

      let route = this.router.routerState.snapshot.root.firstChild;

      while (route) {
        const protectedRoute =
          route.routeConfig?.canActivate?.includes(authGuard) ||
          (route.firstChild && route.routeConfig?.canActivateChild?.includes(authGuard));

        if (protectedRoute) {
          void this.router.navigateByUrl('/login');
          return;
        }

        route = route.firstChild;
      }
    });
  }
}
