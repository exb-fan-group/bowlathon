import { useState } from 'react'
import type { ReactNode } from 'react'

export type PuzzlePosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
export type PuzzleVariant = 'primary' | 'secondary'

export type PuzzleTileData = {
  id: string
  title: string
  description: string
  icon: ReactNode
  position: PuzzlePosition
  variant?: PuzzleVariant
  onClick?: () => void
  ariaLabel?: string
}

type PuzzleTileProps = {
  tile: PuzzleTileData
  onHover: (id: string | null) => void
}

/**
 * One shared 400 × 400 coordinate system describes the entire 2 × 2 puzzle.
 * Every neighboring edge uses the same physical curve in reverse traversal:
 *
 * TL right tab  ↔ TR left socket
 * TL bottom tab ↔ BL top socket
 * TR bottom socket ↔ BR top tab
 * BL right socket ↔ BR left tab
 *
 * Tile paths are fill-only. The perimeter and all four shared seams are
 * stroked exactly once by the overlay paths below, avoiding doubled borders.
 */
const tilePaths: Record<PuzzlePosition, string> = {
  'top-left': [
    'M0 0 H200 V72',
    'C212 72 218 82 218 100 C218 118 212 128 200 128',
    'V200 H128',
    'C128 212 118 218 100 218 C82 218 72 212 72 200',
    'H0 Z',
  ].join(' '),
  'top-right': [
    'M200 0 H400 V200 H328',
    'C328 188 318 182 300 182 C282 182 272 188 272 200',
    'H200 V128',
    'C212 128 218 118 218 100 C218 82 212 72 200 72',
    'V0 Z',
  ].join(' '),
  'bottom-left': [
    'M0 200 H72',
    'C72 212 82 218 100 218 C118 218 128 212 128 200',
    'H200 V272',
    'C188 272 182 282 182 300 C182 318 188 328 200 328',
    'V400 H0 Z',
  ].join(' '),
  'bottom-right': [
    'M200 200 H272',
    'C272 188 282 182 300 182 C318 182 328 188 328 200',
    'H400 V400 H200 V328',
    'C188 328 182 318 182 300 C182 282 188 272 200 272',
    'V200 Z',
  ].join(' '),
}

const tileFills: Record<PuzzleVariant, string> = {
  primary: '#1b477c',
  secondary: '#142943',
}

const tileHoverFills: Record<PuzzleVariant, string> = {
  primary: '#24578f',
  secondary: '#1b3655',
}

const tileBounds: Record<PuzzlePosition, string> = {
  'top-left': 'left-0 top-0',
  'top-right': 'left-1/2 top-0',
  'bottom-left': 'left-0 top-1/2',
  'bottom-right': 'left-1/2 top-1/2',
}

export function PuzzleTile({ tile, onHover }: PuzzleTileProps) {
  const variant = tile.variant ?? 'secondary'

  return (
    <button
      type="button"
      aria-label={tile.ariaLabel ?? `${tile.title}: ${tile.description}`}
      onClick={tile.onClick}
      onPointerEnter={() => onHover(tile.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(tile.id)}
      onBlur={() => onHover(null)}
      className={`group absolute z-10 flex h-1/2 w-1/2 items-center justify-center bg-transparent text-center text-text-heading outline-none ${tileBounds[tile.position]}`}
    >
      <span className="flex w-full max-w-[76%] -translate-y-0 flex-col items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none">
        <span className="mb-2.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-primary/20 bg-[#0b2442]/75 text-brand-accent transition-[transform,background-color] duration-200 group-hover:scale-105 group-hover:bg-[#0b2e55] group-active:scale-95 sm:mb-3 sm:h-11 sm:w-11 motion-reduce:transition-none">
          <span className="h-5 w-5 sm:h-6 sm:w-6">{tile.icon}</span>
        </span>
        <span className="font-display text-sm font-bold leading-tight sm:text-lg lg:text-xl">
          {tile.title}
        </span>
        <span className="mt-1.5 max-w-full text-[11px] leading-snug text-text-muted sm:mt-2 sm:text-sm lg:text-base">
          {tile.description}
        </span>
      </span>
    </button>
  )
}

type PuzzleGridProps = {
  tiles: PuzzleTileData[]
  className?: string
}

/**
 * Responsive, accessible 2 × 2 jigsaw grid.
 *
 * The SVG owns all geometry; HTML buttons are transparent interaction/content
 * layers. Hover effects brighten/glow the matching SVG fill without scaling
 * the silhouette, so shared seams remain registered at every viewport size.
 */
export function PuzzleGrid({ tiles, className = '' }: PuzzleGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <div
      className={`relative isolate mx-auto w-full aspect-[8/9] lg:aspect-[15/8] ${className}`}
      aria-label="Dashboard quick access"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        {(Object.keys(tilePaths) as PuzzlePosition[]).map((position) => {
          const tile = tiles.find((item) => item.position === position)
          if (!tile) return null
          const variant = tile.variant ?? 'secondary'
          const isHovered = hoveredId === tile.id

          return (
            <path
              key={position}
              d={tilePaths[position]}
              fill={isHovered ? tileHoverFills[variant] : tileFills[variant]}
              className="transition-[fill,filter] duration-200 ease-out motion-reduce:transition-none"
              style={isHovered ? { filter: 'drop-shadow(0 0 7px rgba(116, 184, 255, 0.34))' } : undefined}
            />
          )
        })}

        {/* Single-stroke perimeter and internal seams. */}
        <path
          d="M0 0 H400 V400 H0 Z"
          fill="none"
          stroke={hoveredId ? "#c0e0ff" : "#9acbff"}
          strokeWidth={hoveredId ? 2.3 : 2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={[
            'M200 0 V72 C212 72 218 82 218 100 C218 118 212 128 200 128 V200',
            'M200 200 V272 C188 272 182 282 182 300 C182 318 188 328 200 328 V400',
            'M0 200 H72 C72 212 82 218 100 218 C118 218 128 212 128 200 H200',
            'M200 200 H272 C272 188 282 182 300 182 C318 182 328 188 328 200 H400',
          ].join(' ')}
          fill="none"
          stroke={hoveredId ? "#c0e0ff" : "#9acbff"}
          strokeWidth={hoveredId ? 2.3 : 2}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="transition-[stroke,filter] duration-200 motion-reduce:transition-none"
          style={hoveredId ? { filter: "drop-shadow(0 0 5px rgba(116, 184, 255, 0.3))" } : undefined}
        />
      </svg>

      {tiles.map((tile) => (
        <PuzzleTile
          key={tile.id}
          tile={tile}
          onHover={setHoveredId}
        />
      ))}
    </div>
  )
}
