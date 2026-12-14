import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <main
      class="page-wrap grid min-h-[calc(100vh-9rem)] max-w-6xl items-center gap-10 py-10 lg:grid-cols-2"
    >
      <section class="hidden rounded-panel bg-brand px-10 py-12 text-white lg:block">
        <div class="mb-8 grid size-12 place-items-center rounded-2xl bg-white/15 text-2xl">✳</div>
        <p class="text-xs font-bold uppercase tracking-[.18em] text-white/70">WhatNow community</p>
        <h1 class="mt-3 max-w-md text-4xl font-bold leading-tight">
          {{ isLogin ? 'Stuck? Ask what now.' : 'Join the conversation.' }}
        </h1>
        <p class="mt-4 max-w-md text-white/80">
          {{
            isLogin
              ? 'Real answers from people who have already been through it.'
              : 'Ask your first question, or answer one you know the way through.'
          }}
        </p>
        <div class="mt-10 space-y-4 text-sm text-white/90">
          <p>✓ Ask in plain language, Pidgin included</p>
          <p>✓ Mark the answers that helped</p>
          <p>✓ Moderated so it stays civil</p>
        </div>
      </section>
      <section class="mx-auto w-full max-w-md">
        <div class="mb-7">
          <p class="eyebrow">WhatNow community</p>
          <h2 class="mt-2 text-3xl font-bold">
            {{ isLogin ? 'Welcome back.' : 'Create your account' }}
          </h2>
          <p class="mt-2 text-sm text-muted">
            {{ isLogin ? 'Log in to ask or answer.' : 'It takes under a minute to get started.' }}
          </p>
        </div>
        @if (notice) {
          <div
            class="mb-4 rounded-control border border-brand/20 bg-brand-soft p-3 text-sm text-brand-dark"
          >
            {{ notice }}
          </div>
        }
        @if (error) {
          <div class="mb-4 rounded-control border border-red-200 bg-red-50 p-3 text-sm text-danger">
            {{ error }}
          </div>
        }
        <form class="space-y-4" (ngSubmit)="submit()">
          @if (!isLogin) {
            <div>
              <label class="field-label" for="name">Full name</label
              ><input
                id="name"
                name="name"
                class="field"
                [(ngModel)]="name"
                required
                minlength="2"
                placeholder="Your full name"
              />
            </div>
          }
          <div>
            <label class="field-label" for="email">Email</label
            ><input
              id="email"
              name="email"
              class="field"
              [(ngModel)]="email"
              type="email"
              required
              autocomplete="email"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <div class="mb-1.5 flex items-center justify-between">
              <label class="field-label mb-0" for="password">Password</label>
              @if (isLogin) {
                <a routerLink="/forgot-password" class="text-xs font-semibold text-brand"
                  >Forgot password?</a
                >
              }
            </div>
            <input
              id="password"
              name="password"
              class="field"
              [(ngModel)]="password"
              type="password"
              required
              minlength="8"
              autocomplete="current-password"
              placeholder="At least 8 characters"
            />
          </div>
          @if (!isLogin) {
            <p class="-mt-2 text-xs text-muted">At least 8 characters.</p>
          }
          <button class="btn-primary w-full" type="submit" [disabled]="auth.loading()">
            {{ auth.loading() ? 'Please wait…' : isLogin ? 'Log in' : 'Create account' }}
          </button>
        </form>
        <p class="mt-7 text-center text-sm text-muted">
          {{ isLogin ? 'New to WhatNow?' : 'Already a member?' }}
          <a [routerLink]="isLogin ? '/register' : '/login'" class="font-semibold text-brand">{{
            isLogin ? 'Create an account' : 'Log in'
          }}</a>
        </p>
      </section>
    </main>
  `,
})
export class AuthComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly isLogin = this.route.snapshot.data['mode'] === 'login';
  name = '';
  email = '';
  password = '';
  notice = '';
  error = '';
  private readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

  submit(): void {
    this.error = '';
    const request = this.isLogin
      ? this.auth.login(this.email.trim(), this.password)
      : this.auth.register(this.name.trim(), this.email.trim(), this.password);
    request.subscribe({
      next: () => {
        const destination =
          this.returnUrl?.startsWith('/') && !this.returnUrl.startsWith('//')
            ? this.returnUrl
            : '/community';
        void this.router.navigateByUrl(destination);
      },
      error: error =>
        (this.error = error?.error?.message ?? 'Authentication failed. Please try again.'),
    });
  }
}
