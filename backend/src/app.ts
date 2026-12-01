import { ApiError, type ApiErrorBody } from '@bowlathon/shared'
import cookieParser from 'cookie-parser'
import express, { type ErrorRequestHandler, type RequestHandler } from 'express'
import helmet from 'helmet'
import { ZodError } from 'zod'
import { loadCaller } from './lib/auth.ts'
import { authRoutes } from './routes/auth.ts'

const errorBody = (code: ApiErrorBody['error']['code'], message: string): ApiErrorBody => ({
  error: { code, message },
})

/**
 * Stops other sites from using a form to make changes as the logged-in user (CSRF). SameSite=Lax
 * doesn't block other krepre.com apps, because browsers count them as the same site.
 */
const requireJson: RequestHandler = (req, _res, next) => {
  const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
  // Not req.is(): it returns null for a DELETE without a body, even if the header is right.
  const isJson = /^application\/json\s*(;|$)/i.test(req.get('Content-Type') ?? '')
  if (!readOnly && !isJson) {
    throw new ApiError(400, 'VALIDATION_FAILED', 'Content-Type must be application/json')
  }
  next()
}

const handleErrors: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.status).json(errorBody(err.code, err.message))
    return
  }
  if (err instanceof ZodError) {
    res
      .status(400)
      .json(errorBody('VALIDATION_FAILED', err.issues[0]?.message ?? 'Invalid request'))
    return
  }
  // express.json() marks unparseable bodies this way.
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json(errorBody('VALIDATION_FAILED', 'Request body is not valid JSON'))
    return
  }
  console.error(err)
  res.status(500).json(errorBody('INTERNAL', 'Something went wrong'))
}

export function createApp() {
  const app = express()
  // Caddy, then the web container's nginx. Without it, rate limits see nginx's IP for every visitor.
  app.set('trust proxy', 2)
  app.use(helmet())
  app.use(requireJson)
  app.use(express.json())

  // Before loadCaller, so it still works when the database is down.
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true })
  })

  app.use(cookieParser())
  app.use(loadCaller)
  app.use('/api', authRoutes())

  app.use('/api', (_req, res) => {
    res.status(404).json(errorBody('NOT_FOUND', 'No such endpoint'))
  })
  app.use(handleErrors)
  return app
}
