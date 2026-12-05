import { ApiError, LogIn, SignUp, type Caller } from '@bowlathon/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Navbar } from '../components/Navbar'
import { apiFetch } from '../lib/api.ts'
import { errorMessage, switchCaller, useMe } from '../lib/auth.ts'

const MODES = {
  login: {
    title: 'Log in',
    description: 'Log in to track scores and bowl with your crew.',
    path: '/api/auth/login',
    schema: LogIn,
    pending: 'Logging in…',
    password: 'current-password',
    other: { text: 'New to Bowl Lock?', link: 'Create an account', to: '/signup' },
  },
  signup: {
    title: 'Create account',
    description: 'Create an account to track scores and bowl with your crew.',
    path: '/api/auth/signup',
    schema: SignUp,
    pending: 'Creating account…',
    password: 'new-password',
    other: { text: 'Already have an account?', link: 'Log in', to: '/login' },
  },
} as const

type Field = 'username' | 'password'

const inputClass =
  'mt-2 block min-h-16 w-full rounded-xl border border-border-soft bg-white/90 px-4 py-4 text-base text-brand-dark placeholder:text-text-muted focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/30 aria-invalid:border-red-600'

export function AuthPage({ mode }: { mode: keyof typeof MODES }) {
  const { title, description, path, schema, pending, password, other } = MODES[mode]
  const me = useMe()
  const queryClient = useQueryClient()
  const id = useId()
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({})
  const [showPassword, setShowPassword] = useState(false)

  // Prevent accidental double submissions.
  const sending = useRef(false)

  const auth = useMutation({
    mutationFn: (body: LogIn) =>
      apiFetch<Caller>(path, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (caller) => switchCaller(queryClient, caller),
    onSettled: () => {
      sending.current = false
    },
  })

  // Guests can log in, replacing their seat token on this device.
  if (me.data?.type === 'user') return <Navigate to="/" replace />

  const taken =
    auth.error instanceof ApiError && auth.error.code === 'USERNAME_TAKEN' ? auth.error : null

  const errors = {
    ...fieldErrors,
    username: fieldErrors.username ?? taken?.message,
  }

  const formError = auth.error && !taken ? errorMessage(auth.error) : undefined

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (sending.current) return

    const form = event.currentTarget
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form)))

    if (!parsed.success) {
      const found: Partial<Record<Field, string>> = {}

      for (const issue of parsed.error.issues) {
        found[issue.path[0] as Field] ??= issue.message
      }

      setFieldErrors(found)
      auth.reset()

      const first = Object.keys(found)[0]

      if (first) {
        ;(form.elements.namedItem(first) as HTMLInputElement | null)?.focus()
      }

      return
    }

    setFieldErrors({})
    sending.current = true
    auth.mutate(parsed.data)
  }

  const describedBy = (field: Field, hint?: boolean) =>
    [hint && `${id}-${field}-hint`, errors[field] && `${id}-${field}-error`]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <main className="min-h-screen bg-brand-light/20 bg-[url('/images/puzzle-background.svg')] bg-repeat bg-[length:360px_auto] text-brand-dark">
      <Navbar />

      <section className="mx-auto w-full max-w-3xl px-6 py-12 sm:px-8 sm:py-16">
        {/* Page heading */}
        <div className="mb-8 flex flex-col gap-3">
          <p className="font-sans text-sm font-bold tracking-[0.15em] text-brand-primary sm:text-base">
            PLAYER ACCESS
          </p>

          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>

          <p className="text-base leading-relaxed text-text-muted sm:text-xl">{description}</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
          {/* General server error */}
          {formError && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
              {formError}
            </p>
          )}

          {/* Username */}
          <div>
            <label htmlFor={`${id}-username`} className="block text-lg font-medium sm:text-xl">
              Username
            </label>

            {mode === 'signup' && (
              <p id={`${id}-username-hint`} className="mt-1 text-sm text-text-muted">
                3 to 20 letters, numbers or underscores
              </p>
            )}

            <input
              id={`${id}-username`}
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Enter your username"
              aria-invalid={errors.username ? true : undefined}
              aria-describedby={describedBy('username', mode === 'signup')}
              className={inputClass}
            />

            {errors.username && (
              <p id={`${id}-username-error`} className="mt-2 text-sm text-red-700">
                {errors.username}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor={`${id}-password`} className="block text-lg font-medium sm:text-xl">
              Password
            </label>

            {mode === 'signup' && (
              <p id={`${id}-password-hint`} className="mt-1 text-sm text-text-muted">
                At least 8 characters
              </p>
            )}

            <input
              id={`${id}-password`}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={password}
              placeholder={mode === 'signup' ? 'Create a password' : 'Enter your password'}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={describedBy('password', mode === 'signup')}
              className={inputClass}
            />

            {errors.password && (
              <p id={`${id}-password-error`} className="mt-2 text-sm text-red-700">
                {errors.password}
              </p>
            )}

            {/* Password visibility */}
            <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-text-muted">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="size-4 accent-brand-primary"
              />
              Show password
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={auth.isPending}
            className="w-full rounded-2xl bg-brand-primary px-6 py-4 text-base font-semibold text-brand-light transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
          >
            {auth.isPending ? pending : title}
          </button>
        </form>

        {/* Switch between login and signup */}
        <p className="mt-8 text-center text-base font-medium text-brand-primary sm:text-lg">
          {other.text}{' '}
          <Link
            to={other.to}
            className="underline decoration-2 underline-offset-4 hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {other.link}
          </Link>
        </p>
      </section>
    </main>
  )
}
