import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { environment } from '../../../environments/environment';

// ============================================================
// SLIDE 5 – Dependency Injection: providedIn: 'root'
// Tree-shakable singleton service at root level
// SLIDE 14 – JWT token storage and management
// ============================================================
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // BehaviorSubject allows components to react to auth state changes
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(
    this.loadFromStorage()
  );

  currentUser$ = this.currentUserSubject.asObservable();

  get isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }

  get token(): string | null {
    return this.currentUserSubject.value?.token ?? null;
  }

  get currentUser(): AuthResponse | null {
    return this.currentUserSubject.value;
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => this.storeAuth(response))
    );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap(response => this.storeAuth(response))
    );
  }

  logout(): void {
    localStorage.removeItem('auth');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  private storeAuth(auth: AuthResponse): void {
    localStorage.setItem('auth', JSON.stringify(auth));
    this.currentUserSubject.next(auth);
  }

  private loadFromStorage(): AuthResponse | null {
    try {
      const raw = localStorage.getItem('auth');
      if (!raw) return null;
      const auth: AuthResponse = JSON.parse(raw);
      // Auto-logout if token expired
      if (new Date(auth.expiresAt) < new Date()) {
        localStorage.removeItem('auth');
        return null;
      }
      return auth;
    } catch {
      return null;
    }
  }
}
