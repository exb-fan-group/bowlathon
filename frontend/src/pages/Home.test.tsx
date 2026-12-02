import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ana, notLoggedIn, renderApp, stubFetch } from '../test/render.tsx'

describe('home', () => {
  it('shows a 401 as logged out, without an error or a retry', async () => {
    const fetch = stubFetch(notLoggedIn)
    renderApp()
    expect(await screen.findByText("You're not logged in.")).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('shows who is logged in', async () => {
    stubFetch({ status: 200, body: ana })
    renderApp()
    expect(await screen.findByText('Ana')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeTruthy()
  })

  it('shows a guest without a logout button', async () => {
    stubFetch({ status: 200, body: { type: 'guest', sessionId: 1, playerId: 2, name: 'Bo' } })
    renderApp()
    expect(await screen.findByText('Bo')).toBeTruthy()
    expect(screen.getByText(/\(guest\)/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Log out' })).toBeNull()
  })

  it('shows a server error as an error, not a logout, and can try again', async () => {
    stubFetch({ status: 500 }, { status: 200, body: ana })
    const { user } = renderApp()
    expect((await screen.findByRole('alert')).textContent).toContain("Couldn't load your account")
    expect(screen.queryByText("You're not logged in.")).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Ana')).toBeTruthy()
  })

  it('logs out and drops cached data', async () => {
    const fetch = stubFetch({ status: 200, body: ana }, { status: 204 })
    const { queryClient, user } = renderApp()
    queryClient.setQueryData(['crews'], ['Ana only'])
    await user.click(await screen.findByRole('button', { name: 'Log out' }))
    expect(await screen.findByText("You're not logged in.")).toBeTruthy()
    expect(fetch.mock.calls[1]).toMatchObject(['/api/auth/logout', { method: 'POST' }])
    expect(queryClient.getQueryData(['crews'])).toBeUndefined()
  })

  it('stays logged in and shows an error when logout fails', async () => {
    stubFetch({ status: 200, body: ana }, new TypeError('Failed to fetch'))
    const { queryClient, user } = renderApp()
    queryClient.setQueryData(['crews'], ['Ana only'])
    await user.click(await screen.findByRole('button', { name: 'Log out' }))
    expect((await screen.findByRole('alert')).textContent).toContain("Couldn't log out")
    expect(screen.getByText('Ana')).toBeTruthy()
    expect(queryClient.getQueryData(['crews'])).toEqual(['Ana only'])
  })
})
