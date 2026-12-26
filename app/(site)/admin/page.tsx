import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { ShieldAlert } from 'lucide-react'
import { DirectoryPanel } from '@/components/admin/directory-panel'
import { ModerationRunner } from '@/components/admin/moderation-runner'
import { buttonVariants } from '@/components/ui/button'
import { listDirectory } from '@/lib/admin'
import { getCurrentUser } from '@/lib/auth'
import { timeAgo } from '@/lib/format'
import { listModerationRuns, pendingModerationCount } from '@/lib/moderation'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Admin console',
  description: 'Moderate answers and manage community accounts.',
  robots: { index: false, follow: false },
}

type AdminPageProps = {
  searchParams: Promise<{ search?: string; role?: string; status?: string; page?: string }>
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams
  const user = await getCurrentUser()
  if (!user) redirect('/login?next=/admin')

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-20 sm:px-8">
        <div className="rounded-[24px] border border-line bg-surface p-8 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-gold-soft text-ink">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">
            You need administrator access
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
            The admin console is only for community hosts. If you believe you should have access, ask an existing
            administrator to promote your account.
          </p>
          <Link href="/community" className={cn(buttonVariants({ size: 'md' }), 'mt-6')}>
            Back to the community
          </Link>
        </div>
      </div>
    )
  }

  const directory = await listDirectory({
    search: params.search,
    role: params.role,
    status: params.status,
    page: Number(params.page),
  })
  const runs = await listModerationRuns(4)
  const waiting = await pendingModerationCount()

  const statCards = [
    { label: 'All accounts', value: directory.summary.total },
    { label: 'Members', value: directory.summary.members },
    { label: 'Admins', value: directory.summary.admins },
    { label: 'Suspended', value: directory.summary.suspended },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
          <span className="h-px w-6 bg-brand" aria-hidden="true" />
          Admin console
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[2.75rem]">
          Keep the community healthy
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">
          Run a moderation scan on new answers, review what changed, and manage who can take part.
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(card => (
          <div key={card.label} className="rounded-[20px] border border-line bg-surface p-5">
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{card.label}</dt>
            <dd className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">{card.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section aria-labelledby="moderation-heading" className="rounded-[24px] border border-line bg-surface p-5 sm:p-6">
          <h2 id="moderation-heading" className="sr-only">
            Moderation
          </h2>
          <ModerationRunner pendingCount={waiting} />
        </section>

        <section aria-labelledby="runs-heading" className="rounded-[24px] border border-line bg-surface p-5 sm:p-6">
          <h2 id="runs-heading" className="font-display text-xl font-extrabold tracking-tight text-ink">
            Recent scans
          </h2>
          {runs.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              No scans have been run yet. When you run one, the outcome is recorded here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {runs.map(run => (
                <li key={run.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Reviewed {run.scanned} · changed {run.changed}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      <time dateTime={run.createdAt}>{timeAgo(run.createdAt)}</time> by {run.adminName} ·{' '}
                      {run.engine === 'ai' ? 'AI Gateway' : 'built-in rules'}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold',
                      run.changed > 0 ? 'bg-gold-soft text-ink' : 'bg-brand-soft text-brand',
                    )}
                  >
                    {run.scanned === 0 ? 'Nothing new' : run.changed > 0 ? `${run.changed} action${run.changed === 1 ? '' : 's'}` : 'All kept'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6">
        <DirectoryPanel
          users={directory.users}
          pagination={directory.pagination}
          filters={{
            search: (params.search ?? '').trim().slice(0, 80),
            role: params.role === 'admin' || params.role === 'member' ? params.role : '',
            status: params.status === 'active' || params.status === 'suspended' ? params.status : '',
          }}
          currentUserId={user.id}
        />
      </div>
    </div>
  )
}
