import type { ButtonHTMLAttributes, ReactNode } from 'react'

type PuzzleShape = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

type QuickAccessCardProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  title: string
  description: string
  icon: ReactNode
  variant?: 'primary' | 'secondary'
  /** Selects complementary edges so the four cards interlock as one puzzle. */
  puzzleShape: PuzzleShape
}

const variants = {
  primary: {
    fill: '#1b477c',
  },
  secondary: {
    fill: '#142943',
  },
}

/**
 * Each path describes one corner of the 2x2 puzzle:
 * - top row: outward bottom tabs
 * - bottom row: matching inward top sockets
 * - left column: outward right tabs
 * - right column: matching inward left sockets
 *
 * Keep the tab/socket curves identical on opposing edges. That is what makes
 * neighboring cards fit together instead of placing two tabs face-to-face.
 */
const puzzlePaths: Record<PuzzleShape, string> = {
  'top-left':
    'M20 0 H306 Q320 0 320 14 V82 C332 82 338 88 338 100 C338 112 332 118 320 118 V220 C320 232 314 238 302 238 C290 238 284 232 284 220 H20 Q0 220 0 200 V20 Q0 0 20 0 Z',
  'top-right':
    'M20 0 H320 Q340 0 340 20 V200 Q340 220 320 220 H284 C284 232 290 238 302 238 C314 238 320 232 320 220 H20 Q0 220 0 200 V118 C12 118 18 112 18 100 C18 88 12 82 0 82 V20 Q0 0 20 0 Z',
  'bottom-left':
    'M20 0 H284 C284 12 290 18 302 18 C314 18 320 12 320 0 H320 Q340 0 340 20 V82 C352 82 358 88 358 100 C358 112 352 118 340 118 V200 Q340 220 320 220 H20 Q0 220 0 200 V20 Q0 0 20 0 Z',
  'bottom-right':
    'M20 0 H284 C284 12 290 18 302 18 C314 18 320 12 320 0 H320 Q340 0 340 20 V200 Q340 220 320 220 H20 Q0 220 0 200 V118 C12 118 18 112 18 100 C18 88 12 82 0 82 V20 Q0 0 20 0 Z',
}

export function QuickAccessCard({
  title,
  description,
  icon,
  variant = 'secondary',
  puzzleShape,
  className = '',
  type = 'button',
  ...buttonProps
}: QuickAccessCardProps) {
  const colors = variants[variant]

  return (
    <button
      type={type}
      className={`group relative z-0 isolate flex min-h-44 w-full flex-col items-center justify-center overflow-visible px-3 py-8 text-center text-text-heading transition-[transform,filter] duration-200 ease-out hover:z-20 hover:scale-[1.045] hover:brightness-110 active:scale-[0.97] active:brightness-95 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus motion-reduce:transform-none motion-reduce:transition-none sm:min-h-48 sm:px-5 ${className}`}
      {...buttonProps}
    >
      {/* SVG keeps the silhouette crisp at every responsive card size. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 340 240"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible"
      >
        <path
          d={puzzlePaths[puzzleShape]}
          fill={colors.fill}
          stroke="#9acbff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="transition-[fill,stroke] duration-200 group-hover:stroke-[#c0e0ff] motion-reduce:transition-none"
        />
      </svg>

      <span className="mb-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-primary/20 bg-[#0b2442]/70 text-brand-accent transition-[transform,background-color] duration-200 group-hover:scale-110 group-hover:bg-[#0b2e55] group-active:scale-95 motion-reduce:transition-none">
        {icon}
      </span>

      <span className="font-display text-base font-bold leading-tight sm:text-xl">{title}</span>
      <span className="mt-2 max-w-56 text-xs leading-relaxed text-text-muted sm:text-base">
        {description}
      </span>
    </button>
  )
}
