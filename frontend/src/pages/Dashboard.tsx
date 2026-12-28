export function Dashboard() {
  return (
    <section aria-labelledby="dashboard-title">
      <p className="text-xs font-bold tracking-[0.2em] text-brand-accent uppercase">
        Player Hub
      </p>
      <h1 id="dashboard-title" className="mt-2 text-4xl sm:text-5xl">
        Dashboard
      </h1>
      <p className="mt-3 text-base text-text-muted sm:text-lg">
        Start a session or jump back into play.
      </p>
    </section>
  )
}
