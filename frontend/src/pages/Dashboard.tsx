import { QuickAccessCard } from '../components/dashboard/QuickAccessCard.tsx'
import {
  CrewsIcon,
  JoinIcon,
  PlusIcon,
  SettingsIcon,
} from '../components/dashboard/DashboardIcons.tsx'

const quickAccessItems = [
  {
    title: 'Create Session',
    description: 'Host a new game.',
    icon: <PlusIcon />,
    variant: 'primary' as const,
    puzzleOrientation: 'right' as const,
  },
  {
    title: 'Join Session',
    description: 'Enter a join code.',
    icon: <JoinIcon />,
    variant: 'secondary' as const,
    puzzleOrientation: 'left' as const,
  },
  {
    title: 'Crews',
    description: 'Find your crew.',
    icon: <CrewsIcon />,
    variant: 'secondary' as const,
    puzzleOrientation: 'right' as const,
  },
  {
    title: 'Account',
    description: 'Manage settings.',
    icon: <SettingsIcon />,
    variant: 'secondary' as const,
    puzzleOrientation: 'left' as const,
  },
]

export function Dashboard() {
  return (
    <section aria-labelledby="dashboard-title" className="mx-auto w-full max-w-5xl">
      <header className="mb-10">
        <p className="text-xs font-bold tracking-[0.2em] text-brand-accent uppercase">
          Player Hub
        </p>
        <h1 id="dashboard-title" className="mt-2 text-4xl sm:text-5xl">
          Dashboard
        </h1>
        <p className="mt-3 text-base text-text-muted sm:text-lg">
          Start a session or jump back into play.
        </p>
      </header>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-bold tracking-[0.18em] text-brand-accent uppercase">
          Quick Access
        </h2>
        <span className="text-xs font-semibold tracking-[0.16em] text-text-muted">04</span>
      </div>

      {/* UI-first shortcuts. Wire these to real flows when their routes/API contracts exist. */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6 sm:gap-y-8">
        {quickAccessItems.map((item) => (
          <QuickAccessCard
            key={item.title}
            title={item.title}
            description={item.description}
            icon={<span className="h-6 w-6">{item.icon}</span>}
            variant={item.variant}
            puzzleOrientation={item.puzzleOrientation}
            aria-label={`${item.title}: ${item.description}`}
          />
        ))}
      </div>
    </section>
  )
}
