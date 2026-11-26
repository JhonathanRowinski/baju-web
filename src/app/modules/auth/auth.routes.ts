import { Routes } from '@angular/router';
import { LoginHandler } from '../../application/auth/login.handler';
import { AuthRepository } from '../../data/auth/auth.repository';
import { LoginPageComponent } from './pages/login/login.page';

/**
 * Defines the routes and scoped providers for the authentication feature.
 */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: LoginPageComponent,
    providers: [LoginHandler, AuthRepository],
  },
];
