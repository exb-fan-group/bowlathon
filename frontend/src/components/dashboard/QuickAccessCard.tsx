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
    'M20 20 H340 V100 C352 100 358 106 358 118 C358 130 352 136 340 136 V240 H260 C260 252 254 258 242 258 C230 258 224 252 224 240 H20 Z',
  'top-right':
    'M20 20 H340 V240 H260 C260 252 254 258 242 258 C230 258 224 252 224 240 H20 V136 C8 136 2 130 2 118 C2 106 8 100 20 100 Z',
  'bottom-left':
    'M20 20 H224 C224 8 230 2 242 2 C254 2 260 8 260 20 H340 V100 C352 100 358 106 358 118 C358 130 352 136 340 136 V240 H20 Z',
  'bottom-right':
    'M20 20 H224 C224 8 230 2 242 2 C254 2 260 8 260 20 H340 V240 H20 V136 C8 136 2 130 2 118 C2 106 8 100 20 100 Z',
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
        viewBox="0 0 360 260"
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
