import { useEffect, useState } from 'react'
import { Link } from 'react-router'

function BowlingBallMark() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-12 w-12 transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110 motion-reduce:transition-none"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="21" fill="#4FACE5" />
      <circle cx="17" cy="16" r="3" fill="#353A4C" />
      <circle cx="27" cy="13" r="3" fill="#353A4C" />
      <circle cx="23" cy="24" r="3" fill="#353A4C" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9" />
      <path d="M9 20v-6h6v6" />
    </svg>
  )
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)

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
      className={`sticky top-0 z-50 border-b-4 border-brand-accent bg-gradient-to-b from-brand-dark to-brand-primary text-brand-light transition-shadow duration-200 motion-reduce:transition-none ${
        isScrolled ? 'shadow-lg shadow-brand-dark/20' : ''
      }`}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex min-h-24 max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-light"
          aria-label="Bowl Lock home"
        >
          <BowlingBallMark />
          <span className="font-display text-xl font-bold sm:text-2xl">Bowl Lock</span>
        </Link>

        {/* Navigation */}
        <ul className="flex items-center">
          <li>
            <Link
              to="/"
              aria-label="Home"
              aria-current="page"
              className="group relative flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-light motion-reduce:transition-none"
            >
              <HomeIcon />
              <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 scale-x-0 rounded-full bg-brand-light transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}
