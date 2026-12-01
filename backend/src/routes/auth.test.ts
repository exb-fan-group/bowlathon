import { createHash } from 'node:crypto'
import bcrypt from 'bcryptjs'
import type { Express } from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '../app.ts'
import { hashToken } from '../lib/auth.ts'
import { prisma } from '../lib/prisma.ts'

const PASSWORD = 'strike-and-spare'
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

let app: Express
beforeEach(() => {
  app = createApp()
})

const signUp = (body: object = {}) =>
  request(app)
    .post('/api/auth/signup')
    .send({ username: 'Krepre', password: PASSWORD, ...body })

const logIn = (body: object = {}) =>
  request(app)
    .post('/api/auth/login')
    .send({ username: 'krepre', password: PASSWORD, ...body })

const getMe = (cookie: string) => request(app).get('/api/me').set('Cookie', cookie)

/** Only 4 bcrypt rounds, to keep the tests fast. */
async function createUser(name = 'Krepre') {
  const passwordHash = await bcrypt.hash(PASSWORD, 4)
  return prisma.user.create({
    data: { username: name.toLowerCase(), passwordHash, player: { create: { name } } },
  })
}

const setCookie = (res: request.Response) => res.get('Set-Cookie')?.[0] ?? ''
/** The `name=value` part, which is all a browser sends back. */
const cookieOf = (res: request.Response) => setCookie(res).split(';')[0] ?? ''

describe('sign-up', () => {
  it('creates the account and its player, then logs them in', async () => {
    // Sending a role shouldn't make them an admin.
    const res = await signUp({ username: ' Krepre ', role: 'admin' })

    expect(res.status).toBe(201)
    expect(res.body).toEqual({
      type: 'user',
      userId: 1,
      playerId: 1,
      username: 'krepre',
      name: 'Krepre',
      role: 'member',
    })
    const me = await getMe(cookieOf(res))
    expect(me.body).toEqual(res.body)

    const user = await prisma.user.findFirstOrThrow()
    expect(await bcrypt.compare(PASSWORD, user.passwordHash)).toBe(true)
  })

  it('rejects a taken username with different capitals', async () => {
    await createUser('Krepre')
    const res = await signUp({ username: 'KREPRE' })

    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('USERNAME_TAKEN')
    expect(await prisma.player.count()).toBe(1)
  })

  it('only lets one of two sign-ups at the same time have the username', async () => {
    const results = await Promise.all([signUp(), signUp({ username: 'KREPRE' })])

    expect(results.map((res) => res.status).sort()).toEqual([201, 409])
    expect(await prisma.user.count()).toBe(1)
    expect(await prisma.player.count()).toBe(1)
  })

  it.each([
    ['a short username', { username: 'ab' }],
    ['a long username', { username: 'a'.repeat(21) }],
    ['other characters in the username', { username: 'ana!' }],
    ['a short password', { password: '1234567' }],
    ['a password over 72 bytes', { password: '€'.repeat(25) }],
    ['a missing password', { password: undefined }],
  ])('rejects %s', async (_name, body) => {
    const res = await signUp(body)

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_FAILED')
    expect(await prisma.user.count()).toBe(0)
  })

  it('limits tries, including failed ones', async () => {
    for (let i = 0; i < 50; i++) await signUp({ password: 'short' })
    const res = await signUp()

    expect(res.status).toBe(429)
    expect(res.body.error.code).toBe('RATE_LIMITED')
    expect(await prisma.user.count()).toBe(0)
  })
})

describe('login', () => {
  beforeEach(() => createUser())

  it('ignores capitals in the username', async () => {
    const res = await logIn({ username: 'KREPRE' })

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ type: 'user', username: 'krepre', name: 'Krepre' })
  })

  it('gives the same error for a wrong password and an unknown username', async () => {
    const wrongPassword = await logIn({ password: 'gutter-ball' })
    const unknownUsername = await logIn({ username: 'nobody' })

    expect(wrongPassword.status).toBe(401)
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS')
    expect(unknownUsername.status).toBe(401)
    expect(unknownUsername.body).toEqual(wrongPassword.body)
    expect(wrongPassword.get('Set-Cookie')).toBeUndefined()
  })

  it('sets a 30-day cookie and only stores its hash', async () => {
    const before = Date.now()
    const res = await logIn()

    expect(setCookie(res)).toMatch(
      /^bowlathon=[\w-]{43}; Max-Age=2592000; Path=\/; Expires=[^;]+; HttpOnly; SameSite=Lax$/,
    )
    const saved = await prisma.authToken.findFirstOrThrow()
    const token = cookieOf(res).replace('bowlathon=', '')
    expect(saved.tokenHash).toBe(createHash('sha256').update(token).digest('hex'))
    expect(saved.expiresAt.getTime()).toBeGreaterThanOrEqual(before + THIRTY_DAYS_MS)
    expect(saved.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + THIRTY_DAYS_MS)
  })

  it('deletes expired tokens', async () => {
    const expired = { tokenHash: 'old', userId: 1, expiresAt: new Date(Date.now() - 1000) }
    await prisma.authToken.create({ data: expired })
    await logIn()

    expect(await prisma.authToken.count()).toBe(1)
    expect(await prisma.authToken.findUnique({ where: { tokenHash: 'old' } })).toBeNull()
  })

  it('limits wrong tries, but not successful logins', async () => {
    for (let i = 0; i < 19; i++) await logIn({ username: 'nobody' })
    expect((await logIn()).status).toBe(200)
    expect((await logIn({ username: 'nobody' })).status).toBe(401)

    // That was the 20th wrong try, so even the right password has to wait.
    const res = await logIn()
    expect(res.status).toBe(429)
    expect(res.body.error.code).toBe('RATE_LIMITED')
  })
})

