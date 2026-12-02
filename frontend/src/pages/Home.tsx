import { Link } from 'react-router'
import { errorMessage, useLogOut, useMe } from '../lib/auth.ts'

const linkClass = 'text-blue-700 underline'

function LogInLinks() {
  return (
    <p className="mt-4 flex gap-4">
      <Link to="/login" className={linkClass}>
        Log in
      </Link>
      <Link to="/signup" className={linkClass}>
        Sign up
      </Link>
    </p>
  )
}

function Status() {
  const me = useMe()
  const logOut = useLogOut()

  // Only when there's nothing to show. A failed refetch keeps showing the last answer.
  if (me.data === undefined) {
    if (me.isError) {
      return (
        <div className="mt-4">
          <p role="alert" className="rounded border border-red-600 bg-red-50 p-3 text-red-800">
            Couldn't load your account. {errorMessage(me.error)}
          </p>
          {/* Refetching puts a query with no data back to pending, which shows "Loading…". */}
          <button
            type="button"
            onClick={() => me.refetch()}
            className="mt-3 rounded border border-gray-400 px-4 py-2"
          >
            Try again
          </button>
        </div>
      )
    }
    return (
      <p role="status" className="mt-4">
        Loading…
      </p>
    )
  }

  if (me.data === null) {
    return (
      <>
        <p className="mt-4">You're not logged in.</p>
        <LogInLinks />
      </>
    )
  }

  // Leaving a session comes with joining in #5, since logging out deletes the seat token.
  if (me.data.type === 'guest') {
    return (
      <>
        <p className="mt-4">
          In a session as <strong>{me.data.name}</strong> (guest).
        </p>
        <LogInLinks />
      </>
    )
  }

  return (
    <div className="mt-4">
      <p>
        Logged in as <strong>{me.data.name}</strong>.
      </p>
      {logOut.isError && (
        <p role="alert" className="mt-3 rounded border border-red-600 bg-red-50 p-3 text-red-800">
          Couldn't log out. {errorMessage(logOut.error)}
        </p>
      )}
      <button
        type="button"
        onClick={() => logOut.mutate()}
        disabled={logOut.isPending}
        className="mt-3 rounded border border-gray-400 px-4 py-2 disabled:opacity-60"
      >
        {logOut.isPending ? 'Logging out…' : 'Log out'}
      </button>
    </div>
  )
}

export function Home() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-3xl font-bold">Bowlathon</h1>
      <Status />
    </main>
  )
}
