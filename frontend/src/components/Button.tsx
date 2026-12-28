import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'

type ButtonVariant = 'primary' | 'secondary'

const baseClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-5 text-[0.9375rem] font-semibold text-text-heading transition duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none'

const variants: Record<ButtonVariant, string> = {
  primary: 'border-border-strong bg-brand-primary hover:bg-brand-primary-hover',
  secondary: 'border-border-default bg-surface hover:border-border-focus hover:bg-surface-hover',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${baseClass} disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

/** A link that looks like a button. */
export function ButtonLink({
  variant = 'primary',
  className = '',
  ...props
}: LinkProps & { variant?: ButtonVariant }) {
  return <Link className={`${baseClass} ${variants[variant]} ${className}`} {...props} />
}
