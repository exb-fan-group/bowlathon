import { NavLink } from 'react-router'
import { CrewsIcon, HomeIcon, SessionsIcon, SettingsIcon } from './DashboardIcons.tsx'

const navigationItems = [
  { label: 'Home', to: '/dashboard', Icon: HomeIcon, available: true, end: true },
  { label: 'Sessions', to: '/sessions', Icon: SessionsIcon, available: false },
  { label: 'Crews', to: '/crews', Icon: CrewsIcon, available: false },
  { label: 'Account', to: '/account', Icon: SettingsIcon, available: false },
]

/**
 * Player Hub navigation.
 *
 * Mobile navigation is fixed to the viewport. Desktop navigation is placed
 * in normal flow by DashboardLayout, reserving space below the page content.
 * Home is available; the remaining destinations stay disabled until their
 * screens and route contracts are implemented.
 */
export function DashboardNavigation() {
  return (
    <nav
      aria-label="Player hub navigation"
      className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto w-[calc(100%-2rem)] max-w-2xl xl:static xl:inset-x-auto xl:bottom-auto xl:mb-6 xl:w-[calc(100%-3rem)] xl:max-w-[880px] xl:shrink-0"
    >
      <ul className="grid grid-cols-4 gap-1 rounded-2xl border border-border-default bg-page-secondary/95 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:gap-2 sm:rounded-3xl sm:p-3">
        {navigationItems.map(({ label, to, Icon, available, end }) => (
          <li key={label} className="min-w-0">
            {available ? (
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  [
                    'flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition-[background-color,border-color,color,transform] duration-200 motion-reduce:transition-none sm:min-h-20 sm:gap-2 sm:rounded-2xl xl:min-h-20 xl:gap-2',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                    isActive
                      ? 'border border-brand-accent bg-brand-primary/45 text-text-heading shadow-[0_0_18px_rgba(117,184,255,0.12)]'
                      : 'border border-transparent text-text-body hover:border-border-default/70 hover:bg-surface-hover/70 hover:text-text-heading active:scale-[0.97]',
                  ].join(' ')
                }
              >
                <Icon className="h-6 w-6 shrink-0 sm:h-7 sm:w-7 xl:h-7 xl:w-7" />
                <span className="text-xs font-semibold leading-tight sm:text-sm xl:text-sm">{label}</span>
              </NavLink>
            ) : (
              <button
                type="button"
                disabled
                aria-label={label + ' (coming soon)'}
                title="Coming soon"
                className="flex min-h-[4.5rem] w-full cursor-not-allowed flex-col items-center justify-center gap-1 rounded-xl border border-transparent px-1 py-2 text-center text-text-muted/70 opacity-75 sm:min-h-20 sm:gap-2 sm:rounded-2xl xl:min-h-20"
              >
                <Icon className="h-6 w-6 shrink-0 sm:h-7 sm:w-7 xl:h-7 xl:w-7" />
                <span className="text-xs font-semibold leading-tight sm:text-sm xl:text-sm">{label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
