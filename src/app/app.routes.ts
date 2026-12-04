import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'promociones',
    loadChildren: () => import('./promociones/promociones.routes').then((m) => m.PROMOCIONES_ROUTES),
  },
  {
    path: 'clientes',
    loadChildren: () => import('./clientes/clientes.routes').then((m) => m.CLIENTES_ROUTES),
  },
  {
    path: 'salones',
    loadChildren: () => import('./salones/salones.routes').then((m) => m.SALONES_ROUTES),
  },
  {
    path: 'reservaciones',
    loadChildren: () => import('./reservaciones/reservaciones.routes').then((m) => m.RESERVACIONES_ROUTES),
  },
  {
    path: 'no-encontrado',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
