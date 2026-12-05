import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

/**
 * Si el backend responde 401 (token vencido o inválido), cierra la sesión y
 * vuelve al login. El 401 del propio login no cuenta: es "contraseña incorrecta".
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.endsWith('/api/auth/login')) {
        authService.logout();
      }
      return throwError(() => error);
    }),
  );
};
