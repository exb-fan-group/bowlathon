import { Link } from 'react-router'
import { Navbar } from '../components/Navbar'
import { errorMessage, useLogOut, useMe } from '../lib/auth.ts'

// Dear Krepre Maniego, Scuffed pa yung front end natin. Puro mga placeholder pa lang
// nilalagay ko. Pa check muna kung gumagana pa rin yung auth sa ginawa ko HAHAHAHAHAHA
// need feedback din sa UI/UX di pa ako sure kung okay na yung mga design.
// P.S blue lock themed sinuggest saakin ni Rafael kasi bowling is that serious pero iniisip ko pa yung
// design para doon lol.
// ikaw bahala kung imemerge mo na to sa main branch kaso in progress pa kasi yung mga design Im still shooting blanks.

/*
 * TODO: Homepage improvements
 *
 * DESIGN
 * - [ ] Create and finalize the Bowlathon color palette.
 * - [ ] Establish reusable design tokens (colors, typography, spacing, etc.).
 * - [ ] Finalize the landing page design based on the Figma reference.
 * - [ ] Replace placeholder artwork and icons with actual assets.
 *
 * NAVIGATION
 * - [ ] Finalize Navbar styling and responsive behavior.
 * - [ ] Add navigation to the other landing page sections.
 * - [ ] Implement the About page and its navigation link.
 *
 * FUNCTIONALITY
 * - [ ] Implement the "Join with a code" feature? (Na mention to sa architecture no?)
 * - [ ] Design and implement the authenticated user homepage.
 * - [ ] Add the necessary pages and flows after login and signup.
 *
 * QUALITY
 * - [ ] Test responsive layouts (360px, 390px, and desktop).
 * - [ ] Check keyboard navigation and accessibility.
 * - [ ] Verify authentication states and existing tests.
 */

const primaryButtonClass =
  'rounded-2xl bg-brand-primary px-6 py-4 text-center text-base font-semibold text-brand-light transition hover:bg-brand-dark'

const secondaryButtonClass =
  'rounded-2xl border-2 border-brand-primary px-6 py-4 text-center text-base font-semibold text-brand-primary transition hover:bg-brand-light/30'

function Status() {
  const me = useMe()
  const logOut = useLogOut()

  if (me.data === undefined) {
    if (me.isError) {
      return (
        <div className="flex flex-col gap-3">
          <p role="alert" className="text-red-700">
            Couldn't load your account. {errorMessage(me.error)}
          </p>

          <button type="button" onClick={() => me.refetch()} className={secondaryButtonClass}>
            Try again
          </button>
        </div>
      )
    }

    return (
      <p role="status" className="text-sm text-slate-600">
        Loading account...
      </p>
    )
  }

  if (me.data === null) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-600">You're not logged in.</p>

        <Link to="/login" className={primaryButtonClass}>
          Log in →
        </Link>

        <Link to="/signup" className={secondaryButtonClass}>
          Create account
        </Link>
      </div>
    )
  }

  if (me.data.type === 'guest') {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-600">
          In a session as <strong>{me.data.name}</strong> (guest).
        </p>

        <Link to="/login" className={primaryButtonClass}>
          Log in →
        </Link>

        <Link to="/signup" className={secondaryButtonClass}>
          Create account
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-600">
        Logged in as <strong className="text-slate-900">{me.data.name}</strong>.
      </p>

      {logOut.isError && (
        <p role="alert" className="text-red-700">
          Couldn't log out. {errorMessage(logOut.error)}
        </p>
      )}

      <button
        type="button"
        onClick={() => logOut.mutate()}
        disabled={logOut.isPending}
        className={`${primaryButtonClass} disabled:opacity-60`}
      >
        {logOut.isPending ? 'Logging out...' : 'Log out'}
      </button>
    </div>
  )
}

export function Home() {
  return (
    <main className="min-h-screen bg-brand-light/20 bg-[url('/images/puzzle-background.svg')] bg-repeat bg-[length:360px_auto] text-brand-dark">
      <Navbar />

      {/* Hero section */}
      <header className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-x-16 lg:gap-y-8 lg:py-20">
        {/* Hero text */}
        <div className="flex flex-col items-center gap-6 text-center lg:col-start-1 lg:row-start-1">
          <h1 className="font-display text-4xl font-bold leading-[1.15] sm:text-5xl lg:text-6xl">
            Your Gang.
            <br />
            Your "Friends".
            <br />
            <span className="text-brand-accent">Devour</span> Them.
          </h1>

          <p className="text-base leading-relaxed text-text-muted">
            Track your scores, play team nights, team up with your squad. Devour your enemies. Kill
            everyone and leave no one alive. Bowling is that serious.
          </p>
        </div>

        {/* Hero artwork */}
        <div className="flex items-center justify-center lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <img
            src="/images/bowl-lock-hero.webp"
            alt="Bowl Lock hero artwork"
            className="h-auto w-full max-w-2xl rounded-3xl object-cover"
          />
        </div>

        {/* Authentication status and actions */}
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 text-center lg:col-start-1 lg:row-start-2">
          <Status />

          {/* Future feature: joining a session with a code */}
          <p className="text-center text-base font-medium">
            <span className="cursor-pointer text-slate-700 underline transition hover:text-slate-950">
              Join with a code
            </span>
          </p>
        </div>
      </header>
    </main>
  )
}
