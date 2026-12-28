import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { notLoggedIn, renderApp, stubFetch } from '../test/render.tsx'

const links = () =>
  within(screen.getByRole('navigation', { name: 'Main navigation' }))
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])

describe('navbar', () => {
  it.each([
    ['/', ['Features', '#features'], ['Log in', '/login']],
    ['/login', ['Landing', '/'], ['Create account', '/signup']],
    ['/signup', ['Landing', '/'], ['Log in', '/login']],
  ])('links to the other pages from %s', (path, ...expected) => {
    stubFetch(notLoggedIn)
    renderApp(path)
    expect(links()).toEqual([['Bowl Lock', '/'], ...expected])
  })
})

describe('landing page', () => {
  it('links each pill to its feature', () => {
    stubFetch(notLoggedIn)
    renderApp()
    for (const name of ['Track Every Frame', 'Play With Your Crew', 'Build Your Record']) {
      const id = screen.getByRole('link', { name }).getAttribute('href')!.slice(1)
      expect(document.getElementById(id)?.textContent).toContain(name)
    }
  })
})
