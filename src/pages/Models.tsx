import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { hardware, hardwareById, models, MODEL_CATEGORIES, quantisations, quantById } from '../data'
import { bestFit, statusRank, type CompatStatus } from '../engine/compatibility'
import { runtimeBackends } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { ModelCard } from '../components/Cards'
import { EmptyState, PageHeader, SelectField, StatusBadge } from '../components/ui'
import type { ModelCategory } from '../types'

const SIZE_BUCKETS = [
  { v: 'all', label: 'Any size', test: () => true },
  { v: 'xs', label: '< 2B', test: (b: number) => b < 2 },
  { v: 's', label: '2–10B', test: (b: number) => b >= 2 && b < 10 },
  { v: 'm', label: '10–40B', test: (b: number) => b >= 10 && b < 40 },
  { v: 'l', label: '40–150B', test: (b: number) => b >= 40 && b < 150 },
  { v: 'xl', label: '150B+', test: (b: number) => b >= 150 },
]

export default function Models() {
  const [sp, setSp] = useSearchParams()
  const { workload } = useSettings()
  const [showFilters, setShowFilters] = useState(false)
  const cat = (sp.get('category') ?? 'all') as ModelCategory | 'all'
  const size = sp.get('size') ?? 'all'
  const quant = sp.get('quant') ?? 'all'
  const hwId = sp.get('hw') ?? ''
  const minCompat = (sp.get('compat') ?? 'limited') as CompatStatus
  const q = (sp.get('q') ?? '').toLowerCase()
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v && v !== 'all') n.set(k, v); else n.delete(k); setSp(n, { replace: true }) }

  const list = useMemo(() => {
    const hw = hwId ? hardwareById.get(hwId) : undefined
    return models
      .filter((m) => cat === 'all' || m.category === cat)
      .filter((m) => SIZE_BUCKETS.find((b) => b.v === size)!.test(m.paramsB))
      .filter((m) => quant === 'all' || m.quantisations.includes(quant))
      .filter((m) => !q || `${m.name} ${m.developer} ${m.architecture}`.toLowerCase().includes(q))
      .map((m) => {
        if (!hw) return { m, fit: undefined }
        const qs = (quant === 'all' ? m.quantisations : [quant]).map((id) => quantById.get(id)!).filter(Boolean)
        return { m, fit: bestFit(m, qs, hw, workload, runtimeBackends) }
      })
      .filter((x) => !x.fit || statusRank(x.fit.r.status) <= statusRank(minCompat))
  }, [cat, size, quant, q, hwId, minCompat, workload])

  return (
    <>
      <PageHeader title="Explore Models" subtitle="Open-weight models across text, vision, speech, embedding, image and video. Specs from public model cards." />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="scroll-x -mx-4 flex gap-2 px-4 pb-3 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" className="chip" aria-pressed={cat === 'all'} onClick={() => set('category', 'all')}>All</button>
          {Object.entries(MODEL_CATEGORIES).map(([k, l]) => (
            <button key={k} type="button" className="chip" aria-pressed={cat === k} onClick={() => set('category', k)}>{l}</button>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="block flex-1"><span className="label mb-1 block">Search</span>
            <input className="field" type="search" placeholder="Name, developer, architecture…" value={sp.get('q') ?? ''} onChange={(e) => set('q', e.target.value)} />
          </label>
          <button type="button" className="btn btn-ghost sm:hidden" aria-expanded={showFilters} onClick={() => setShowFilters((s) => !s)}><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />Filters</button>
        </div>
        <div className={`${showFilters ? 'grid' : 'hidden'} mt-3 grid-cols-1 gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4`}>
          <SelectField label="Parameter count" value={size} onChange={(v) => set('size', v)} options={SIZE_BUCKETS.map((b) => ({ value: b.v, label: b.label }))} />
          <SelectField label="Quantisation" value={quant} onChange={(v) => set('quant', v)} options={[{ value: 'all', label: 'Any' }, ...quantisations.map((x) => ({ value: x.id, label: x.label }))]} />
          <SelectField label="Runs on hardware" value={hwId || 'all'} onChange={(v) => set('hw', v)} options={[{ value: 'all', label: 'Any hardware' }, ...hardware.map((h) => ({ value: h.id, label: h.name }))]} />
          <SelectField label="Compatibility" value={minCompat} onChange={(v) => set('compat', v)} options={[
            { value: 'compatible', label: 'Compatible only' }, { value: 'limited', label: '+ with limitations' }, { value: 'needs-more', label: '+ needs more memory' }, { value: 'not-recommended', label: 'Show all' },
          ]} />
        </div>
        <p className="mt-4 mb-3 text-sm text-ink-400" aria-live="polite">{list.length} model{list.length === 1 ? '' : 's'}{hwId ? ` · best quantisation on ${hardwareById.get(hwId)?.name}` : ''}</p>
        {list.length === 0 ? (
          <EmptyState title="No models match these filters">Try widening the size, quantisation or compatibility filter.</EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map(({ m, fit }) => (
              <ModelCard key={m.id} model={m} extra={fit && (
                <div className="flex items-center justify-between gap-2 border-t border-ink-700 pt-3"><StatusBadge status={fit.r.status} /><span className="text-[11px] text-ink-300">{fit.q.label}</span></div>
              )} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
