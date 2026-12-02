import { ApiError, type Caller } from '@bowlathon/shared'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { apiFetch } from './api.ts'

const ME = ['me']

/** Who's logged in: a user, a guest with a seat token, or `null` for nobody. */
export function useMe() {
  return useQuery({
    queryKey: ME,
    queryFn: async () => {
      try {
        return await apiFetch<Caller>('/api/me')
      } catch (err) {
        // Nobody's logged in, which isn't an error.
        if (err instanceof ApiError && err.status === 401) return null
        throw err
      }
    },
  })
}

/** Drops everything cached for the last person, so the next one can't see it. */
export async function switchCaller(queryClient: QueryClient, caller: Caller | null) {
  await queryClient.cancelQueries()
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== ME[0] })
  queryClient.setQueryData(ME, caller)
}

export function useLogOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<void>('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => switchCaller(queryClient, null),
  })
}

/** The server's messages are written for people, except for server bugs. */
export function errorMessage(err: unknown) {
  if (err instanceof ApiError && err.code !== 'INTERNAL') return err.message
  // Also covers fetch failing, and the proxy answering because the API is down.
  return 'Something went wrong. Check your connection and try again.'
}
