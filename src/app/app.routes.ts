import type { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { HomePageComponent } from './modules/home/pages/home/home.page';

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
