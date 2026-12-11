import { Link } from 'react-router'
import { Button } from '../components/Button.tsx'
import { errorMessage, useLogOut, useMe } from '../lib/auth.ts'

const primaryLinkClass =
  'inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-border-strong bg-gradient-to-r from-brand-primary to-[#2050a5] px-6 py-3 text-center text-base font-semibold text-text-heading transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 motion-reduce:transition-none'

const secondaryLinkClass =
  'inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-border-default bg-surface/70 px-6 py-3 text-center text-base font-semibold text-text-heading transition duration-200 hover:-translate-y-0.5 hover:border-border-focus hover:bg-surface-hover active:translate-y-0 motion-reduce:transition-none'

function Status() {
  const me = useMe()
  const logOut = useLogOut()

  // Only when there's nothing to show. A failed refetch keeps showing the last answer.
  if (me.data === undefined) {
    if (me.isError) {
      return (
        <div className="flex flex-col gap-3">
          <p
            role="alert"
            className="rounded-xl border border-red-400/40 bg-red-950/50 p-3 text-sm text-red-200"
          >
            Couldn't load your account. {errorMessage(me.error)}
          </p>

          <Button type="button" variant="secondary" onClick={() => me.refetch()} className="w-full">
            Try again
          </Button>
          {/* Refetching puts a query with no data back to pending, which shows "Loading…". */}
        </div>
      )
    }

    return (
      <p role="status" className="text-sm text-text-muted">
        Loading account…
      </p>
    )
  }

  if (me.data === null) {
    return (
      <div className="flex w-full flex-col gap-3">
        <p className="text-sm text-text-muted">You're not logged in.</p>

        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Link to="/login" className={primaryLinkClass}>
            Log in <span aria-hidden="true">→</span>
          </Link>

          <Link to="/signup" className={secondaryLinkClass}>
            Create account
          </Link>
        </div>
      </div>
    )
  }

  // Leaving a session comes with joining in #5, since logging out deletes the seat token.
  if (me.data.type === 'guest') {
    return (
      <div className="flex w-full flex-col gap-3">
        <p className="text-sm text-text-muted">
          In a session as <strong className="text-text-heading">{me.data.name}</strong> (guest).
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/login" className={primaryLinkClass}>
            Log in <span aria-hidden="true">→</span>
          </Link>

          <Link to="/signup" className={secondaryLinkClass}>
            Create account
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-text-muted">
        Logged in as <strong className="text-text-heading">{me.data.name}</strong>.
      </p>

      {logOut.isError && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/50 p-3 text-sm text-red-200"
        >
          Couldn't log out. {errorMessage(logOut.error)}
        </p>
      )}

      <Button
        type="button"
        variant="primary"
        onClick={() => logOut.mutate()}
        disabled={logOut.isPending}
        className="w-full"
      >
        {logOut.isPending ? 'Logging out…' : 'Log out'}
      </Button>
    </div>
  )
}

type FeatureCardProps = {
  number: string
  title: string
  description: string
  visualLabel: string
  visualDescription: string
}

