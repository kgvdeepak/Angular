import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from './core/services/auth.service';

// ============================================================
// SLIDE 4 – Standalone Components (Angular 15+)
// Self-contained with imports array — no NgModule needed
// ============================================================
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AsyncPipe],
  template: `
    <div class="app-shell">
      <!-- Navigation Bar -->
      <nav class="navbar" *ngIf="authService.isLoggedIn">
        <div class="nav-brand">
          <span class="brand-icon">✓</span>
          <span class="brand-text">TaskManager</span>
        </div>
        <div class="nav-links">
          <a routerLink="/tasks" routerLinkActive="active">My Tasks</a>
          <a routerLink="/tasks/new" routerLinkActive="active">+ New Task</a>
        </div>
        <div class="nav-user">
          <span class="user-badge">{{ (authService.currentUser$ | async)?.username }}</span>
          <button class="btn-logout" (click)="authService.logout()">Logout</button>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .app-shell { min-height: 100vh; background: #f8fafc; font-family: 'Inter', sans-serif; }
    .navbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 2rem; height: 60px; background: #1e293b;
      color: white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
    .nav-brand { display: flex; align-items: center; gap: 0.5rem; }
    .brand-icon { font-size: 1.4rem; color: #22d3ee; }
    .brand-text { font-size: 1.1rem; font-weight: 700; color: white; }
    .nav-links { display: flex; gap: 1.5rem; }
    .nav-links a {
      color: #94a3b8; text-decoration: none; font-size: 0.9rem;
      font-weight: 500; padding: 0.3rem 0.6rem; border-radius: 4px;
      transition: color 0.2s;
    }
    .nav-links a.active, .nav-links a:hover { color: white; background: #334155; }
    .nav-user { display: flex; align-items: center; gap: 1rem; }
    .user-badge {
      background: #334155; padding: 0.25rem 0.75rem;
      border-radius: 20px; font-size: 0.85rem; color: #94a3b8;
    }
    .btn-logout {
      background: #dc2626; color: white; border: none;
      padding: 0.4rem 1rem; border-radius: 6px; cursor: pointer;
      font-size: 0.85rem; transition: background 0.2s;
    }
    .btn-logout:hover { background: #b91c1c; }
    .main-content { padding: 2rem; max-width: 1200px; margin: 0 auto; }
  `]
})
export class AppComponent {
  readonly authService = inject(AuthService);
}
