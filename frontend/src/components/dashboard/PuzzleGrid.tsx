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

const tileFills: Record<PuzzleVariant, string> = {
  primary: '#1b477c',
  secondary: '#142943',
}

const tileHoverFills: Record<PuzzleVariant, string> = {
  primary: '#24578f',
  secondary: '#1b3655',
}

/**
 * Mobile geometry: four 200 × 200 pieces in a 440 × 440 viewBox.
 * The 20-unit gaps leave room for the tabs and sockets without clipping.
 */
const mobilePaths: Record<PuzzlePosition, string> = {
  'top-left':
    'M0 0 H200 V72 C212 72 218 82 218 100 C218 118 212 128 200 128 V200 H128 C128 212 118 218 100 218 C82 218 72 212 72 200 H0 Z',
  'top-right':
    'M0 0 H200 V200 H128 C128 182 118 182 100 182 C82 182 72 182 72 200 H0 V128 C18 128 18 118 18 100 C18 82 18 72 0 72 V0 Z',
  'bottom-left':
    'M0 0 H72 C72 18 82 18 100 18 C118 18 128 18 128 0 H200 V72 C182 72 182 82 182 100 C182 118 182 128 200 128 V200 H0 Z',
  'bottom-right':
    'M0 0 H72 C72 -18 82 -18 100 -18 C118 -18 128 -18 128 0 H200 V200 H0 V128 C-18 128 -18 118 -18 100 C-18 82 -18 72 0 72 V0 Z',
}

const mobileTransforms: Record<PuzzlePosition, string> = {
  'top-left': 'translate(10 10)',
  'top-right': 'translate(230 10)',
  'bottom-left': 'translate(10 230)',
  'bottom-right': 'translate(230 230)',
}

/**
 * Desktop geometry: four 620 × 250 bodies in a 1294 × 554 viewBox.
 *
 * The pieces sit 50 units apart. Tabs and sockets extend 32 units toward
 * their neighbors, leaving an intentional 18-unit visual gap.
 *
 * Complementary shared edges:
 * - TL right tab ↔ TR left socket
 * - TL bottom tab ↔ BL top socket
 * - TR bottom socket ↔ BR top tab
 * - BL right socket ↔ BR left tab
 *
 * Every edge is authored in the same SVG coordinate system. The paired
 * curves use the same 32-unit depth and 64-unit span, mirrored by direction.
 */
const desktopPaths: Record<PuzzlePosition, string> = {
  'top-left':
    'M0 0 H620 V93 C640 93 652 105 652 125 C652 145 640 157 620 157 V250 H342 C342 270 330 282 310 282 C290 282 278 270 278 250 H0 Z',
  'top-right':
    'M0 0 H620 V250 H342 C342 230 330 218 310 218 C290 218 278 230 278 250 H0 V157 C20 157 32 145 32 125 C32 105 20 93 0 93 V0 Z',
  'bottom-left':
    'M0 0 H278 C278 20 290 32 310 32 C330 32 342 20 342 0 H620 V93 C600 93 588 105 588 125 C588 145 600 157 620 157 V250 H0 Z',
  'bottom-right':
    'M0 0 H278 C278 -20 290 -32 310 -32 C330 -32 342 -20 342 0 H620 V250 H0 V157 C-20 157 -32 145 -32 125 C-32 105 -20 93 0 93 V0 Z',
}

const desktopTransforms: Record<PuzzlePosition, string> = {
  'top-left': 'translate(2 2)',
  'top-right': 'translate(672 2)',
  'bottom-left': 'translate(2 302)',
  'bottom-right': 'translate(672 302)',
}

const mobileContentBounds: Record<PuzzlePosition, string> = {
  'top-left': 'left-[2.27%] top-[2.27%]',
  'top-right': 'left-[52.27%] top-[2.27%]',
  'bottom-left': 'left-[2.27%] top-[52.27%]',
  'bottom-right': 'left-[52.27%] top-[52.27%]',
}

const desktopContentBounds: Record<PuzzlePosition, string> = {
  'top-left': 'xl:left-[0.15%] xl:top-[0.36%]',
  'top-right': 'xl:left-[51.93%] xl:top-[0.36%]',
  'bottom-left': 'xl:left-[0.15%] xl:top-[54.51%]',
  'bottom-right': 'xl:left-[51.93%] xl:top-[54.51%]',
}