function FeatureCard({
  number,
  title,
  description,
  visualLabel,
  visualDescription,
}: FeatureCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border-default bg-surface/80 transition duration-200 hover:-translate-y-1 hover:border-border-focus hover:bg-surface-raised motion-reduce:transition-none">
      {/* Temporary visual placeholder — replace with feature artwork later. */}
      <div
        className="relative flex aspect-[16/9] items-center justify-center overflow-hidden border-b border-border-default bg-gradient-to-br from-[#142b4b] via-[#101d32] to-[#070d19]"
        role="img"
        aria-label={visualDescription}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(117,184,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(117,184,255,0.3) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <div
          aria-hidden="true"
          className="absolute h-40 w-40 rounded-full bg-brand-primary/20 blur-3xl transition duration-300 group-hover:scale-125"
        />

        <div className="relative flex flex-col items-center gap-3">
          <span className="font-display text-5xl font-bold text-brand-accent/80">{number}</span>

          <span className="rounded-full border border-border-strong/60 bg-page/60 px-4 py-2 text-xs font-bold tracking-[0.2em] text-text-heading">
            {visualLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-text-heading">{title}</h3>

        <p className="text-sm leading-relaxed text-text-muted">{description}</p>
      </div>
    </article>
  )
}

const features: FeatureCardProps[] = [
  {
    number: '01',
    title: 'Track Every Frame',
    description:
      'Record frame-by-frame scores or enter a final score. Keep every game accounted for.',
    visualLabel: 'SCORE TRACKING',
    visualDescription: 'Placeholder artwork for bowling score tracking.',
  },
  {
    number: '02',
    title: 'Play With Your Crew',
    description:
      'Organize bowling sessions, bring your friends together, and keep your group games in one place.',
    visualLabel: 'GROUP SESSIONS',
    visualDescription: 'Placeholder artwork for group bowling sessions.',
  },
  {
    number: '03',
    title: 'Build Your Record',
    description:
      "Look back on your crew history, compare averages, and see who's leading the pack.",
    visualLabel: 'LEADERBOARDS',
    visualDescription: 'Placeholder artwork for bowling leaderboards.',
  },
]

export function Home() {
  return (
    <>
      {/* First screen: product introduction and authentication actions. */}
      <section className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl scroll-mt-24 flex-col items-center justify-center px-5 py-12 text-center sm:px-8 sm:py-16">
        <div className="flex w-full max-w-4xl flex-col items-center gap-6">
          <p className="text-xs font-bold tracking-[0.22em] text-brand-accent uppercase sm:text-sm">
            Your Crew. Your Game.
          </p>

          <h1 className="font-display text-4xl leading-[1.15] font-bold text-text-heading sm:text-5xl md:text-6xl lg:text-7xl">
            Your Gang.
            <br />
            Your "Friends".
            <br />
            <span className="text-brand-accent">Devour</span> Them.
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base md:text-lg">
            Track your scores, play team nights, team up with your squad. Devour your enemies. Kill
            everyone and leave no one alive. Bowling is that serious.
          </p>

          {/* Feature previews */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {features.map((feature) => (
              <a
                key={feature.number}
                href="#features"
                className="rounded-full border border-border-default bg-surface/70 px-4 py-2 text-xs font-medium text-text-body transition hover:border-border-focus hover:text-text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus sm:text-sm"
              >
                <span aria-hidden="true" className="mr-1.5 text-brand-accent">
                  •
                </span>
                {feature.title}
              </a>
            ))}
          </div>

          {/* Authentication status and actions */}
          <div className="mt-2 flex w-full max-w-md flex-col items-center gap-4">
            <div className="min-h-5 w-full">
              <Status />
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <a
          href="#features"
          className="mt-12 flex flex-col items-center gap-2 text-xs font-medium tracking-wider text-text-muted transition hover:text-brand-accent motion-reduce:transition-none"
        >
          Explore Bowl Lock
          <span aria-hidden="true" className="animate-bounce text-lg motion-reduce:animate-none">
            ↓
          </span>
        </a>
      </section>

      {/* Second screen: feature cards. */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-24 border-t border-border-default/70 bg-page-secondary/60"
      >
        <div className="mx-auto flex min-h-[85svh] max-w-7xl flex-col justify-center px-5 py-20 sm:px-8 lg:py-24">
          <div className="mb-10 flex flex-col gap-3 sm:mb-12">
            <p className="text-xs font-bold tracking-[0.2em] text-brand-accent uppercase">
              The Bowl Lock Playbook
            </p>

            <h2
              id="features-heading"
              className="font-display text-3xl font-bold text-text-heading sm:text-4xl md:text-5xl"
            >
              Every Game Counts.
            </h2>

            <p className="max-w-xl text-base leading-relaxed text-text-muted">
              From the first frame to your crew's next team night.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {features.map((feature) => (
              <FeatureCard key={feature.number} {...feature} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
