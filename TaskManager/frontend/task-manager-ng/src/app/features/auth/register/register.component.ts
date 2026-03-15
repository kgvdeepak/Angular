import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder, FormGroup, Validators, ReactiveFormsModule,
  AbstractControl, ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

// ============================================================
// SLIDE 7 – Cross-field Validation (password confirmation)
// Custom validators that compare multiple form fields
// ============================================================
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password && confirm && password !== confirm
    ? { passwordMismatch: true }
    : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <span class="auth-icon">📝</span>
          <h1>Create Account</h1>
          <p>Join Task Manager today</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" novalidate>

          <div class="form-group">
            <label>Username</label>
            <input type="text" formControlName="username"
              placeholder="johndoe" [class.invalid]="isInvalid('username')" />
            <div class="error-msg" *ngIf="isInvalid('username')">
              <span *ngIf="f['username'].errors?.['required']">Username is required</span>
              <span *ngIf="f['username'].errors?.['minlength']">Minimum 3 characters</span>
            </div>
          </div>

          <div class="form-group">
            <label>Email</label>
            <input type="email" formControlName="email"
              placeholder="you@example.com" [class.invalid]="isInvalid('email')" />
            <div class="error-msg" *ngIf="isInvalid('email')">
              <span *ngIf="f['email'].errors?.['required']">Email is required</span>
              <span *ngIf="f['email'].errors?.['email']">Enter a valid email</span>
            </div>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" formControlName="password"
              placeholder="••••••••" [class.invalid]="isInvalid('password')" />
            <div class="error-msg" *ngIf="isInvalid('password')">
              <span *ngIf="f['password'].errors?.['required']">Password is required</span>
              <span *ngIf="f['password'].errors?.['minlength']">Minimum 6 characters</span>
            </div>
          </div>

          <div class="form-group">
            <label>Confirm Password</label>
            <input type="password" formControlName="confirmPassword"
              placeholder="••••••••" [class.invalid]="isInvalid('confirmPassword')" />
            <!-- SLIDE 7 – Cross-field validation error -->
            <div class="error-msg"
              *ngIf="registerForm.errors?.['passwordMismatch'] && registerForm.get('confirmPassword')?.touched">
              Passwords do not match
            </div>
          </div>

          <div class="server-error" *ngIf="serverError">{{ serverError }}</div>

          <button type="submit" class="btn-primary" [disabled]="loading">
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <div class="auth-footer">
          Already have an account? <a routerLink="/auth/login">Sign in</a>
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
      width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 3rem; display: block; }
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
  `]
})
export class RegisterComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  registerForm!: FormGroup;
  loading = false;
  serverError = '';

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordMatchValidator });  // Cross-field validator
  }

  get f() { return this.registerForm.controls; }

  isInvalid(field: string): boolean {
    const c = this.registerForm.get(field)!;
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.serverError = '';

    const { confirmPassword, ...data } = this.registerForm.value;
    this.authService.register(data).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: err => {
        this.serverError = err.message;
        this.loading = false;
      }
    });
  }
}