describe('logout', () => {
  it('only logs out this device, even if its cookie gets reused', async () => {
    await createUser()
    const phone = cookieOf(await logIn())
    const laptop = cookieOf(await logIn())

    // Like the frontend's logout, this sends the JSON header but no body.
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Content-Type', 'application/json')
      .set('Cookie', phone)

    expect(res.status).toBe(204)
    expect(setCookie(res)).toMatch(/^bowlathon=; Path=\/; Expires=Thu, 01 Jan 1970/)
    expect((await getMe(phone)).status).toBe(401)
    expect((await getMe(laptop)).status).toBe(200)
  })

  it('works when nobody is logged in', async () => {
    const res = await request(app).post('/api/auth/logout').set('Content-Type', 'application/json')
    expect(res.status).toBe(204)
  })
})

describe('GET /api/me', () => {
  it('returns a guest with a seat token', async () => {
    const host = await createUser()
    const ana = await prisma.player.create({ data: { name: 'Ana' } })
    const session = await prisma.session.create({
      data: { hostUserId: host.id, players: { create: { playerId: ana.id, bowlOrder: 1 } } },
    })
    await prisma.authToken.create({
      data: {
        tokenHash: hashToken('seat-token'),
        sessionId: session.id,
        playerId: ana.id,
        expiresAt: new Date(Date.now() + 60_000),
      },
    })

    const res = await getMe('bowlathon=seat-token')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      type: 'guest',
      sessionId: session.id,
      playerId: ana.id,
      name: 'Ana',
    })
  })

  it('rejects an expired token', async () => {
    const user = await createUser()
    const expiresAt = new Date(Date.now() - 1000)
    await prisma.authToken.create({
      data: { tokenHash: hashToken('expired'), userId: user.id, expiresAt },
    })
    expect((await getMe('bowlathon=expired')).status).toBe(401)
  })

  it.each([
    ['no cookie', ''],
    ['an unknown token', 'bowlathon=made-up'],
    // cookie-parser turns this one into an object.
    ['a JSON cookie', `bowlathon=${encodeURIComponent('j:{"a":1}')}`],
  ])('rejects %s', async (_name, cookie) => {
    const res = await getMe(cookie)
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })
})

describe('JSON-only requests', () => {
  it.each([
    ['a form', 'application/x-www-form-urlencoded'],
    ['plain text', 'text/plain'],
    ['a similar type', 'application/json-fake'],
  ])('rejects %s', async (_name, type) => {
    await createUser()
    const cookie = cookieOf(await logIn())
    // Logout doesn't read the body, so only the JSON check can reject this.
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Content-Type', type)
      .set('Cookie', cookie)
      .send('a=1')

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_FAILED')
    expect((await getMe(cookie)).status).toBe(200)
  })

  it('rejects a request without a content type', async () => {
    expect((await request(app).post('/api/auth/logout')).status).toBe(400)
  })

  it('allows a JSON DELETE without a body', async () => {
    const res = await request(app).delete('/api/nope').set('Content-Type', 'application/json')
    expect(res.status).toBe(404)
  })
})

describe('in production', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('uses a Secure __Host- cookie', async () => {
    await createUser()
    const res = await logIn()

    expect(setCookie(res)).toMatch(
      /^__Host-bowlathon=[^;]+; .*Path=\/; .*HttpOnly; Secure; SameSite=Lax$/,
    )
    expect(setCookie(res)).not.toContain('Domain')
    expect((await getMe(cookieOf(res))).status).toBe(200)
    // Other apps could set a cookie with the normal name, so it doesn't work here.
    expect((await getMe(cookieOf(res).replace('__Host-', ''))).status).toBe(401)
  })
})
