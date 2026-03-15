import { Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';

// ============================================================
// SLIDE 6 – Advanced Routing: Lazy Loading + Guards
// loadComponent() for standalone components (Angular 15+)
// loadChildren() for feature module lazy loading
// ============================================================
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tasks',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    canActivate: [noAuthGuard],   // Redirect if already logged in
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: 'tasks',
    canActivate: [authGuard],    // Protect with JWT guard
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/tasks/task-list/task-list.component').then(m => m.TaskListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./features/tasks/task-form/task-form.component').then(m => m.TaskFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./features/tasks/task-form/task-form.component').then(m => m.TaskFormComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'tasks'
  }
];
