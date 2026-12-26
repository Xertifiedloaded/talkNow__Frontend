import { MobileTabBar } from '@/components/mobile-tab-bar'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getCurrentUser } from '@/lib/auth'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader user={user} />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <SiteFooter />
      <MobileTabBar accountHref={user ? '/account' : '/login'} />
    </div>
  )
}
