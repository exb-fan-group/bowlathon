import { ApiError, LogIn, SignUp, type Caller } from '@bowlathon/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Button } from '../components/Button.tsx'
import { TextInput } from '../components/TextInput.tsx'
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

export function AuthPage({ mode }: { mode: keyof typeof MODES }) {
  const { title, description, path, schema, pending, password, other } = MODES[mode]
  const me = useMe()
  const queryClient = useQueryClient()
  const id = useId()
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({})
  const [showPassword, setShowPassword] = useState(false)

  // isPending updates on the next render, so a fast double click could still send twice.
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

  // A taken username shows under its field. Other server errors show above the form.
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

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-12 sm:px-8 sm:py-16 lg:pt-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border-default/70 bg-surface/85 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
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
          <TextInput
            id={`${id}-username`}
            label="Username"
            hint={mode === 'signup' ? '3 to 20 letters, numbers or underscores' : undefined}
            error={errors.username}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Enter your username"
          />

          {/* Password */}
          <div className="flex flex-col gap-3">
            <TextInput
              id={`${id}-password`}
              label="Password"
              hint={mode === 'signup' ? 'At least 8 characters' : undefined}
              error={errors.password}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={password}
              placeholder={mode === 'signup' ? 'Create a password' : 'Enter your password'}
            />

            {/* Password visibility */}
            {/* No name, so it isn't sent with the form. */}
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-text-muted">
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
          <Button type="submit" disabled={auth.isPending} className="w-full">
            {auth.isPending ? pending : title}
          </Button>
        </form>

        {/* Switch between login and signup */}
        <p className="mt-8 text-center text-base font-medium text-text-body sm:text-lg">
          {other.text}{' '}
          <Link
            to={other.to}
            className="underline decoration-2 underline-offset-4 hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {other.link}
          </Link>
        </p>
      </div>
    </section>
  )
}
