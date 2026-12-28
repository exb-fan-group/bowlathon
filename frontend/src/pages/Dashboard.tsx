import { PuzzleGrid } from '../components/dashboard/PuzzleGrid.tsx'
import {
  CrewsIcon,
  JoinIcon,
  PlusIcon,
  SettingsIcon,
} from '../components/dashboard/DashboardIcons.tsx'
import type { PuzzleTileData } from '../components/dashboard/PuzzleGrid.tsx'

const quickAccessItems: PuzzleTileData[] = [
  {
    id: 'create-session',
    title: 'Create Session',
    description: 'Set up players, turns, and order.',
    icon: <PlusIcon />,
    position: 'top-left',
    variant: 'primary',
    // TODO(backend): Connect to the create-session flow when its API contract is ready.
  },
  {
    id: 'join-session',
    title: 'Join Session',
    description: 'Enter a code from your session host.',
    icon: <JoinIcon />,
    position: 'top-right',
    // TODO(backend): Connect to the join-session flow when its API contract is ready.
  },
  {
    id: 'crews',
    title: 'Crews',
    description: 'View crew details, history, and leaderboards.',
    icon: <CrewsIcon />,
    position: 'bottom-left',
    // TODO(backend): Load the player's crews when the crew endpoints are available.
  },
  {
    id: 'account',
    title: 'Account',
    description: 'Manage your profile and preferences.',
    icon: <SettingsIcon />,
    position: 'bottom-right',
    // TODO(backend): Connect to the account/profile screen when its route is available.
  },
]

export function Dashboard() {
  return (
    <section
      aria-labelledby="dashboard-title"
      className="mx-auto w-full max-w-5xl xl:flex xl:h-full xl:min-h-0 xl:max-w-[1400px] xl:flex-col"
    >
      <header className="mb-8 sm:mb-10 xl:mb-5 xl:flex-none">
        <p className="text-xs font-bold tracking-[0.2em] text-brand-accent uppercase xl:text-sm">
          Player Hub
        </p>
        <h1 id="dashboard-title" className="mt-2 text-4xl sm:text-5xl xl:text-5xl 2xl:text-6xl">
          Dashboard
        </h1>
        <p className="mt-3 text-base text-text-muted sm:text-lg xl:mt-2 xl:text-xl">
          Start a session or jump back into play.
        </p>
      </header>

      <div className="mb-3 flex items-center justify-between sm:mb-4 xl:mb-3 xl:flex-none">
        <h2 className="text-xs font-bold tracking-[0.18em] text-brand-accent uppercase xl:text-sm">
          Quick Access
        </h2>
        <span className="text-xs font-semibold tracking-[0.16em] text-text-muted xl:text-sm">
          04 SHORTCUTS
        </span>
      </div>

      <div className="xl:min-h-0 xl:flex-1">
        <PuzzleGrid tiles={quickAccessItems} />
      </div>
    </section>
  )
}
