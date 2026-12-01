import { createHash, randomBytes } from 'node:crypto'
import { ApiError, type Caller } from '@bowlathon/shared'
import type { CookieOptions, Request, RequestHandler, Response } from 'express'
import type { Prisma } from '../../generated/prisma/client.ts'
import { prisma } from './prisma.ts'

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by `loadCaller`. Undefined when there's no valid login or seat token. */
    caller?: Caller
  }
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

// Checked on every call so the tests can change NODE_ENV.
const isProduction = () => process.env.NODE_ENV === 'production'

/**
 * Browsers don't let other krepre.com apps overwrite a `__Host-` cookie. It only works over HTTPS,
 * so development uses a normal name.
 */
const cookieName = () => (isProduction() ? '__Host-bowlathon' : 'bowlathon')

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction(),
})

/** Only the hash is stored, so nobody can log in with tokens from a leaked database. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

function readToken(req: Request) {
  // cookie-parser turns values starting with "j:" into objects, so this isn't always a string.
  const token: unknown = req.cookies[cookieName()]
  return typeof token === 'string' ? token : undefined
}

// Only what `toCaller` needs, so the password hash is never loaded.
const callerFields = {
  user: {
    select: { id: true, username: true, role: true, player: { select: { id: true, name: true } } },
  },
  sessionId: true,
  player: { select: { id: true, name: true } },
} satisfies Prisma.AuthTokenSelect

function toCaller({
  user,
  sessionId,
  player,
}: Prisma.AuthTokenGetPayload<{ select: typeof callerFields }>): Caller | undefined {
  if (user?.player) {
    const { id: userId, username, role } = user
    return {
      type: 'user',
      userId,
      playerId: user.player.id,
      username,
      name: user.player.name,
      role,
    }
  }
  if (sessionId !== null && player) {
    return { type: 'guest', sessionId, playerId: player.id, name: player.name }
  }
}

/** Sets `req.caller` from the cookie. Routes that need one call `requireCaller`. */
export const loadCaller: RequestHandler = async (req, _res, next) => {
  const token = readToken(req)
  if (token) {
    const saved = await prisma.authToken.findUnique({
      where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
      select: callerFields,
    })
    if (saved) req.caller = toCaller(saved)
  }
  next()
}

export function requireCaller(req: Request) {
  if (!req.caller) throw new ApiError(401, 'UNAUTHENTICATED', 'Log in or join a session first')
  return req.caller
}

/** Saves a new login token and sets its cookie. */
export async function logIn(res: Response, userId: number) {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  // Nothing else deletes expired tokens.
  await prisma.authToken.deleteMany({ where: { expiresAt: { lte: new Date(now) } } })
  const saved = await prisma.authToken.create({
    data: { tokenHash: hashToken(token), userId, expiresAt: new Date(now + THIRTY_DAYS_MS) },
    select: callerFields,
  })
  res.cookie(cookieName(), token, { ...cookieOptions(), maxAge: THIRTY_DAYS_MS })
  return toCaller(saved)
}

/** Deletes this device's token. Other devices stay logged in. */
export async function logOut(req: Request, res: Response) {
  const token = readToken(req)
  if (token) await prisma.authToken.deleteMany({ where: { tokenHash: hashToken(token) } })
  res.clearCookie(cookieName(), cookieOptions())
}
