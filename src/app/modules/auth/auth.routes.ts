import type { Routes } from '@angular/router';

import { loginGuard } from '../../core/guards/auth.guard';
import { LoginFormComponent } from './components/login-form/login-form.component';
import { RegisterFormComponent } from './components/register-form/register-form.component';
import { AuthContainerComponent } from './containers/auth.container';

/** Mantém o contêiner de autenticação montado ao navegar entre os formulários públicos. */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: AuthContainerComponent,
    canActivateChild: [loginGuard],
    children: [
      { path: 'login', component: LoginFormComponent },
      { path: 'cadastro', component: RegisterFormComponent },
    ],
  },
];
