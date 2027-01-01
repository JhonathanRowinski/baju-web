import { Component, inject } from '@angular/core';
import { isActive, Router, RouterLink, RouterOutlet } from '@angular/router';

import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoginArtComponent } from '../components/login-art/login-art.component';
import { LoginHandler } from '../handlers/login.handler';
import { RegisterHandler } from '../handlers/register.handler';

/**
 * Exibe a estrutura comum às telas de login e cadastro.
 *
 * A rota ativa determina qual formulário aparece, o título da tela e o destino do link de troca.
 */
@Component({
  selector: 'auth-container-component',
  standalone: true,
  imports: [RouterOutlet, RouterLink, LoginArtComponent, ButtonComponent],
  providers: [LoginHandler, RegisterHandler],
  templateUrl: './auth.container.html',
  styleUrl: './auth.container.scss',
})
export class AuthContainerComponent {
  /** Handler que informa se o login está em andamento para bloquear a troca de formulário. */
  protected readonly loginHandler = inject(LoginHandler);

  /** Handler que informa se o cadastro está em andamento para bloquear a troca de formulário. */
  protected readonly registerHandler = inject(RegisterHandler);

  /** Indica se a rota ativa é `/cadastro`. Nesse caso, o link "Entrar" leva ao login. */
  protected readonly isRegistering = isActive('/cadastro', inject(Router), {
    paths: 'exact',
    queryParams: 'ignored',
  });
}
