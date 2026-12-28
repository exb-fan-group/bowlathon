import { Link } from 'react-router'

/** Bowling ball and name, linking to the landing page. */
export function Brand() {
  return (
    <Link
      to="/"
      aria-label="Bowl Lock home"
      className="group flex min-h-11 items-center gap-2 rounded-control"
    >
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="size-6 transition-transform duration-200 group-hover:rotate-12 motion-reduce:transition-none lg:size-7"
      >
        <circle cx="24" cy="24" r="21" fill="#4FACE5" />
        <circle cx="17" cy="16" r="3" fill="#353A4C" />
        <circle cx="27" cy="13" r="3" fill="#353A4C" />
        <circle cx="23" cy="24" r="3" fill="#353A4C" />
      </svg>
      <span className="heading-gradient font-display text-[0.9375rem] font-semibold whitespace-nowrap lg:text-lg">
        Bowl Lock
      </span>
    </Link>
  )
}
