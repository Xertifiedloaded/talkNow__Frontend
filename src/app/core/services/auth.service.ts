import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, of, tap } from 'rxjs';
import { ApiService } from './api.service';
import { ApiUser, AuthResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly tokenKey = 'whatnow_access_token';
  readonly user = signal<ApiUser | null>(null);
  readonly loading = signal(false);
  readonly isAuthenticated = () => !!this.token();
  readonly isAdmin = () => this.user()?.role === 'admin';

  token(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(this.tokenKey);
  }

  login(email: string, password: string): Observable<ApiUser> {
    this.loading.set(true);
    return this.api.post<AuthResponse>('/auth/login', { email, password }).pipe(
      tap(response => this.storeSession(response)),
      map(response => response.user),
      finalize(() => this.loading.set(false)),
    );
  }

  register(name: string, email: string, password: string): Observable<ApiUser> {
    this.loading.set(true);
    return this.api
      .post<AuthResponse>('/auth/register', { name, email, password, role: 'member' })
      .pipe(
        tap(response => this.storeSession(response)),
        map(response => response.user),
        finalize(() => this.loading.set(false)),
      );
  }

  googleLogin(idToken: string): Observable<ApiUser> {
    return this.api.post<AuthResponse>('/auth/google', { idToken }).pipe(
      tap(response => this.storeSession(response)),
      map(response => response.user),
    );
  }

  loadCurrentUser(): Observable<ApiUser | null> {
    if (!this.token()) return of(null);
    return this.api.get<{ user: ApiUser }>('/auth/me').pipe(
      map(response => response.user),
      tap(user => this.user.set(user)),
      catchError(() => {
        this.clearSession();
        return of(null);
      }),
    );
  }

  forgotPassword(email: string): Observable<{ message: string; developmentResetToken?: string }> {
    return this.api.post('/auth/forgot-password', { email });
  }

  resetPassword(token: string, password: string): Observable<{ message: string }> {
    return this.api.post('/auth/reset-password', { token, password });
  }

  logout(): void {
    this.api
      .post('/auth/logout')
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.clearSession();
        void this.router.navigate(['/login']);
      });
  }

  private storeSession(response: AuthResponse): void {
    if (typeof localStorage !== 'undefined')
      localStorage.setItem(this.tokenKey, response.accessToken);
    this.user.set(response.user);
  }

  expireSession(): void {
    this.clearSession();
  }

  private clearSession(): void {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(this.tokenKey);
    this.user.set(null);
  }
}
