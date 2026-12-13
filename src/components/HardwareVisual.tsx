import type { Hardware } from '../types'

/**
 * Static schematic illustration used when no licensed product photo exists.
 * It is deliberately generic and labelled so it is never mistaken for product photography.
 */
export function HardwareVisual({ hw, className = '', showLabel = true }: { hw: Hardware; className?: string; showLabel?: boolean }) {
  if (hw.image) {
    return (
      <figure className={className}>
        <img src={hw.image.src} alt={hw.name} loading="lazy" decoding="async" className="h-full w-full object-contain" />
        <figcaption className="sr-only">{hw.image.credit} — {hw.image.licence}</figcaption>
      </figure>
    )
  }
  const kind = hw.model3d ?? 'gpu'
  const accent = hw.manufacturer.startsWith('AMD') ? '#f87171' : hw.manufacturer === 'Intel' ? '#60a5fa' : hw.manufacturer === 'Apple' ? '#e5e7eb' : '#22d3ee'
  return (
    <div className={`relative grid place-items-center overflow-hidden rounded-xl bg-ink-900 grid-bg ${className}`}>
      <svg viewBox="0 0 200 120" className="h-full w-full p-3" role="img" aria-label={`Schematic illustration of ${hw.name}`}>
        <defs>
          <linearGradient id={`g-${hw.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1e2531" />
            <stop offset="1" stopColor="#0b0e13" />
          </linearGradient>
        </defs>
        {kind === 'gpu' && (
          <g>
            <rect x="20" y="30" width="160" height="55" rx="8" fill={`url(#g-${hw.id})`} stroke="#3a4558" />
            {[55, 100, 145].map((cx) => (
              <g key={cx}><circle cx={cx} cy="57" r="19" fill="#0b0e13" stroke="#3a4558" /><circle cx={cx} cy="57" r="5" fill={accent} opacity=".8" /></g>
            ))}
            <rect x="20" y="85" width="80" height="6" fill="#c9a227" opacity=".7" />
            <rect x="20" y="82" width="160" height="2" fill={accent} opacity=".7" />
          </g>
        )}
        {kind === 'chip' && (
          <g>
            <rect x="55" y="15" width="90" height="90" rx="6" fill={`url(#g-${hw.id})`} stroke="#3a4558" />
            <rect x="75" y="35" width="50" height="50" rx="3" fill="#151a23" stroke={accent} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={62 + i * 20} y="22" width="12" height="8" fill={accent} opacity=".5" />)}
            {[0, 1, 2, 3].map((i) => <rect key={i} x={62 + i * 20} y="90" width="12" height="8" fill={accent} opacity=".5" />)}
          </g>
        )}
        {kind === 'compact' && (
          <g>
            <rect x="50" y="35" width="100" height="55" rx="12" fill={`url(#g-${hw.id})`} stroke="#3a4558" />
            <circle cx="140" cy="80" r="2" fill={accent} />
            <rect x="70" y="92" width="60" height="3" rx="1.5" fill="#3a4558" />
          </g>
        )}
        {kind === 'workstation' && (
          <g>
            <rect x="65" y="8" width="70" height="104" rx="6" fill={`url(#g-${hw.id})`} stroke="#3a4558" />
            {[0, 1, 2, 3].map((i) => <rect key={i} x="75" y={22 + i * 20} width="50" height="12" rx="2" fill="#151a23" stroke={accent} strokeOpacity=".6" />)}
          </g>
        )}
        {kind === 'server' && (
          <g>
            <rect x="15" y="40" width="170" height="40" rx="4" fill={`url(#g-${hw.id})`} stroke="#3a4558" />
            {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={24 + i * 20} y="48" width="14" height="24" rx="2" fill="#151a23" stroke={accent} strokeOpacity=".6" />)}
          </g>
        )}
        {kind === 'rack' && (
          <g>
            <rect x="60" y="4" width="80" height="112" rx="4" fill={`url(#g-${hw.id})`} stroke="#3a4558" />
            {Array.from({ length: 4 }).map((_, i) => <rect key={i} x="66" y={12 + i * 26} width="68" height="20" rx="2" fill="#151a23" stroke={accent} strokeOpacity=".6" />)}
          </g>
        )}
      </svg>
      {showLabel && <span className="absolute right-2 bottom-1.5 text-[9px] tracking-wider text-ink-400 uppercase">Schematic · not product photo</span>}
    </div>
  )
}
