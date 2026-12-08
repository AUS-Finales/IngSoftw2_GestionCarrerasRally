import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { portalGuard } from './core/guards/portal.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión · Gestión de Rally',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    // Portal público: carreras e inscriptos, sin login (el admin va directo a su panel)
    path: '',
    title: 'Gestión de Rally',
    canActivate: [portalGuard],
    loadComponent: () => import('./features/portal/portal').then((m) => m.Portal),
  },
  {
    // Preinscripción online (precondición del UC1)
    path: 'preinscripcion',
    title: 'Preinscripción · Gestión de Rally',
    loadComponent: () =>
      import('./features/preinscripcion/preinscripcion-publica').then((m) => m.PreinscripcionPublica),
  },
  {
    // Panel de gestión: solo administradores. Botonera a la izquierda y cada sección adentro.
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./features/admin/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        title: 'Panel de gestión · Gestión de Rally',
        loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
      },
      {
        // UC1 - Inscripción de una tripulación a una competencia
        path: 'inscripciones',
        title: 'Inscripciones · Gestión de Rally',
        loadComponent: () => import('./features/admin/inscripciones/inscripciones').then((m) => m.Inscripciones),
      },
      {
        path: 'inscripciones/nueva',
        title: 'Nueva inscripción · Gestión de Rally',
        loadComponent: () =>
          import('./features/admin/inscripciones/nueva-inscripcion').then((m) => m.NuevaInscripcion),
      },
      {
        path: 'inscripciones/:id/carnet',
        title: 'Carnet · Gestión de Rally',
        loadComponent: () => import('./features/admin/inscripciones/carnet-page').then((m) => m.CarnetPage),
      },
      {
        // UC2 - Gestionar las Carreras: una ruta por cada opción del caso de uso
        path: 'carreras',
        title: 'Carreras · Gestión de Rally',
        data: { operacion: 'consulta' },
        loadComponent: () => import('./features/admin/carreras/carreras').then((m) => m.Carreras),
      },
      {
        path: 'carreras/nueva',
        title: 'Nueva Carrera · Gestión de Rally',
        data: { operacion: 'alta' },
        loadComponent: () => import('./features/admin/carreras/carreras').then((m) => m.Carreras),
      },
      {
        path: 'carreras/modificar',
        title: 'Modificación de Carrera · Gestión de Rally',
        data: { operacion: 'modificacion' },
        loadComponent: () => import('./features/admin/carreras/carreras').then((m) => m.Carreras),
      },
      {
        path: 'carreras/baja',
        title: 'Baja de Carrera · Gestión de Rally',
        data: { operacion: 'baja' },
        loadComponent: () => import('./features/admin/carreras/carreras').then((m) => m.Carreras),
      },
      {
        path: 'portal',
        title: 'Portal público · Gestión de Rally',
        loadComponent: () => import('./features/admin/portal-publico').then((m) => m.PortalPublico),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
