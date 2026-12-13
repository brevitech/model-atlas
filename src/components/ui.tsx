import type { ReactNode } from 'react'
import { AlertTriangle, ExternalLink, FlaskConical, Info } from 'lucide-react'
import { STATUS_LABEL, type CompatStatus } from '../engine/compatibility'

export function Section({ title, eyebrow, action, children, id }: { title: ReactNode; eyebrow?: string; action?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && <p className="label mb-1 text-cyan-glow/80">{eyebrow}</p>}
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="mx-auto w-full max-w-7xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-4xl"><span className="glow-text">{title}</span></h1>
      {subtitle && <p className="mt-2 max-w-3xl text-sm text-ink-300 sm:text-base">{subtitle}</p>}
      {children}
    </header>
  )
}

const STATUS_STYLE: Record<CompatStatus, string> = {
  compatible: 'text-ok border-ok/40 bg-ok/10',
  limited: 'text-warn border-warn/40 bg-warn/10',
  'needs-more': 'text-more border-more/40 bg-more/10',
  'not-recommended': 'text-bad border-bad/40 bg-bad/10',
}
export const STATUS_DOT: Record<CompatStatus, string> = {
  compatible: 'bg-ok', limited: 'bg-warn', 'needs-more': 'bg-more', 'not-recommended': 'bg-bad',
}

export function StatusBadge({ status, short }: { status: CompatStatus; short?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
      {short ? STATUS_LABEL[status].split(' ')[0] : STATUS_LABEL[status]}
    </span>
  )
}

export function EstimateTag({ children = 'Estimate' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-violet-accent/40 bg-violet-accent/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-violet-300 uppercase">
      <FlaskConical className="h-3 w-3" aria-hidden="true" /> {children}
    </span>
  )
}

export function SampleTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-warn/40 bg-warn/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-warn uppercase">
      Sample data
    </span>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warn'; children: ReactNode }) {
  const Icon = tone === 'warn' ? AlertTriangle : Info
  return (
    <div role="note" className={`flex gap-2.5 rounded-xl border p-3 text-xs leading-relaxed sm:text-sm ${tone === 'warn' ? 'border-warn/30 bg-warn/5 text-amber-100' : 'border-electric/30 bg-electric/5 text-ink-200'}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone === 'warn' ? 'text-warn' : 'text-electric'}`} aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-glow hover:underline">
      {children} <ExternalLink className="h-3 w-3" aria-hidden="true" />
      <span className="sr-only">(opens in new tab)</span>
    </a>
  )
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="label">{label}</p>
      <p className="num mt-0.5 text-base font-semibold break-words text-ink-100 sm:text-lg">{value}</p>
      {sub && <p className="text-xs text-ink-400">{sub}</p>}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card grid place-items-center gap-2 p-10 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="max-w-md text-sm text-ink-300">{children}</div>}
    </div>
  )
}

export function Bar({ value, max, className = 'bg-cyan-glow' }: { value: number; max: number; className?: string }) {
  const pct = Math.max(2, Math.min(100, (value / max) * 100))
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700" aria-hidden="true">
      <div className={`h-full rounded-full ${className}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function SelectField<T extends string>({ label, value, onChange, options, className = '' }: {
  label: string; value: T; onChange(v: T): void; options: { value: T; label: string; disabled?: boolean }[]; className?: string
}) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="label mb-1 block">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
      </select>
    </label>
  )
}
