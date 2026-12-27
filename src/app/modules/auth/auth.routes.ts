import { Routes } from '@angular/router';
import { LoginHandler } from './handlers/login.handler';
import { LoginPageComponent } from './pages/login/login.page';

/**
 * Declara a rota do formulário e o provider `LoginHandler` no seu escopo.
 *
 * O roteamento da aplicação carrega essa configuração ao acessar `/login`.
 */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: LoginPageComponent,
    providers: [LoginHandler],
  },
];
