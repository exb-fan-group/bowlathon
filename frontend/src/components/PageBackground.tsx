/** Puzzle seams with a blue glow, fixed behind the page. The parent needs `isolate`. */
export function PageBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-page">
      <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(21_62_121/0.55),rgb(11_29_61/0.34)_56%,transparent)]" />
      <div className="absolute inset-0 bg-[url('/images/puzzle-background.svg')] bg-[length:auto_max(1131px,100%)] bg-repeat-x" />
      <div className="absolute inset-0 bg-linear-to-b from-page/10 via-page/25 via-64% to-page" />
    </div>
  )
}
