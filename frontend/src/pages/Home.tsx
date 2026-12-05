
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

const features = [
  {
    title: 'Track Scores',
    description: 'Log games frame by frame or by final score.',
  },
  {
    title: 'Play as a Team',
    description:
      'Create crews, set teams, and bowl together. OR DEVOUR YOUR ENEMIES',
  },
  {
    title: 'Build History',
    description: 'Keep game results, averages, and crew leaderboards.',
  },
]

const primaryButtonClass =
  'rounded-2xl bg-slate-800 px-6 py-4 text-center text-base font-medium text-white transition hover:bg-slate-700'

const secondaryButtonClass =
  'rounded-2xl border-2 border-slate-700 px-6 py-4 text-center text-base font-medium text-slate-800 transition hover:bg-slate-100'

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

          <button
            type="button"
            onClick={() => me.refetch()}
            className={secondaryButtonClass}
          >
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
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero section */}
      <header className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:gap-16 lg:py-20">
        <div className="flex flex-1 flex-col gap-6">
          <h1 className="font-display text-3xl font-bold leading-tight lg:text-4xl">
            Your Gang.
            <br />
            Your "Friends".
            <br />
            <span className="text-slate-600">Devour</span> Them.
          </h1>

          <p className="text-base leading-relaxed text-slate-600">
            Track your scores, play team nights, team up with your squad.
            Devour your enemies. Kill everyone and leave no one alive.
            Bowling is that serious.
          </p>

          {/* Authentication status and actions */}
          <div className="flex flex-col gap-4 sm:max-w-md">
            <Status />

            {/* Future feature: joining a session with a code. Can you fact check this Krepre*/}
            <p className="text-center text-base font-medium">
              <span className="cursor-pointer text-slate-700 underline transition hover:text-slate-950">
                Join with a code
              </span>
            </p>
          </div>
        </div>

        {/* TODO: Think if we should commit adding an artwork here or maybe introduce a different component */}
        <div className="flex min-h-64 flex-1 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-slate-100 p-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-300 text-2xl font-bold text-slate-800">
            +
          </div>

          <h2 className="font-display text-2xl font-semibold lg:text-[28px]">
            Hero artwork
          </h2>
          <p className="mt-2 text-sm text-slate-600">Illustration slot</p>
        </div>
      </header>

      {/* TODO Think if we should keep this section, if we do add a icons for this section */}
      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-12 sm:px-8 md:flex-row md:gap-8">
        {features.map((feature) => (
          <article key={feature.title} className="flex flex-1 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-200 font-bold text-slate-800">
              +
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold lg:text-xl">
                {feature.title}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
