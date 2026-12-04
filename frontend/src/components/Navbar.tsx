export function Navbar() {
  return (
    <nav className="bg-slate-800 text-white border-b-4 border-slate-500">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <p className="h-12 w-12 rounded-full bg-slate-400"></p>
          <h2>Bowl Lock</h2>
        </div>

        <div className="flex items-center gap-6">
          <ul className="flex items-center gap-6">
            <li>Home</li>
            <li>About</li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
