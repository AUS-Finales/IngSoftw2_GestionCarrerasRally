import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/** El portal público es para visitantes: un administrador logueado va directo a su panel. */
export const portalGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.getToken() !== null && authService.esAdmin()
    ? inject(Router).createUrlTree(['/admin'])
    : true;
};
