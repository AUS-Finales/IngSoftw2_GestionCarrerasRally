import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/** Solo deja pasar a un administrador logueado; si no, manda al login. */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.getToken() !== null && authService.esAdmin()
    ? true
    : inject(Router).createUrlTree(['/login']);
};
