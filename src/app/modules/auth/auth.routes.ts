import { Routes } from '@angular/router';
import { LoginPageComponent } from './pages/login/login.page';
import { LoginHandler } from '../../application/auth/login.handler';
import { AuthRepository } from '../../data/auth/auth.repository';

/** Routes and route-scoped providers for the authentication feature. */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: LoginPageComponent,
    providers: [LoginHandler, AuthRepository],
  },
];
