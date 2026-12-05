import { Link } from 'react-router'

export function Navbar() {
  return (
    <nav className="bg-brand-dark text-brand-light border-b-4 border-brand-accent">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        {/* yung title. Need ng talaga ng Logo?*/}
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-brand-cyan"></div>
          <h2 className="font-display text-xl font-bold">Bowl Lock</h2>
        </div>

        {/* navigation links. Should be dynamic? Home page at about page
            wala pa, WIP */}
        <div>
          <ul className="flex items-center gap-6">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/about">About</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
