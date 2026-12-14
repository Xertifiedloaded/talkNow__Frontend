
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../core/services/admin.service';
import {
  AdminUser,
  UserDirectoryResponse,
} from '../../core/models';



@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page-wrap min-w-0 py-8 sm:py-10">
      <div class="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="eyebrow">Workspace</p>
          <h1 class="mt-1 text-3xl font-bold">Admin console</h1>
          <p class="mt-2 text-sm text-muted">
            Manage community moderation and keep conversations useful and civil.
          </p>
        </div>

        <span class="chip">Administrator view</span>
      </div>

      <section class="grid gap-4 sm:grid-cols-2">
        <div class="card min-w-0 p-5">
          <p class="text-sm text-muted">Signed in as</p>
          <p class="mt-2 break-words text-xl font-bold">
            {{ auth.user()?.name }}
          </p>
          <p class="mt-1 break-all text-xs text-muted">
            {{ auth.user()?.email }}
          </p>
        </div>

        <div class="card min-w-0 p-5">
          <p class="text-sm text-muted">Account role</p>
          <p class="mt-2 font-display text-3xl font-bold">Administrator</p>
          <p class="mt-1 text-xs text-muted">
            Verified by the API before this page is accessible.
          </p>
        </div>
      </section>

      <section class="card mt-6 min-w-0 p-5 sm:p-7">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold">Community moderation</h2>
            <p class="mt-1 max-w-2xl text-sm leading-6 text-muted">
              Run the backend moderation process against published community content.
              The result shown below comes directly from the API.
            </p>
          </div>

          <button
            type="button"
            class="btn-primary"
            (click)="runScan()"
            [disabled]="scanning()"
          >
            {{ scanning() ? 'Scanning...' : 'Run moderation scan' }}
          </button>
        </div>

        @if (moderationError()) {
          <p class="mt-4 text-sm text-danger">{{ moderationError() }}</p>
        }

        @if (moderationResult()) {
          <div class="mt-5 rounded-control border border-line bg-canvas p-4">
            <p class="mb-2 text-sm font-semibold">Moderation response</p>
            <pre class="overflow-x-auto whitespace-pre-wrap break-words text-xs leading-6 text-ink-soft">{{ moderationResult() | json }}</pre>
          </div>
        }

        @if (!moderationResult() && !moderationError()) {
          <p class="mt-4 text-xs text-muted">
            No moderation run has been requested in this session.
          </p>
        }
      </section>

      <section class="card mt-6 min-w-0 p-5 sm:p-7">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="eyebrow">People</p>
            <h2 class="mt-1 text-xl font-bold">Account management</h2>
            <p class="mt-1 text-sm text-muted">
              View registered accounts and manage administrator permissions.
            </p>
          </div>

          <button
            type="button"
            class="btn-secondary"
            (click)="loadUsers()"
            [disabled]="loadingUsers()"
          >
            {{ loadingUsers() ? 'Refreshing...' : 'Refresh users' }}
          </button>
        </div>

        @if (summary(); as stats) {
          <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="rounded-card border border-line p-4">
              <p class="text-xs text-muted">Total users</p>
              <p class="mt-2 text-2xl font-bold">{{ stats.totalUsers }}</p>
            </div>

            <div class="rounded-card border border-line p-4">
              <p class="text-xs text-muted">Members</p>
              <p class="mt-2 text-2xl font-bold">{{ stats.members }}</p>
            </div>

            <div class="rounded-card border border-line p-4">
              <p class="text-xs text-muted">Administrators</p>
              <p class="mt-2 text-2xl font-bold">{{ stats.admins }}</p>
            </div>

            <div class="rounded-card border border-line p-4">
              <p class="text-xs text-muted">Suspended</p>
              <p class="mt-2 text-2xl font-bold">{{ stats.suspended }}</p>
            </div>
          </div>
        }

        <div class="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
          <input
            class="field"
            type="search"
            placeholder="Search by name or email..."
            [(ngModel)]="search"
            (keyup.enter)="applyFilters()"
          />

          <select
            class="field"
            [(ngModel)]="selectedRole"
            (ngModelChange)="applyFilters()"
          >
            <option value="">All roles</option>
            <option value="member">Members</option>
            <option value="admin">Administrators</option>
          </select>

          <select
            class="field"
            [(ngModel)]="selectedStatus"
            (ngModelChange)="applyFilters()"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        @if (directoryError()) {
          <div class="mt-5 rounded-control border border-danger/20 bg-white p-4">
            <p class="text-sm font-semibold text-danger">
              {{ directoryError() }}
            </p>
            <button
              type="button"
              class="mt-3 text-sm font-semibold text-brand hover:underline"
              (click)="loadUsers()"
            >
              Try again
            </button>
          </div>
        }

        @if (successMessage()) {
          <p class="mt-4 rounded-control border border-brand/20 bg-brand-pale p-3 text-sm text-brand-dark">
            {{ successMessage() }}
          </p>
        }

        @if (loadingUsers()) {
          <div class="py-14 text-center">
            <div class="mx-auto size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand"></div>
            <p class="mt-3 text-sm text-muted">Loading registered users...</p>
          </div>
        } @else if (!directoryError()) {
          <div class="mt-6">
            <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-semibold">Registered accounts</h3>
              <span class="text-xs text-muted">
                {{ pagination()?.total ?? 0 }} accounts found
              </span>
            </div>

            @if (users().length > 0) {
              <div class="overflow-x-auto rounded-card border border-line">
                <table class="w-full min-w-[680px] text-left">
                  <thead class="bg-canvas text-xs text-muted">
                    <tr>
                      <th class="px-4 py-3 font-semibold">User</th>
                      <th class="px-4 py-3 font-semibold">Role</th>
                      <th class="px-4 py-3 font-semibold">Status</th>
                      <th class="px-4 py-3 font-semibold">Joined</th>
                      <th class="px-4 py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody class="divide-y divide-line">
                    @for (account of users(); track account._id) {
                      <tr>
                        <td class="px-4 py-4">
                          <div class="flex items-center gap-3">
                            @if (account.avatarUrl) {
                              <img
                                [src]="account.avatarUrl"
                                [alt]="account.name"
                                class="size-10 rounded-full object-cover"
                              />
                            } @else {
                              <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                                {{ initials(account.name) }}
                              </div>
                            }

                            <div class="min-w-0">
                              <p class="truncate text-sm font-semibold">
                                {{ account.name }}
                              </p>
                              <p class="truncate text-xs text-muted">
                                {{ account.email }}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td class="px-4 py-4">
                          <span
                            class="chip"
                            [class.bg-brand-soft]="account.role === 'admin'"
                            [class.bg-canvas]="account.role !== 'admin'"
                          >
                            {{ account.role === 'admin' ? 'Admin' : 'Member' }}
                          </span>
                        </td>

                        <td class="px-4 py-4">
                          <span
                            class="inline-flex items-center gap-1.5 text-xs font-semibold"
                            [class.text-brand]="account.status === 'active'"
                            [class.text-danger]="account.status === 'suspended'"
                          >
                            <span
                              class="size-2 rounded-full"
                              [class.bg-brand]="account.status === 'active'"
                              [class.bg-danger]="account.status === 'suspended'"
                            ></span>
                            {{ account.status }}
                          </span>
                        </td>

                        <td class="px-4 py-4 text-xs text-muted">
                          {{ account.createdAt ? (account.createdAt | date:'mediumDate') : '—' }}
                        </td>

                        <td class="px-4 py-4 text-right">
                          @if (account._id === currentUserId()) {
                            <span class="text-xs text-muted">You</span>
                          } @else {
                            <button
                              type="button"
                              class="text-xs font-semibold text-brand hover:underline disabled:opacity-50"
                              (click)="changeRole(account)"
                              [disabled]="updatingUserId() !== null"
                            >
                              {{ updatingUserId() === account._id ? 'Updating...' : account.role === 'admin' ? 'Remove admin' : 'Make admin' }}
                            </button>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs text-muted">
                  Page {{ pagination()?.page ?? 1 }} of {{ pagination()?.totalPages ?? 1 }}
                </p>

                <div class="flex gap-2">
                  <button
                    type="button"
                    class="btn-secondary"
                    (click)="changePage(-1)"
                    [disabled]="!pagination()?.hasPreviousPage || loadingUsers()"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    class="btn-secondary"
                    (click)="changePage(1)"
                    [disabled]="!pagination()?.hasNextPage || loadingUsers()"
                  >
                    Next
                  </button>
                </div>
              </div>
            } @else {
              <div class="rounded-card border border-dashed border-line px-5 py-12 text-center">
                <h3 class="font-semibold">No accounts found</h3>
                <p class="mt-2 text-sm text-muted">
                  Try changing your search or filters.
                </p>
              </div>
            }
          </div>
        }
      </section>
    </main>
  `,
})
export class AdminComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly adminApi = inject(AdminService);

  readonly scanning = signal(false);
  readonly moderationResult = signal<unknown | null>(null);
  readonly moderationError = signal('');

  readonly loadingUsers = signal(false);
  readonly users = signal<AdminUser[]>([]);
  readonly summary = signal<UserDirectoryResponse['summary'] | null>(null);
  readonly pagination = signal<UserDirectoryResponse['pagination'] | null>(null);
  readonly directoryError = signal('');
  readonly successMessage = signal('');
  readonly updatingUserId = signal<string | null>(null);

  search = '';
  selectedRole = '';
  selectedStatus = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  currentUserId(): string {
    const currentUser = this.auth.user() as { _id?: string; id?: string } | null;
    return currentUser?._id ?? currentUser?.id ?? '';
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  runScan(): void {
    this.scanning.set(true);
    this.moderationError.set('');
    this.moderationResult.set(null);

    this.adminApi.runModeration().subscribe({
      next: response => this.moderationResult.set(response.moderation),
      error: error => {
        this.moderationError.set(
          error?.error?.message ?? 'The moderation scan could not be completed.',
        );
        this.scanning.set(false);
      },
      complete: () => this.scanning.set(false),
    });
  }

  loadUsers(): void {
    this.loadingUsers.set(true);
    this.directoryError.set('');
    this.successMessage.set('');

    this.adminApi.getUsers({
      page: this.pagination()?.page ?? 1,
      limit: 20,
      search: this.search.trim(),
      role: this.selectedRole,
      status: this.selectedStatus,
    }).subscribe({
      next: (response: UserDirectoryResponse) => {
        this.users.set(response.users);
        this.summary.set(response.summary);
        this.pagination.set(response.pagination);
      },
      error: error => {
        this.directoryError.set(
          error?.error?.message ?? 'Unable to load registered users.',
        );
        this.loadingUsers.set(false);
      },
      complete: () => this.loadingUsers.set(false),
    });
  }

  applyFilters(): void {
    this.pagination.set(null);
    this.loadUsers();
  }

  changePage(direction: number): void {
    const current = this.pagination();

    if (!current) return;

    const nextPage = current.page + direction;

    if (nextPage < 1 || nextPage > current.totalPages) return;

    this.pagination.set({
      ...current,
      page: nextPage,
    });

    this.loadUsers();
  }

  changeRole(account: AdminUser): void {
    const newRole = account.role === 'admin' ? 'member' : 'admin';

    const confirmed = window.confirm(
      `Are you sure you want to ${newRole === 'admin' ? 'promote' : 'remove administrator access for'} ${account.name}?`,
    );

    if (!confirmed) return;

    this.updatingUserId.set(account._id);
    this.directoryError.set('');
    this.successMessage.set('');

    this.adminApi.updateUserRole(account._id, newRole).subscribe({
      next: response => {
        this.successMessage.set(
          response?.message ?? 'User role updated successfully.',
        );

        this.loadUsers();
      },
      error: error => {
        this.directoryError.set(
          error?.error?.message ?? 'Unable to update this user role.',
        );
        this.updatingUserId.set(null);
      },
      complete: () => this.updatingUserId.set(null),
    });
  }
}
