import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

function BowlingBallMark() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-10 w-10 transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110 motion-reduce:transition-none sm:h-12 sm:w-12"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="21" fill="#4FACE5" />
      <circle cx="17" cy="16" r="3" fill="#353A4C" />
      <circle cx="27" cy="13" r="3" fill="#353A4C" />
      <circle cx="23" cy="24" r="3" fill="#353A4C" />
    </svg>
  )
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-[background-color,backdrop-filter,box-shadow] duration-300 motion-reduce:transition-none ${
        isScrolled
          ? 'border-border-default/70 bg-page/80 shadow-lg shadow-black/20 backdrop-blur-xl'
          : 'border-transparent bg-transparent'
      }`}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-5 py-3 sm:min-h-20 sm:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-2 rounded-lg text-text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus sm:gap-3"
          aria-label="Bowl Lock home"
        >
          <BowlingBallMark />
          <span className="font-display text-lg font-bold sm:text-2xl">Bowl Lock</span>
        </Link>

        {/* Navigation */}
        <ul className="flex items-center gap-4 sm:gap-8">
          <li>
            {isHome ? (
              <a
                href="#features"
                className="flex min-h-11 items-center rounded-lg text-sm font-semibold text-text-body transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus sm:text-base"
              >
                Features
              </a>
            ) : (
              <Link
                to="/#features"
                className="flex min-h-11 items-center rounded-lg text-sm font-semibold text-text-body transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus sm:text-base"
              >
                Features
              </Link>
            )}
          </li>

          <li>
            <Link
              to="/login"
              aria-current={location.pathname === '/login' ? 'page' : undefined}
              className="flex min-h-11 items-center rounded-lg border border-brand-primary/70 bg-brand-primary/15 px-4 text-sm font-semibold text-text-heading transition-colors hover:border-brand-accent hover:bg-brand-primary/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus sm:px-5 sm:text-base"
            >
              Log in
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}
