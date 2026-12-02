import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import { App } from '../App.tsx'

type Reply = { status: number; body?: unknown } | Error

/**
 * Stubs fetch with one reply per call, in order, and remembers each request. An Error reply
 * rejects, like fetch does when the network is down.
 */
export function stubFetch(...replies: Reply[]) {
  const fetch = vi.fn(async (_path: string, _init?: RequestInit) => {
    const reply = replies.shift()
    if (!reply) throw new Error('Unexpected fetch')
    if (reply instanceof Error) throw reply
    const body = reply.body === undefined ? null : JSON.stringify(reply.body)
    return new Response(body, { status: reply.status })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

export function renderApp(path = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return { queryClient, user }
}

export const ana = {
  type: 'user',
  userId: 1,
  playerId: 1,
  username: 'ana',
  name: 'Ana',
  role: 'member',
} as const

export const notLoggedIn = {
  status: 401,
  body: { error: { code: 'UNAUTHENTICATED', message: 'Log in or join a session first' } },
}
