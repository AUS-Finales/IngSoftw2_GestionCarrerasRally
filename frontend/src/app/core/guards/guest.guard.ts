import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/** Para el login: si ya hay sesión, manda directo al panel. */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.getToken() !== null && authService.estaLogueado()
    ? inject(Router).createUrlTree(['/admin'])
    : true;
};
