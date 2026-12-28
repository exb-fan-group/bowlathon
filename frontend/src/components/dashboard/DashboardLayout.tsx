import { Outlet } from 'react-router'
import { DashboardNavigation } from './DashboardNavigation.tsx'

/**
 * Shell for authenticated/player-hub screens.
 *
 * Keep this separate from the public AppLayout so dashboard navigation and
 * spacing can evolve without changing the landing page or auth pages.
 *
 * TODO(auth): Add the agreed caller/authentication guard when the team
 * confirms how guest players should enter the Player Hub.
 */
export function DashboardLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-page bg-[url('/images/puzzle-background.svg')] bg-repeat bg-[length:1080px_auto] text-text-body">
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 pb-[calc(8.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-8 sm:pb-36">
        <Outlet />
      </main>
      <DashboardNavigation />
    </div>
  )
}
