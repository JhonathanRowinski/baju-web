import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { HomePageComponent } from './modules/home/pages/home/home.page';

export const routes: Routes = [
  {
    path: 'login',
    loadChildren: () => import('./modules/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    component: HomePageComponent,
    canActivate: [authGuard],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
