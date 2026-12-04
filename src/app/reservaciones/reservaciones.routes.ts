import { Routes } from '@angular/router';

export const RESERVACIONES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./reservacion-list.page').then((m) => m.ReservacionListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./reservacion-form.page').then((m) => m.ReservacionFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./reservacion-form.page').then((m) => m.ReservacionFormPage),
  },
  {
    path: ':id/salones',
    loadComponent: () => import('./reservacion-salones.page').then((m) => m.ReservacionSalonesPage),
  },
];
