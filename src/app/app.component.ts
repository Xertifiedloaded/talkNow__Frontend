import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'wn-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div class="page-wrap flex h-16 items-center justify-between gap-4">
        <a routerLink="/" class="flex items-center gap-2.5 font-display text-xl font-bold text-ink"
          ><span class="grid size-9 place-items-center rounded-xl bg-brand text-white"
            ><svg viewBox="0 0 32 32" class="size-7" aria-hidden="true">
              <path
                d="M6 10.5A3.5 3.5 0 0 1 9.5 7h13a3.5 3.5 0 0 1 3.5 3.5v7a3.5 3.5 0 0 1-3.5 3.5H15l-6 5v-5.3a3.5 3.5 0 0 1-3-3.2z"
                fill="white"
              />
              <circle cx="16" cy="14" r="2" fill="#F5B31B" /></svg></span
          >WhatNow</a
        >
        <nav class="hidden items-center gap-6 text-sm font-medium text-ink-soft md:flex">
          <a routerLink="/community" class="hover:text-brand">Explore</a
          ><a routerLink="/ask" class="hover:text-brand">Ask a question</a>
          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="hover:text-brand">Admin</a>
          }
        </nav>
        <div class="flex items-center gap-2">
          @if (auth.isAuthenticated()) {
            <span class="hidden max-w-36 truncate text-sm font-semibold text-ink sm:inline">{{
              auth.user()?.name
            }}</span><button
              type="button"
              class="btn-secondary min-h-10 px-4"
              (click)="auth.logout()"
            >
              Log out
            </button>
          } @else {
            <a routerLink="/login" class="btn-secondary min-h-10 px-4">Log in</a
            ><a routerLink="/register" class="btn-primary hidden min-h-10 px-4 sm:inline-flex"
              >Join community</a
            >
          }
        </div>
      </div>
    </header>
    <router-outlet />
    <nav
      class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden"
    >
      <a
        routerLink="/"
        class="flex flex-col items-center gap-0.5 py-1 text-xs font-semibold text-muted"
        ><span class="text-lg">⌂</span>Home</a
      ><a
        routerLink="/community"
        fragment="questions"
        class="flex flex-col items-center gap-0.5 py-1 text-xs font-semibold text-muted"
        ><span class="text-lg">⌕</span>Search</a
      ><a
        routerLink="/ask"
        class="flex flex-col items-center gap-0.5 py-1 text-xs font-semibold text-brand"
        ><span class="grid size-7 place-items-center rounded-full bg-brand text-base text-white"
          >＋</span
        >Ask</a
      >
      @if (auth.isAuthenticated()) {
        <button
          (click)="auth.logout()"
          class="flex flex-col items-center gap-0.5 py-1 text-xs font-semibold text-muted"
        >
          <span class="text-lg">◯</span>Log out
        </button>
      } @else {
        <a
          routerLink="/login"
          class="flex flex-col items-center gap-0.5 py-1 text-xs font-semibold text-muted"
          ><span class="text-lg">◯</span>Account</a
        >
      }
    </nav>
    <footer class="mt-16 border-t border-line bg-white pb-16 md:pb-0">
      <div
        class="page-wrap flex flex-col gap-3 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"
      >
        <a routerLink="/" class="font-display font-bold text-ink">WhatNow</a>
        <p>Real answers from people who have already been there.</p>
        <p>© {{ year }} WhatNow community</p>
      </div>
    </footer>
  `,
})
export class AppComponent {
  readonly year = new Date().getFullYear();
  readonly auth = inject(AuthService);

  constructor() {
    if (this.auth.token()) this.auth.loadCurrentUser().subscribe();
  }
}
