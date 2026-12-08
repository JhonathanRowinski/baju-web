import { Routes } from '@angular/router';
import { LoginHandler } from './handlers/login.handler';
import { AuthRepository } from '../../data/auth/auth.repository';
import { LoginPageComponent } from './pages/login/login.page';

/**
 * Declara a rota do formulário e os providers `LoginHandler` e `AuthRepository` no seu escopo.
 *
 * O roteamento da aplicação carrega essa configuração ao acessar `/login`.
 */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: LoginPageComponent,
    providers: [LoginHandler, AuthRepository],
  },
];
