import type { ReactNode } from 'react'

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-control border border-red-400/40 bg-red-950/50 p-3 text-sm text-red-200"
    >
      {children}
    </p>
  )
}
