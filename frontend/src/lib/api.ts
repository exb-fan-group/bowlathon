import { ApiError, type ApiErrorBody } from '@bowlathon/shared'

/** JSON fetch against the API. Non-2xx responses throw an ApiError carrying the server's error code. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const body: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const error = (body as ApiErrorBody | null)?.error
    throw new ApiError(res.status, error?.code ?? 'INTERNAL', error?.message ?? res.statusText)
  }
  return body as T
}
