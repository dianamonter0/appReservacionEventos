import { Routes } from '@angular/router';

export const SALONES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./salon-list.page').then((m) => m.SalonListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./salon-form.page').then((m) => m.SalonFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./salon-form.page').then((m) => m.SalonFormPage),
  },
];
