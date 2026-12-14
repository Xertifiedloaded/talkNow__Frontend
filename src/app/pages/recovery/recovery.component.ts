import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <main
      class="page-wrap flex min-h-[calc(100vh-9rem)] max-w-xl items-center justify-center py-10"
    >
      <section class="card w-full p-6 sm:p-9">
        <a routerLink="/login" class="text-sm font-semibold text-brand">← Back to log in</a>
        <h1 class="mt-6 text-3xl font-bold">
          {{ isReset ? 'Choose a new password' : 'Reset your password' }}
        </h1>
        <p class="mt-2 text-sm leading-6 text-muted">
          {{
            isReset
              ? 'You’ll be able to log in with it next time.'
              : 'Enter your email and we’ll send you reset instructions.'
          }}
        </p>
        @if (message) {
          <div
            class="mt-5 rounded-control border border-brand/20 bg-brand-soft p-4 text-sm text-brand-dark"
          >
            {{ message }}
          </div>
        }
        @if (error) {
          <p class="mt-4 text-sm text-danger">{{ error }}</p>
        }
        <form class="mt-6 space-y-4" (ngSubmit)="submit()">
          @if (!isReset) {
            <div>
              <label class="field-label" for="email">Email</label
              ><input
                class="field"
                id="email"
                name="email"
                type="email"
                [(ngModel)]="email"
                required
                placeholder="you@example.com"
              />
            </div>
          } @else {
            <div>
              <label class="field-label" for="password">New password</label
              ><input
                class="field"
                id="password"
                name="password"
                type="password"
                [(ngModel)]="password"
                minlength="8"
                required
              />
              <p class="mt-1 text-xs text-muted">At least 8 characters.</p>
            </div>
          }
          <button class="btn-primary w-full" type="submit" [disabled]="busy || (isReset && !token)">
            {{ busy ? 'Please wait…' : isReset ? 'Update password' : 'Send reset link' }}
          </button>
        </form>
        @if (isReset && !token) {
          <p class="mt-4 text-sm text-danger">The reset token is missing from this link.</p>
        }
      </section>
    </main>
  `,
})
export class RecoveryComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  readonly isReset = this.route.snapshot.data['mode'] === 'reset';
  readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';
  email = '';
  password = '';
  busy = false;
  message = '';
  error = '';

  submit(): void {
    this.busy = true;
    this.error = '';
    this.message = '';
    const request = this.isReset
      ? this.auth.resetPassword(this.token, this.password)
      : this.auth.forgotPassword(this.email.trim());
    request.subscribe({
      next: response => {
        this.message = response.message;
        this.busy = false;
      },
      error: error => {
        this.error = error?.error?.message ?? 'The request could not be completed.';
        this.busy = false;
      },
    });
  }
}
