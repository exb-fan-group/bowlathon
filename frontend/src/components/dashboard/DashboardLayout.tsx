import { Outlet } from 'react-router'
import { DashboardNavigation } from './DashboardNavigation.tsx'

/**
 * Shell for authenticated/player-hub screens.
 *
 * Desktop navigation stays in normal document flow so it reserves its own
 * space and cannot cover dashboard content on short landscape viewports.
 * Mobile keeps the fixed bottom navigation used by the original design.
 *
 * TODO(auth): Add the agreed caller/authentication guard when the team
 * confirms how guest players should enter the Player Hub.
 */
export function DashboardLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-page bg-[url('/images/puzzle-background.svg')] bg-repeat bg-[length:1080px_auto] text-text-body xl:bg-[length:1280px_auto]">
      <header className="mx-auto hidden w-full max-w-[1728px] shrink-0 px-8 pt-8 xl:block 2xl:px-0">
        <div className="flex h-20 items-center gap-3 rounded-2xl border border-border-default bg-page-secondary/90 px-6 shadow-[0_8px_30px_rgba(0,0,0,0.2)] backdrop-blur-md">
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-lg bg-gradient-to-br from-sky-300 to-blue-500 shadow-[0_0_16px_rgba(96,165,250,0.25)]"
          />
          <span className="font-display text-xl font-bold tracking-tight text-text-heading">
            Bowl Lock
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 pb-[calc(8.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-8 sm:pb-36 xl:flex xl:min-h-0 xl:max-w-[1600px] xl:flex-col xl:px-12 xl:py-6 2xl:px-16">
        <Outlet />
      </main>

      <DashboardNavigation />
    </div>
  )
}
