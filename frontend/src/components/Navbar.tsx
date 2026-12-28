import { Link, useLocation } from 'react-router'
import { Brand } from './Brand.tsx'

const linkClass =
  'flex min-h-11 items-center rounded-control px-2 text-xs font-medium text-brand-accent transition-colors hover:text-text-heading sm:px-3.5 sm:text-sm'

export function Navbar() {
  const { pathname } = useLocation()
  // Each page links to the other form, so the button never points at the page you're on.
  const action =
    pathname === '/login'
      ? { to: '/signup', label: 'Create account' }
      : { to: '/login', label: 'Log in' }

  return (
    <nav
      aria-label="Main navigation"
      className="sticky top-0 z-50 mx-auto w-full max-w-[78rem] px-3 pt-3 sm:px-4 lg:pt-6"
    >
      <div className="flex items-center justify-between gap-2 rounded-[0.875rem] border border-border-subtle bg-panel py-1 pr-1 pl-2.5 shadow-lg shadow-black/20 sm:pl-4">
        <Brand />

        <ul className="flex items-center gap-0.5 sm:gap-2.5">
          <li>
            {pathname === '/' ? (
              <a href="#features" className={linkClass}>
                Features
              </a>
            ) : (
              <Link to="/" className={linkClass}>
                Landing
              </Link>
            )}
          </li>
          <li>
            <Link
              to={action.to}
              className="flex min-h-11 items-center rounded-control border border-border-default bg-surface px-2.5 text-xs font-semibold whitespace-nowrap text-text-heading transition-colors hover:border-border-focus hover:bg-surface-hover sm:px-4 sm:text-sm"
            >
              {action.label}
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}
