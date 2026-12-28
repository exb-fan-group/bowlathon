import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ana, notLoggedIn, renderApp, stubFetch } from '../test/render.tsx'

const error = (status: number, code: string, message: string) => ({
  status,
  body: { error: { code, message } },
})

async function fillIn(path: string, username: string, password: string) {
  const app = renderApp(path)
  await app.user.type(screen.getByLabelText('Username'), username)
  await app.user.type(screen.getByLabelText('Password'), password)
  return app
}

const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement

describe('sign-up', () => {
  it('signs up, then shows the new user on home', async () => {
    const fetch = stubFetch(notLoggedIn, { status: 201, body: ana })
    const { user } = await fillIn('/signup', 'Ana', 'password1')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Ana')).toBeTruthy()
    expect(fetch.mock.calls[1]?.[0]).toBe('/api/auth/signup')
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body as string)).toEqual({
      username: 'Ana',
      password: 'password1',
    })
  })

  it('can show the password without sending the checkbox', async () => {
    const fetch = stubFetch(notLoggedIn, { status: 201, body: ana })
    const { user } = await fillIn('/signup', 'Ana', 'password1')
    await user.click(screen.getByLabelText('Show password'))
    expect(field('Password').type).toBe('text')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Ana')).toBeTruthy()
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body as string)).toEqual({
      username: 'Ana',
      password: 'password1',
    })
  })

  it('checks the details before sending them', async () => {
    const fetch = stubFetch(notLoggedIn)
    const { user } = await fillIn('/signup', 'a!', 'short')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(field('Username').getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Password must be at least 8 characters')).toBeTruthy()
    expect(document.activeElement).toBe(field('Username'))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('shows a taken username under the field and keeps what was typed', async () => {
    stubFetch(notLoggedIn, error(409, 'USERNAME_TAKEN', 'That username is taken'))
    const { user } = await fillIn('/signup', 'Ana', 'password1')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('That username is taken')).toBeTruthy()
    expect(field('Username').getAttribute('aria-invalid')).toBe('true')
    expect(field('Username').value).toBe('Ana')
    expect(field('Password').value).toBe('password1')
  })

  it('uses autocomplete that password managers understand', () => {
    stubFetch(notLoggedIn)
    renderApp('/signup')
    expect(field('Username').autocomplete).toBe('username')
    expect(field('Password').autocomplete).toBe('new-password')
  })
})

describe('login', () => {
  it('shows a wrong login and keeps what was typed', async () => {
    stubFetch(notLoggedIn, error(401, 'INVALID_CREDENTIALS', 'Wrong username or password'))
    const { user } = await fillIn('/login', 'ana', 'nope')
    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Wrong username or password')
    expect(field('Username').value).toBe('ana')
    expect(field('Password').value).toBe('nope')
  })

  it('shows the rate limit message', async () => {
    const message = 'Too many tries. Wait a while, then try again'
    stubFetch(notLoggedIn, error(429, 'RATE_LIMITED', message))
    const { user } = await fillIn('/login', 'ana', 'nope')
    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect((await screen.findByRole('alert')).textContent).toBe(message)
  })

  it('shows a clear message when the API is down', async () => {
    stubFetch(notLoggedIn, { status: 502 })
    const { user } = await fillIn('/login', 'ana', 'password1')
    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Something went wrong')
  })

  it('only sends one request on a double click', async () => {
    const fetch = stubFetch(notLoggedIn, { status: 200, body: ana })
    await fillIn('/login', 'ana', 'password1')
    // Both clicks in the same tick, like a fast double tap.
    const button = screen.getByRole('button', { name: 'Log in' })
    fireEvent.click(button)
    fireEvent.click(button)
    expect(await screen.findByText('Ana')).toBeTruthy()
    const logins = fetch.mock.calls.filter(([path]) => path === '/api/auth/login')
    expect(logins).toHaveLength(1)
  })

  it('sends a logged-in user home', async () => {
    stubFetch({ status: 200, body: ana })
    renderApp('/login')
    expect(await screen.findByRole('button', { name: 'Log out' })).toBeTruthy()
  })

  it('uses current-password autocomplete', () => {
    stubFetch(notLoggedIn)
    renderApp('/login')
    expect(field('Password').autocomplete).toBe('current-password')
  })
})
