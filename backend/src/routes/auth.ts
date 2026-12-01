import { ApiError, LogIn, SignUp } from '@bowlathon/shared'
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { rateLimit, type Options } from 'express-rate-limit'
import { Prisma } from '../../generated/prisma/client.ts'
import { logIn, logOut, requireCaller } from '../lib/auth.ts'
import { prisma } from '../lib/prisma.ts'

// Each extra round doubles the time. 12 takes about 0.2 seconds on a desktop PC.
const BCRYPT_ROUNDS = 12
const MINUTE_MS = 60 * 1000

const limitTries = (options: Partial<Options>) =>
  rateLimit({
    handler: (_req, _res, next) => {
      next(new ApiError(429, 'RATE_LIMITED', 'Too many tries. Wait a while, then try again'))
    },
    ...options,
  })

async function createUser(name: string, passwordHash: string) {
  try {
    // Nested creates share a transaction, so there's never an account without a player.
    return await prisma.user.create({
      data: { username: name.toLowerCase(), passwordHash, player: { create: { name } } },
    })
  } catch (err) {
    // Letting the database check this also covers two sign-ups at the same time.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new ApiError(409, 'USERNAME_TAKEN', 'That username is taken')
    }
    throw err
  }
}

/** Each app gets its own rate limit counters, so tests don't affect each other. */
export function authRoutes() {
  const router = Router()

  // Limits are per IP address, and everyone at the lane may share one. Failed sign-ups count
  // because checking for a taken username also hashes the password.
  const signUpLimit = limitTries({ windowMs: 60 * MINUTE_MS, limit: 50 })
  const logInLimit = limitTries({
    windowMs: 15 * MINUTE_MS,
    limit: 20,
    skipSuccessfulRequests: true,
  })

  router.post('/auth/signup', signUpLimit, async (req, res) => {
    const { username, password } = SignUp.parse(req.body)
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    const user = await createUser(username, passwordHash)
    res.status(201).json(await logIn(res, user.id))
  })

  router.post('/auth/login', logInLimit, async (req, res) => {
    const { username, password } = LogIn.parse(req.body)
    const user = await prisma.user.findUnique({ where: { username: username.toLowerCase() } })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Wrong username or password')
    }
    res.json(await logIn(res, user.id))
  })

  router.post('/auth/logout', async (req, res) => {
    await logOut(req, res)
    res.status(204).end()
  })

  router.get('/me', (req, res) => {
    res.json(requireCaller(req))
  })

  return router
}
