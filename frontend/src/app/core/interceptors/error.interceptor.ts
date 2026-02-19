import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenService } from '../auth/token.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const tokenService = inject(TokenService);

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        tokenService.removeTokens();
        router.navigate(['/auth/login']);
      }

      if (error.status === 403) {
        router.navigate(['/dashboard']);
      }

      const message = error.error?.message || 'Ocorreu um erro inesperado.';
      return throwError(() => ({ message, status: error.status, errors: error.error?.errors }));
    })
  );
};
