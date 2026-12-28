import type { ButtonHTMLAttributes, ReactNode } from 'react'

type QuickAccessCardProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  title: string
  description: string
  icon: ReactNode
  variant?: 'primary' | 'secondary'
  /**
   * Rotates the puzzle outline so neighboring cards can interlock visually.
   * Keep the same card markup and vary only its orientation in the grid.
   */
  puzzleOrientation?: 'right' | 'left'
}

const variants = {
  primary: {
    fill: '#1b477c',
    hover: '#22558f',
  },
  secondary: {
    fill: '#142943',
    hover: '#1b3553',
  },
}

export function QuickAccessCard({
  title,
  description,
  icon,
  variant = 'secondary',
  puzzleOrientation = 'right',
  className = '',
  type = 'button',
  ...buttonProps
}: QuickAccessCardProps) {
  const colors = variants[variant]

  return (
    <button
      type={type}
      className={`group relative isolate flex min-h-44 w-full flex-col items-center justify-center overflow-visible px-7 py-8 text-center text-text-heading transition duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus motion-reduce:transition-none sm:min-h-48 sm:px-8 ${className}`}
      {...buttonProps}
    >
      {/* SVG draws the puzzle silhouette and border without relying on an image asset. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 220"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 -z-10 h-full w-full transition-colors duration-200 motion-reduce:transition-none ${puzzleOrientation === 'left' ? 'scale-x-[-1]' : ''}`}
      >
        <path
          d="M16 2H304C312 2 318 8 318 16V82C306 82 300 88 300 98C300 108 306 114 318 114V204C318 212 312 218 304 218H190C190 206 184 200 174 200C164 200 158 206 158 218H16C8 218 2 212 2 204V16C2 8 8 2 16 2Z"
          fill={colors.fill}
          stroke="#9acbff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="transition-[fill,stroke] duration-200 group-hover:stroke-[#c0e0ff] motion-reduce:transition-none"
        />
      </svg>

      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-brand-primary/20 bg-[#0b2442]/70 text-brand-accent transition duration-200 group-hover:scale-105 group-hover:bg-[#0b2e55] motion-reduce:transition-none">
        {icon}
      </span>

      <span className="font-display text-lg font-bold leading-tight sm:text-xl">{title}</span>
      <span className="mt-2 max-w-56 text-sm leading-relaxed text-text-muted sm:text-base">
        {description}
      </span>
    </button>
  )
}
