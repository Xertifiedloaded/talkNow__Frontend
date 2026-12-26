'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Loader2, Search, ShieldCheck, UserX } from 'lucide-react'
import { updateUserRoleAction, updateUserStatusAction } from '@/app/actions/admin'
import { Avatar } from '@/components/avatar'
import { Button } from '@/components/ui/button'
import { FormAlert, fieldInputClass } from '@/components/ui/field'
import { formatDate } from '@/lib/format'
import type { DirectoryUser } from '@/lib/types'
import { cn } from '@/lib/utils'

type DirectoryPanelProps = {
  users: DirectoryUser[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
  filters: { search: string; role: string; status: string }
  currentUserId: string
}

const selectClass =
  'h-11 w-full rounded-2xl border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20'

export function DirectoryPanel({ users, pagination, filters, currentUserId }: DirectoryPanelProps) {
  const router = useRouter()
  const [search, setSearch] = useState(filters.search)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [isNavigating, startNavigation] = useTransition()
  const [, startMutation] = useTransition()

  function navigate(next: { search?: string; role?: string; status?: string; page?: number }) {
    const value = {
      search: next.search ?? search,
      role: next.role ?? filters.role,
      status: next.status ?? filters.status,
      page: next.page ?? 1,
    }
    const params = new URLSearchParams()
    if (value.search.trim()) params.set('search', value.search.trim())
    if (value.role) params.set('role', value.role)
    if (value.status) params.set('status', value.status)
    if (value.page > 1) params.set('page', String(value.page))
    const query = params.toString()
    startNavigation(() => {
      router.push(query ? `/admin?${query}` : '/admin', { scroll: false })
    })
  }

  function submitFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate({ page: 1 })
  }

  function clearFilters() {
    setSearch('')
    startNavigation(() => router.push('/admin', { scroll: false }))
  }

  async function runAction(key: string, confirmText: string, task: () => Promise<{ error?: string; notice?: string }>) {
    if (busyKey) return
    if (!window.confirm(confirmText)) return
    setBusyKey(key)
    setFeedback(null)
    startMutation(async () => {
      try {
        const result = await task()
        if (result.error) {
          setFeedback({ tone: 'error', text: result.error })
          return
        }
        setFeedback({ tone: 'ok', text: result.notice ?? 'Account updated.' })
        router.refresh()
      } catch {
        setFeedback({ tone: 'error', text: 'Something went wrong. Please try again.' })
      } finally {
        setBusyKey(null)
      }
    })
  }

  const from = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1
  const to = Math.min(pagination.page * pagination.limit, pagination.total)
  const hasFilters = Boolean(filters.search || filters.role || filters.status)

  return (
    <section aria-labelledby="accounts-heading" className="overflow-hidden rounded-[24px] border border-line bg-surface">
      <div className="border-b border-line p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="accounts-heading" className="font-display text-xl font-extrabold tracking-tight text-ink">
              Accounts
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Search the directory and manage roles or access. Changes take effect immediately.
            </p>
          </div>
          <span className="rounded-full bg-background px-3 py-1 text-xs font-semibold text-muted">
            {pagination.total} {pagination.total === 1 ? 'account' : 'accounts'}
          </span>
        </div>

        <form onSubmit={submitFilters} className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_150px_150px_auto]">
          <div className="relative">
            <label htmlFor="directory-search" className="sr-only">
              Search accounts
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="directory-search"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search by name or email"
              className={cn(fieldInputClass, 'h-11 rounded-2xl pl-10 text-sm [&::-webkit-search-cancel-button]:hidden')}
            />
          </div>

          <div>
            <label htmlFor="directory-role" className="sr-only">
              Filter by role
            </label>
            <select
              id="directory-role"
              value={filters.role}
              onChange={event => navigate({ role: event.target.value, page: 1 })}
              className={selectClass}
            >
              <option value="">All roles</option>
              <option value="member">Members</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div>
            <label htmlFor="directory-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="directory-status"
              value={filters.status}
              onChange={event => navigate({ status: event.target.value, page: 1 })}
              className={selectClass}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="secondary" size="md" className="h-11 flex-1 sm:flex-none" disabled={isNavigating}>
              {isNavigating ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Search aria-hidden="true" />}
              Search
            </Button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="h-11 shrink-0 rounded-full px-3 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {feedback && (
          <FormAlert tone={feedback.tone === 'ok' ? 'notice' : 'error'} className="mt-4">
            {feedback.text}
          </FormAlert>
        )}
      </div>

      {users.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-ink-soft">
          No accounts match those filters.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {users.map(user => {
            const isSelf = user.id === currentUserId
            const isAdmin = user.role === 'admin'
            const isSuspended = user.status === 'suspended'
            const rolePending = busyKey === `role:${user.id}`
            const statusPending = busyKey === `block:${user.id}`

            return (
              <li key={user.id} className="flex flex-col gap-3 px-5 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={user.name} />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                      <span className="truncate">{user.name}</span>
                      {isSelf && <span className="text-xs font-normal text-muted">(you)</span>}
                    </p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5',
                          isAdmin ? 'bg-gold-soft text-ink' : 'bg-background text-ink-soft',
                        )}
                      >
                        {isAdmin ? 'Admin' : 'Member'}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5',
                          isSuspended ? 'bg-danger/10 text-danger' : 'bg-brand-soft text-brand',
                        )}
                      >
                        {isSuspended ? 'Suspended' : 'Active'}
                      </span>
                      <span className="font-medium text-muted">Joined {formatDate(user.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {isSelf ? (
                  <span className="text-xs text-muted md:text-right">This is your account</span>
                ) : (
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={Boolean(busyKey)}
                      aria-busy={rolePending}
                      onClick={() =>
                        runAction(
                          `role:${user.id}`,
                          isAdmin
                            ? `Remove administrator access from ${user.name}?`
                            : `Give ${user.name} administrator access?`,
                          () =>
                            updateUserRoleAction({
                              userId: user.id,
                              role: isAdmin ? 'member' : 'admin',
                            }),
                        )
                      }
                    >
                      {rolePending ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <ShieldCheck aria-hidden="true" />
                      )}
                      {isAdmin ? 'Make member' : 'Make admin'}
                    </Button>
                    <Button
                      type="button"
                      variant={isSuspended ? 'secondary' : 'subtleDanger'}
                      size="sm"
                      disabled={Boolean(busyKey)}
                      aria-busy={statusPending}
                      onClick={() =>
                        runAction(
                          `block:${user.id}`,
                          isSuspended
                            ? `Allow ${user.name} to sign in again?`
                            : `Suspend ${user.name}? They will be signed out and unable to log in.`,
                          () =>
                            updateUserStatusAction({
                              userId: user.id,
                              status: isSuspended ? 'active' : 'suspended',
                            }),
                        )
                      }
                    >
                      {statusPending ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <UserX aria-hidden="true" />
                      )}
                      {isSuspended ? 'Reactivate' : 'Suspend'}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 text-sm text-muted sm:px-6">
        <p>
          Showing <span className="font-semibold text-ink">{from}</span>–<span className="font-semibold text-ink">{to}</span>{' '}
          of <span className="font-semibold text-ink">{pagination.total}</span>
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pagination.page <= 1 || isNavigating}
            onClick={() => navigate({ page: pagination.page - 1 })}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <span className="px-1 text-xs font-semibold text-ink-soft">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pagination.page >= pagination.totalPages || isNavigating}
            onClick={() => navigate({ page: pagination.page + 1 })}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  )
}
