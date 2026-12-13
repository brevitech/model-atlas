// Placeholder Brevitech mark. Replace with the official SVG logo (public/brand/brevitech.svg) when supplied.
export function BrevitechLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-ink-300 ${className}`} title="Brevitech (placeholder logo)">
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path d="M5 3h8a5 5 0 0 1 2.9 9.1A5 5 0 0 1 13 21H5z" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M9 7v10" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="text-xs font-semibold tracking-[0.2em] uppercase">Brevitech</span>
    </span>
  )
}

export function AtlasMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="am" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.6" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="17" fill="none" stroke="url(#am)" strokeWidth="2" />
      <ellipse cx="20" cy="20" rx="17" ry="7" fill="none" stroke="url(#am)" strokeWidth="1.2" opacity="0.7" />
      <ellipse cx="20" cy="20" rx="7" ry="17" fill="none" stroke="url(#am)" strokeWidth="1.2" opacity="0.7" />
      <circle cx="20" cy="20" r="3.2" fill="#22d3ee" />
    </svg>
  )
}
