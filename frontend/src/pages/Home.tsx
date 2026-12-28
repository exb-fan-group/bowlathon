import { Alert } from '../components/Alert.tsx'
import { Button, ButtonLink } from '../components/Button.tsx'
import { errorMessage, useLogOut, useMe } from '../lib/auth.ts'

function AccountLinks() {
  return (
    <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
      <ButtonLink to="/login">
        Log in <span aria-hidden="true">→</span>
      </ButtonLink>
      <ButtonLink to="/signup" variant="secondary">
        Create account
      </ButtonLink>
    </div>
  )
}

function Status() {
  const me = useMe()
  const logOut = useLogOut()

  // Only when there's nothing to show. A failed refetch keeps showing the last answer.
  if (me.data === undefined) {
    if (me.isError) {
      return (
        <div className="flex flex-col gap-3">
          <Alert>Couldn't load your account. {errorMessage(me.error)}</Alert>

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

        <AccountLinks />
        <p className="flex min-h-11 items-center justify-center gap-2 text-sm font-medium text-text-muted">
          Join with a code
          <span className="rounded-full border border-border-default px-2 text-xs text-text-body">
            Soon
          </span>
        </p>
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

        <AccountLinks />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-text-muted">
        Logged in as <strong className="text-text-heading">{me.data.name}</strong>.
      </p>

      {logOut.isError && <Alert>Couldn't log out. {errorMessage(logOut.error)}</Alert>}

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

type Feature = {
  id: string
  label: string
  title: string
  summary: string
  description: string
  example: { caption: string; rows: [name: string, value: string][] }
}

const features: Feature[] = [
  {
    id: 'track-every-frame',
    label: 'Scorecard',
    title: 'Track Every Frame',
    summary: 'Record frame by frame or enter a final score.',
    description:
      'Keep the details from every frame, or enter the final score when the game is over.',
    example: {
      caption: 'Example scorecard',
      rows: [
        ['FRAME 01', '8 /'],
        ['FRAME 02', 'X'],
        ['FRAME 03', '9 –'],
      ],
    },
  },
  {
    id: 'play-with-your-crew',
    label: 'Team night',
    title: 'Play With Your Crew',
    summary: 'Organize bowling sessions, teams, and players.',
    description:
      "Set up a bowling night, group players into teams, and keep everyone's scores in one session.",
    example: {
      caption: 'Example teams',
      rows: [
        ['Team Blue', '2 players'],
        ['Team Slate', '2 players'],
      ],
    },
  },
  {
    id: 'build-your-record',
    label: 'Crew record',
    title: 'Build Your Record',
    summary: 'Review crew history, averages, and leaderboards.',
    description: 'Look back at past games, follow your average, and see how your crew stacks up.',
    example: {
      caption: 'Example player record',
      rows: [
        ['Games played', '12'],
        ['Average score', '164'],
        ['Best game', '208'],
      ],
    },
  },
]

function FeatureRow({ feature, number }: { feature: Feature; number: number }) {
  const { id, label, title, summary, description, example } = feature

  return (
    <article
      id={id}
      className="flex scroll-mt-24 flex-col gap-4 rounded-[0.8125rem] border border-border-subtle bg-panel p-4 lg:flex-row lg:items-center lg:gap-10 lg:rounded-[1.125rem] lg:px-9 lg:py-8"
    >
      <div className="flex flex-1 flex-col gap-2">
        <p className="text-[0.6875rem] font-medium tracking-[0.12em] text-brand-accent uppercase">
          0{number} / {label}
        </p>
        <h3 className="heading-gradient text-[1.3125rem] leading-tight font-semibold lg:text-[1.9375rem]">
          {title}
        </h3>
        <p className="text-sm text-text-heading lg:text-base">{summary}</p>
        <p className="text-[0.8125rem] leading-relaxed text-text-muted lg:text-sm">{description}</p>
      </div>

      <figure className="rounded-[0.5625rem] border border-border-subtle bg-page p-2.5 lg:w-93">
        <figcaption className="sr-only">{example.caption}</figcaption>
        <dl className="flex flex-col gap-1.5">
          {example.rows.map(([name, value]) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-md bg-surface-raised px-2.5 py-1.5"
            >
              <dt className="text-[0.6875rem] font-medium text-text-muted">{name}</dt>
              <dd className="text-xs font-semibold text-brand-accent lg:text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      </figure>
    </article>
  )
}

export function Home() {
  return (
    <>
      {/* First screen: product introduction and authentication actions. */}
      <section className="mx-auto flex max-w-[57.5rem] flex-col items-center gap-4 px-5 pt-10 pb-11 text-center sm:gap-5 lg:pt-16 lg:pb-15">
        <p className="text-[0.6875rem] font-medium tracking-[0.16em] text-brand-accent uppercase sm:text-xs">
          Bowling / Score tracker
        </p>

        <h1 className="text-[clamp(2.125rem,1.55rem_+_3.2vw,4.1875rem)] leading-[1.08] tracking-[-0.03em]">
          <span className="heading-gradient block">Your Gang.</span>
          <span className="heading-gradient block">Your “Friends”</span>
          <span className="heading-gradient heading-gradient-accent block">Devour Them.</span>
        </h1>

        <p className="max-w-[35rem] text-sm leading-normal text-text-muted sm:text-[1.0625rem]">
          Track your scores, play team nights, team up with your squad. Devour your enemies. Kill
          everyone and leave no one alive. Bowling is that serious.
        </p>

        {/* Feature previews */}
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {features.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-border-default bg-surface px-3.5 text-xs font-medium text-brand-accent transition-colors hover:border-border-focus hover:text-text-heading sm:text-[0.8125rem]"
              >
                <span aria-hidden="true" className="mr-1.5">
                  •
                </span>
                {title}
              </a>
            </li>
          ))}
        </ul>

        {/* Authentication status and actions */}
        <div className="w-full max-w-md">
          <Status />
        </div>
      </section>

      {/* Second screen: what the app does. */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-20 bg-linear-to-b from-transparent to-page to-24 px-5 pt-10 pb-11 sm:px-8 lg:pt-15 lg:pb-18"
      >
        <div className="mx-auto max-w-[72.5rem]">
          <div className="mb-5 flex flex-col gap-2 lg:mb-6">
            <p className="text-[0.6875rem] font-medium tracking-[0.16em] text-brand-accent uppercase sm:text-xs">
              The Bowl Lock Playbook
            </p>
            <h2
              id="features-heading"
              className="heading-gradient text-[1.9375rem] leading-tight tracking-[-0.03em] sm:text-5xl"
            >
              Every game counts.
            </h2>
            <p className="text-sm leading-relaxed text-text-muted sm:text-[1.0625rem]">
              From the first frame to your crew's next team night.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:gap-3.5">
            {features.map((feature, index) => (
              <FeatureRow key={feature.id} feature={feature} number={index + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action. */}
      <section
        aria-labelledby="closing-heading"
        className="flex flex-col items-center gap-3 border-t border-border-subtle bg-panel px-5 py-9 text-center lg:py-14"
      >
        <h2
          id="closing-heading"
          className="heading-gradient text-[1.625rem] leading-tight font-semibold lg:text-[2.3125rem]"
        >
          Ready to bowl?
        </h2>
        <p className="text-[0.8125rem] text-text-muted lg:text-sm">
          Bring your crew and make the next game count.
        </p>
        <ButtonLink to="/signup">Create account</ButtonLink>
        <p className="text-[0.6875rem] font-medium tracking-[0.17em] text-brand-accent">
          BOWL LOCK
        </p>
      </section>
    </>
  )
}
