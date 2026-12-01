import { z } from 'zod'

const username = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username can be up to 20 characters')
  .regex(/^[A-Za-z0-9_]+$/, 'Username can only have letters, numbers and underscores')

// bcrypt ignores everything after 72 bytes, so longer passwords that start the same would all match.
const fitsBcrypt = (password: string) => new TextEncoder().encode(password).length <= 72

/** Body of `POST /api/auth/signup`. The player's name is the username as typed. */
export const SignUp = z.object({
  username,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine(fitsBcrypt, 'Password is too long'),
})
export type SignUp = z.infer<typeof SignUp>

/** Body of `POST /api/auth/login`. Skips the password rules, so changing them can't lock anyone out. */
export const LogIn = z.object({ username, password: z.string().min(1, 'Enter your password') })
export type LogIn = z.infer<typeof LogIn>

/** Who's making the request. Sign-up, login and `GET /api/me` return it. */
export type Caller =
  | {
      type: 'user'
      userId: number
      playerId: number
      username: string
      name: string
      role: 'admin' | 'member'
    }
  | { type: 'guest'; sessionId: number; playerId: number; name: string }
