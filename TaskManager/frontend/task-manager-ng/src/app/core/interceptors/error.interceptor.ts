import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

// ============================================================
// SLIDE 13 – Error handling interceptor
// Centralized HTTP error management — no try/catch in services
// ============================================================
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      switch (error.status) {
        case 401:
          // Token expired — auto logout and redirect
          authService.logout();
          break;
        case 403:
          router.navigate(['/unauthorized']);
          break;
        case 404:
          console.warn('Resource not found:', req.url);
          break;
        case 500:
          console.error('Server error — please try again later');
          break;
      }

      const message = error.error?.error ?? error.message ?? 'An error occurred';
      return throwError(() => new Error(message));
    })
  );
};
