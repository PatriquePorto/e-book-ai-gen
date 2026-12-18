import { Link } from 'react-router-dom'

function LogoMark({ className = 'h-8 w-8', inverted = false }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        width="32"
        height="32"
        rx="9"
        fill={inverted ? '#F7F8FC' : '#5266B8'}
      />
      <path
        d="M8.4 10.9c2.2-1.05 4.5-1.05 7.2.2v10.8c-2.7-1.25-5-1.25-7.2-.2V10.9Z"
        fill={inverted ? '#5266B8' : '#FFFFFF'}
      />
      <path
        d="M16.4 11.1c2.7-1.25 5-1.25 7.2-.2v10.8c-2.2-1.05-4.5-1.05-7.2.2V11.1Z"
        fill={inverted ? '#3A4885' : '#DDEDE5'}
        fillOpacity={inverted ? '0.9' : '1'}
      />
      <path
        d="M16 11.2v10.6"
        stroke={inverted ? '#F7F8FC' : '#5266B8'}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  )
}

export default function Logo({ className = '', inverted = false, to = '/' }) {
  return (
    <Link
      to={to}
      aria-label="E-bookFlow — página inicial"
      className={`inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${className}`}
    >
      <LogoMark inverted={inverted} className="h-8 w-8 shrink-0" />
      <span
        className={`font-heading text-[15px] font-bold tracking-[-0.03em] ${
          inverted ? 'text-paper-50' : 'text-ink-950'
        }`}
      >
        E-bookFlow
      </span>
    </Link>
  )
}
