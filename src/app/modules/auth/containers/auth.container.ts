import { Component, inject } from '@angular/core';
import { isActive, Router, RouterLink, RouterOutlet } from '@angular/router';

import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoginArtComponent } from '../components/login-art/login-art.component';
import { LoginHandler } from '../handlers/login.handler';
import { RegisterHandler } from '../handlers/register.handler';

/** Compartilha a identidade visual e os handlers entre as rotas de login e cadastro. */
@Component({
  selector: 'auth-container-component',
  standalone: true,
  imports: [RouterOutlet, RouterLink, LoginArtComponent, ButtonComponent],
  providers: [LoginHandler, RegisterHandler],
  templateUrl: './auth.container.html',
  styleUrl: './auth.container.scss',
})
export class AuthContainerComponent {
  protected readonly loginHandler = inject(LoginHandler);
  protected readonly registerHandler = inject(RegisterHandler);

  /** Deriva o título e a navegação da rota ativa, inclusive ao voltar pelo navegador. */
  protected readonly isRegistering = isActive('/cadastro', inject(Router), {
    paths: 'exact',
    queryParams: 'ignored',
  });
}
