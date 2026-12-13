import { useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Cpu, Search, Sparkles } from 'lucide-react'
import { search } from '../lib/search'

export function SearchBox({ placeholder = 'Search models and hardware…', scope, autoFocus, onDone }: { placeholder?: string; scope?: 'model' | 'hardware'; autoFocus?: boolean; onDone?: () => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const id = useId()
  const hits = useMemo(() => search(q, 20).filter((h) => !scope || h.type === scope).slice(0, 8), [q, scope])
  const go = (href: string) => { nav(href); setQ(''); onDone?.() }
  return (
    <div className="relative w-full">
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
      <input
        id={id} type="search" autoComplete="off" autoFocus={autoFocus} value={q} placeholder={placeholder}
        className="field pl-9" role="combobox" aria-expanded={hits.length > 0} aria-controls={`${id}-list`}
        aria-activedescendant={hits[active] ? `${id}-${active}` : undefined}
        onChange={(e) => { setQ(e.target.value); setActive(0) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
          if (e.key === 'Enter' && hits[active]) go(hits[active].href)
          if (e.key === 'Escape') { setQ(''); onDone?.() }
        }}
      />
      {q && (
        <ul id={`${id}-list`} role="listbox" className="card absolute z-40 mt-2 max-h-[60vh] w-full overflow-auto p-1.5 text-left">
          {hits.length === 0 && <li className="p-3 text-sm text-ink-400">No matches for “{q}”.</li>}
          {hits.map((h, i) => (
            <li key={`${h.type}-${h.id}`} id={`${id}-${i}`} role="option" aria-selected={i === active}>
              <button type="button" onMouseEnter={() => setActive(i)} onClick={() => go(h.href)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${i === active ? 'bg-ink-700' : ''}`}>
                {h.type === 'model' ? <Sparkles className="h-4 w-4 shrink-0 text-violet-accent" aria-hidden="true" /> : <Cpu className="h-4 w-4 shrink-0 text-cyan-glow" aria-hidden="true" />}
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{h.title}</span><span className="block truncate text-xs text-ink-400">{h.subtitle}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
