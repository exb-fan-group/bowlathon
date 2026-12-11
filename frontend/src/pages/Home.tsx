import { Link } from 'react-router'
import { errorMessage, useLogOut, useMe } from '../lib/auth.ts'

const primaryButtonClass =
  'rounded-2xl bg-brand-primary px-6 py-3 text-center text-base font-semibold text-brand-light transition hover:bg-brand-dark'

const secondaryButtonClass =
  'rounded-2xl border-2 border-brand-primary px-6 py-3 text-center text-base font-semibold text-brand-primary transition hover:bg-brand-light/30'

function Status() {
  const me = useMe()
  const logOut = useLogOut()

  // Only when there's nothing to show. A failed refetch keeps showing the last answer.
  if (me.data === undefined) {
    if (me.isError) {
      return (
        <div className="flex flex-col gap-3">
          <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
            Couldn't load your account. {errorMessage(me.error)}
          </p>

          <button type="button" onClick={() => me.refetch()} className={secondaryButtonClass}>
            Try again
          </button>
          {/* Refetching puts a query with no data back to pending, which shows "Loading…". */}
        </div>
      )
    }

    return (
      <p role="status" className="text-sm text-text-muted">
        Loading…
      </p>
    )
  }

  if (me.data === null) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-text-muted">You're not logged in.</p>

        <Link to="/login" className={primaryButtonClass}>
          Log in <span aria-hidden="true">→</span>
        </Link>

        <Link to="/signup" className={secondaryButtonClass}>
          Create account
        </Link>
      </div>
    )
  }

  // Leaving a session comes with joining in #5, since logging out deletes the seat token.
  if (me.data.type === 'guest') {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-text-muted">
          In a session as <strong>{me.data.name}</strong> (guest).
        </p>

        <Link to="/login" className={primaryButtonClass}>
          Log in <span aria-hidden="true">→</span>
        </Link>

        <Link to="/signup" className={secondaryButtonClass}>
          Create account
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-text-muted">
        Logged in as <strong className="text-brand-dark">{me.data.name}</strong>.
      </p>

      {logOut.isError && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          Couldn't log out. {errorMessage(logOut.error)}
        </p>
      )}

      <button
        type="button"
        onClick={() => logOut.mutate()}
        disabled={logOut.isPending}
        className={`${primaryButtonClass} disabled:opacity-60`}
      >
        {logOut.isPending ? 'Logging out…' : 'Log out'}
      </button>
    </div>
  )
}

export function Home() {
  return (
    <>
      {/* Hero section */}
      <header className="mx-auto grid min-h-[calc(100svh-6rem)] max-w-7xl grid-cols-1 content-center gap-7 px-5 py-8 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-x-16 lg:gap-y-8 lg:py-16">
        {/* Hero text */}
        <div className="flex flex-col items-center gap-3 text-center lg:col-start-1 lg:row-start-1 lg:gap-6">
          {/* Flavor text */}
          <p className="text-center text-xs font-bold tracking-[0.2em] text-brand-primary uppercase">
            Your Crew. Your Game.
          </p>

          <h1 className="font-display text-3xl leading-[1.15] font-bold sm:text-5xl lg:text-6xl">
            Your Gang.
            <br />
            Your "Friends".
            <br />
            <span className="text-brand-accent">Devour</span> Them.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-text-muted sm:text-base">
            Track your scores, play team nights, team up with your squad. Devour your enemies. Kill
            everyone and leave no one alive. Bowling is that serious.
          </p>
        </div>

        {/* Hero artwork */}
        <div className="flex items-center justify-center lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <div className="relative w-[92%] max-w-2xl sm:w-full">
            {/* Decorative background accent */}
            <div
              className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-3xl bg-brand-accent/30 sm:translate-x-3 sm:translate-y-3"
              aria-hidden="true"
            />

            {/* Hero image */}
            <img
              src="/images/bowl-lock-hero.webp"
              alt=""
              className="relative h-auto w-full rounded-3xl border-2 border-brand-primary/20 object-cover shadow-xl shadow-brand-dark/15"
            />

            {/* Artwork caption */}
            <p className="mt-2 text-right text-xs font-bold tracking-[0.2em] text-brand-primary uppercase sm:mt-4">
              Rivalry never ends.
            </p>
          </div>
        </div>

        {/* Authentication status and actions */}
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 text-center lg:col-start-1 lg:row-start-2">
          <Status />
        </div>
      </header>

      {/* Feature band */}
      <section
        aria-label="Bowl Lock features"
        className="mx-auto max-w-7xl border-t border-brand-primary/15 px-5 py-10 sm:px-8 lg:py-12"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-4">
          {/* Score tracking */}
          <div className="flex items-center gap-4 sm:justify-center">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-light/50 text-brand-primary"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M4 19V5" />
                <path d="M4 19h17" />
                <path d="M8 16v-5" />
                <path d="M13 16V8" />
                <path d="M18 16V4" />
              </svg>
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-brand-dark">
                Track Every Frame
              </h2>
              <p className="text-sm text-text-muted">
                Record frame-by-frame or enter a final score.
              </p>
            </div>
          </div>

          {/* Group sessions */}
          <div className="flex items-center gap-4 sm:justify-center">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-light/50 text-brand-primary"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-brand-dark">
                Play With Your Crew
              </h2>
              <p className="text-sm text-text-muted">
                Organize bowling sessions, teams, and players.
              </p>
            </div>
          </div>

          {/* Crew history and leaderboards */}
          <div className="flex items-center gap-4 sm:justify-center">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-light/50 text-brand-primary"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M8 21h8" />
                <path d="M12 17v4" />
                <path d="M7 4H4v2a5 5 0 0 0 5 5" />
                <path d="M17 4h3v2a5 5 0 0 1-5 5" />
                <path d="M7 3h10v7a5 5 0 0 1-10 0V3Z" />
              </svg>
            </div>

            <div>
              <h2 className="font-display text-base font-semibold text-brand-dark">
                Build Your Record
              </h2>
              <p className="text-sm text-text-muted">
                Review crew history, averages, and leaderboards.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
