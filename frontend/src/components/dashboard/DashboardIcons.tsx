import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const iconProps: IconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'h-full w-full',
}

export function PlusIcon(props: IconProps) {
  return <svg {...iconProps} {...props}><path d="M12 5v14M5 12h14" /></svg>
}

export function JoinIcon(props: IconProps) {
  return <svg {...iconProps} {...props}><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5" /><path d="M10 17l5-5-5-5M15 12H3" /></svg>
}

export function CrewsIcon(props: IconProps) {
  return <svg {...iconProps} {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
}

export function SettingsIcon(props: IconProps) {
  return <svg {...iconProps} {...props}><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a7.8 7.8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a7.8 7.8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7.4 7.4 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a7.8 7.8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a7.8 7.8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7.4 7.4 0 0 1 0 1.8Z" transform="translate(-1 -1)" /></svg>
}

export function HomeIcon(props: IconProps) {
  return <svg {...iconProps} {...props}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></svg>
}

export function SessionsIcon(props: IconProps) {
  return <svg {...iconProps} {...props}><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4.5h6V3H9zM9 11h6M9 15h6" /></svg>
}