export function PuzzleTile({ tile, onHover }: PuzzleTileProps) {
  return (
    <button
      type="button"
      aria-label={tile.ariaLabel ?? `${tile.title}: ${tile.description}`}
      onClick={tile.onClick}
      onPointerEnter={() => onHover(tile.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(tile.id)}
      onBlur={() => onHover(null)}
      className={`group absolute z-10 flex h-[45.45%] w-[45.45%] items-center justify-center bg-transparent px-3 text-center text-text-heading outline-none xl:h-[45.13%] xl:w-[47.91%] xl:px-5 ${mobileContentBounds[tile.position]} ${desktopContentBounds[tile.position]}`}
    >
      <span className="flex w-full max-w-[82%] flex-col items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none xl:max-w-[78%] xl:group-hover:-translate-y-1">
        <span className="mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-primary/20 bg-[#0b2442]/75 text-brand-accent transition-[transform,background-color] duration-200 group-hover:scale-105 group-hover:bg-[#0b2e55] group-active:scale-95 sm:mb-3 sm:h-11 sm:w-11 xl:mb-4 xl:h-14 xl:w-14 motion-reduce:transition-none">
          <span className="h-5 w-5 sm:h-6 sm:w-6 xl:h-7 xl:w-7">{tile.icon}</span>
        </span>
        <span className="font-display text-sm font-bold leading-tight sm:text-lg xl:text-2xl">
          {tile.title}
        </span>
        <span className="mt-1.5 max-w-full text-[11px] leading-snug text-text-muted sm:mt-2 sm:text-sm xl:mt-3 xl:text-base">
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

function PuzzleArtwork({
  tiles,
  hoveredId,
  paths,
  transforms,
  viewBox,
}: {
  tiles: PuzzleTileData[]
  hoveredId: string | null
  paths: Record<PuzzlePosition, string>
  transforms: Record<PuzzlePosition, string>
  viewBox: string
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {(Object.keys(paths) as PuzzlePosition[]).map((position) => {
        const tile = tiles.find((item) => item.position === position)
        if (!tile) return null

        const variant = tile.variant ?? 'secondary'
        const isHovered = hoveredId === tile.id

        return (
          <path
            key={position}
            d={paths[position]}
            transform={transforms[position]}
            fill={isHovered ? tileHoverFills[variant] : tileFills[variant]}
            stroke={isHovered ? '#c0e0ff' : '#9acbff'}
            strokeWidth={isHovered ? 2.8 : 2.2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="transition-[fill,stroke,filter] duration-200 ease-out motion-reduce:transition-none"
            style={
              isHovered
                ? { filter: 'drop-shadow(0 0 7px rgba(116, 184, 255, 0.34))' }
                : undefined
            }
          />
        )
      })}
    </svg>
  )
}

/**
 * Shared responsive grid:
 * - Phones/tablets: square 440 × 440 composition.
 * - Desktop: wide 1294 × 554 composition with a larger, deliberate seam gap.
 */
export function PuzzleGrid({ tiles, className = '' }: PuzzleGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <div
      className={`relative isolate mx-auto aspect-square w-full max-w-[440px] xl:aspect-[1294/554] xl:max-w-[1280px] ${className}`}
      role="group"
      aria-label="Dashboard quick access"
    >
      <div className="absolute inset-0 xl:hidden">
        <PuzzleArtwork
          tiles={tiles}
          hoveredId={hoveredId}
          paths={mobilePaths}
          transforms={mobileTransforms}
          viewBox="0 0 440 440"
        />
      </div>
      <div className="absolute inset-0 hidden xl:block">
        <PuzzleArtwork
          tiles={tiles}
          hoveredId={hoveredId}
          paths={desktopPaths}
          transforms={desktopTransforms}
          viewBox="0 0 1294 554"
        />
      </div>
      {tiles.map((tile) => (
        <PuzzleTile key={tile.id} tile={tile} onHover={setHoveredId} />
      ))}
    </div>
  )
}
