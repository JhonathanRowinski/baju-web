import type { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { HomePageComponent } from './modules/home/pages/home/home.page';

/**
 * Define a página inicial protegida e carrega as rotas de login e cadastro quando necessárias.
 * Endereços desconhecidos redirecionam para a página inicial.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomePageComponent,
    canActivate: [authGuard],
  },
  {
    path: '',
    loadChildren: () => import('./modules/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
