import { ApiError, LogIn, SignUp, type Caller } from '@bowlathon/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { apiFetch } from '../lib/api.ts'
import { errorMessage, switchCaller, useMe } from '../lib/auth.ts'

const MODES = {
  login: {
    title: 'Log in',
    path: '/api/auth/login',
    schema: LogIn,
    pending: 'Logging in…',
    password: 'current-password',
    other: { text: 'No account yet?', link: 'Sign up', to: '/signup' },
  },
  signup: {
    title: 'Sign up',
    path: '/api/auth/signup',
    schema: SignUp,
    pending: 'Signing up…',
    password: 'new-password',
    other: { text: 'Already have an account?', link: 'Log in', to: '/login' },
  },
} as const

type Field = 'username' | 'password'

const inputClass =
  'mt-1 block w-full rounded border border-gray-400 px-3 py-2 text-base aria-invalid:border-red-600'

export function AuthPage({ mode }: { mode: keyof typeof MODES }) {
  const { title, path, schema, pending, password, other } = MODES[mode]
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

  // Guests can log in, which replaces their seat token on this device.
  if (me.data?.type === 'user') return <Navigate to="/" replace />

  // A taken username shows under its field. Other server errors show above the form.
  const taken =
    auth.error instanceof ApiError && auth.error.code === 'USERNAME_TAKEN' ? auth.error : null
  const errors = { ...fieldErrors, username: fieldErrors.username ?? taken?.message }
  const formError = auth.error && !taken ? errorMessage(auth.error) : undefined

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form)))
    if (!parsed.success) {
      const found: Partial<Record<Field, string>> = {}
      for (const issue of parsed.error.issues) found[issue.path[0] as Field] ??= issue.message
      setFieldErrors(found)
      auth.reset()
      const first = Object.keys(found)[0]
      if (first) (form.elements.namedItem(first) as HTMLInputElement | null)?.focus()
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
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-3xl font-bold">{title}</h1>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {formError && (
          <p role="alert" className="rounded border border-red-600 bg-red-50 p-3 text-red-800">
            {formError}
          </p>
        )}

        <div>
          <label htmlFor={`${id}-username`} className="font-medium">
            Username
          </label>
          {mode === 'signup' && (
            <p id={`${id}-username-hint`} className="text-sm text-gray-600">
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
            aria-invalid={errors.username ? true : undefined}
            aria-describedby={describedBy('username', mode === 'signup')}
            className={inputClass}
          />
          {errors.username && (
            <p id={`${id}-username-error`} className="mt-1 text-sm text-red-700">
              {errors.username}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-password`} className="font-medium">
            Password
          </label>
          {mode === 'signup' && (
            <p id={`${id}-password-hint`} className="text-sm text-gray-600">
              At least 8 characters
            </p>
          )}
          <input
            id={`${id}-password`}
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={password}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={describedBy('password', mode === 'signup')}
            className={inputClass}
          />
          {errors.password && (
            <p id={`${id}-password-error`} className="mt-1 text-sm text-red-700">
              {errors.password}
            </p>
          )}
          {/* No name, so it isn't sent with the form. */}
          <label className="mt-2 flex items-center gap-2">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
              className="size-4"
            />
            Show password
          </label>
        </div>

        <button
          type="submit"
          disabled={auth.isPending}
          className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {auth.isPending ? pending : title}
        </button>
      </form>

      <p className="mt-6">
        {other.text}{' '}
        <Link to={other.to} className="text-blue-700 underline">
          {other.link}
        </Link>
      </p>
    </main>
  )
}
