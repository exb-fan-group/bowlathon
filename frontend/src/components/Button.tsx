import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'outline'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'border border-border-strong bg-gradient-to-r from-brand-primary to-[#2050a5] text-text-heading hover:brightness-110 active:brightness-95',
  secondary:
    'border border-border-default bg-gradient-to-r from-[#142239] to-[#0d192b] text-text-heading hover:border-border-focus hover:brightness-110 active:brightness-95',
  outline:
    'border border-border-default bg-transparent text-text-heading hover:bg-surface-hover hover:border-border-focus active:bg-surface',
}

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold transition duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
