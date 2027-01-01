import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { AuthSession } from './core/services/auth-session';
import { ThemeService } from './core/services/theme.services';
import { ServerUnavailableComponent } from './shared/components/server-unavailable/server-unavailable.component';
import { ToastComponent } from './shared/components/toast/toast.component';

/**
 * Exibe a tela de indisponibilidade quando a verificação inicial da sessão não chega a uma conclusão.
 * Nos demais casos, mostra a página da rota ativa. O toast continua disponível em ambas as telas.
 *
 * Se a sessão terminar enquanto o usuário estiver em uma página protegida, abre a tela de login.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ServerUnavailableComponent, ToastComponent],
  standalone: true,
  template: `
  @if (session() === 'unverified') {
    <app-server-unavailable
      [loading]="reloading()"
      (retry)="reloadPage()"
    />
  } @else {
    <router-outlet />
  }
  <app-toast />`,
})
export class AppComponent {
  /** Roteador usado para identificar a página aberta e redirecionar o usuário ao login. */
  private readonly router = inject(Router);

  /** Indica se o usuário já pediu ao navegador para recarregar a página. */
  readonly reloading = signal(false);

  /** Estado de autenticação que determina se a aplicação pode exibir a rota atual. */
  readonly session = inject(AuthSession).currentSession;

  /** Serviço que aplica e salva o tema claro ou escuro da aplicação. */
  readonly theme = inject(ThemeService);

  /**
   * Observa o encerramento da sessão enquanto uma página está aberta.
   *
   * Espera o fim da navegação para verificar se a página atual exige login.
   * Em uma página pública, o usuário pode permanecer onde está.
   */
  constructor() {
    effect(() => {
      if (this.session() !== 'unauthenticated' || this.router.currentNavigation()) {
        return;
      }

      // A rota protegida pode estar dentro de outra rota, como um contêiner com páginas filhas.
      let route = this.router.routerState.snapshot.root.firstChild;

      while (route) {
        // O guard pode proteger a própria rota ou o acesso a uma de suas filhas.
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

  /** Recarrega a página inteira pelo navegador. Ao iniciar de novo, a aplicação consulta a sessão. */
  reloadPage(): void {
    if (this.reloading()) {
      return;
    }

    this.reloading.set(true);
    window.location.reload();
  }
}
