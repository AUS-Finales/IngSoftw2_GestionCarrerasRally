import { RenderMode, ServerRoute } from '@angular/ssr';

// Todas las rutas se renderizan en el navegador: la sesión (token en localStorage)
// solo existe ahí, así que no tiene sentido pre-renderizarlas en el servidor.
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
