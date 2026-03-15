import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// ============================================================
// SLIDE 6 – Route Guards: CanActivate
// Protects routes from unauthenticated access
// Functional guard (Angular 15+) — no class boilerplate
// ============================================================
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn) {
    return true;
  }

  // Redirect to login, preserve intended URL for post-login redirect
  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: state.url }
  });
};

// ============================================================
// SLIDE 6 – Guard for already-authenticated users
// Prevents logged-in users from seeing login/register pages
// ============================================================
export const noAuthGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn) return true;
  return router.createUrlTree(['/tasks']);
};
