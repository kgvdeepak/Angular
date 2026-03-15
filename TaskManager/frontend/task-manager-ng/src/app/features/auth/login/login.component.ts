import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

// ============================================================
// SLIDE 7 – Reactive Forms & Validation
// FormBuilder, Validators, typed error display
// SLIDE 4 – Standalone Component with inline imports
// ============================================================
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <span class="auth-icon">✓</span>
          <h1>Welcome Back</h1>
          <p>Sign in to your Task Manager</p>
        </div>

        <!-- SLIDE 7 – Reactive Form with validation -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" novalidate>

          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="demo@example.com"
              [class.invalid]="isInvalid('email')"
            />
            <!-- Validation error messages -->
            <div class="error-msg" *ngIf="isInvalid('email')">
              <span *ngIf="f['email'].errors?.['required']">Email is required</span>
              <span *ngIf="f['email'].errors?.['email']">Enter a valid email address</span>
            </div>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••"
              [class.invalid]="isInvalid('password')"
            />
            <div class="error-msg" *ngIf="isInvalid('password')">
              <span *ngIf="f['password'].errors?.['required']">Password is required</span>
              <span *ngIf="f['password'].errors?.['minlength']">Minimum 6 characters</span>
            </div>
          </div>

          <div class="server-error" *ngIf="serverError">{{ serverError }}</div>

          <button type="submit" class="btn-primary" [disabled]="loading">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="auth-footer">
          Don't have an account? <a routerLink="/auth/register">Register</a>
        </div>

        <div class="demo-hint">
          <strong>Demo credentials:</strong> demo&#64;example.com / Demo&#64;123
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh; display: flex; align-items: center;
      justify-content: center; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      padding: 1rem;
    }
    .auth-card {
      background: white; border-radius: 16px; padding: 2.5rem;
      width: 100%; max-width: 420px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 3rem; display: block; margin-bottom: 0.5rem; }
    h1 { margin: 0; color: #1e293b; font-size: 1.75rem; }
    p { color: #64748b; margin: 0.5rem 0 0; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; margin-bottom: 0.4rem; font-size: 0.875rem; font-weight: 600; color: #374151; }
    input {
      width: 100%; padding: 0.75rem 1rem; border: 2px solid #e5e7eb;
      border-radius: 8px; font-size: 1rem; transition: border-color 0.2s;
      box-sizing: border-box; outline: none;
    }
    input:focus { border-color: #6366f1; }
    input.invalid { border-color: #ef4444; }
    .error-msg { color: #ef4444; font-size: 0.8rem; margin-top: 0.3rem; }
    .server-error {
      background: #fee2e2; color: #dc2626; padding: 0.75rem;
      border-radius: 8px; font-size: 0.875rem; margin-bottom: 1rem;
    }
    .btn-primary {
      width: 100%; padding: 0.85rem; background: #6366f1; color: white;
      border: none; border-radius: 8px; font-size: 1rem; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-primary:hover:not(:disabled) { background: #4f46e5; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .auth-footer { text-align: center; margin-top: 1.5rem; color: #64748b; font-size: 0.875rem; }
    .auth-footer a { color: #6366f1; font-weight: 600; text-decoration: none; }
    .demo-hint {
      margin-top: 1rem; padding: 0.75rem; background: #f0f9ff;
      border-radius: 8px; font-size: 0.8rem; color: #0369a1; text-align: center;
    }
  `]
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  loginForm!: FormGroup;
  loading = false;
  serverError = '';
  private returnUrl = '/tasks';

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] ?? '/tasks';

    // SLIDE 7 – FormBuilder with typed validators
    this.loginForm = this.fb.group({
      email: ['demo@example.com', [Validators.required, Validators.email]],
      password: ['Demo@123', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() { return this.loginForm.controls; }

  // Helper: show error only after user has interacted
  isInvalid(field: string): boolean {
    const c = this.loginForm.get(field)!;
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.serverError = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl),
      error: err => {
        this.serverError = err.message;
        this.loading = false;
      }
    });
  }
}
