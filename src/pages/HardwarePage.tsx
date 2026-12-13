import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { fxTable, hardware, HARDWARE_CATEGORIES, modelById, models, prices, quantById } from '../data'
import { bestFit, statusRank, type CompatStatus } from '../engine/compatibility'
import { summarise } from '../engine/pricing'
import { formatMoney } from '../engine/currency'
import { runtimeBackends } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { HardwareCard } from '../components/Cards'
import { EmptyState, PageHeader, SelectField, StatusBadge } from '../components/ui'
import type { HardwareCategory } from '../types'

const MEM = [0, 12, 16, 24, 48, 80, 128, 500]

export default function HardwarePage() {
  const [sp, setSp] = useSearchParams()
  const { market, currency, workload } = useSettings()
  const [showFilters, setShowFilters] = useState(false)
  const cat = (sp.get('category') ?? 'all') as HardwareCategory | 'all'
  const maker = sp.get('maker') ?? 'all'
  const minMem = Number(sp.get('mem') ?? 0)
  const maxPrice = Number(sp.get('price') ?? 0)
  const modelId = sp.get('model') ?? ''
  const minCompat = (sp.get('compat') ?? 'limited') as CompatStatus
  const sort = sp.get('sort') ?? 'memory'
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v && v !== 'all' && v !== '0') n.set(k, v); else n.delete(k); setSp(n, { replace: true }) }
  const makers = [...new Set(hardware.map((h) => h.manufacturer.split(' ')[0]))].sort()

  const list = useMemo(() => {
    const m = modelId ? modelById.get(modelId) : undefined
    return hardware
      .filter((h) => cat === 'all' || h.category === cat)
      .filter((h) => maker === 'all' || h.manufacturer.startsWith(maker))
      .filter((h) => h.memoryGB * h.deviceCount >= minMem)
      .map((h) => ({ h, price: summarise(h.id, market, currency, prices, fxTable), fit: m ? bestFit(m, m.quantisations.map((q) => quantById.get(q)!), h, workload, runtimeBackends) : undefined }))
      .filter((x) => !maxPrice || (x.price.representative !== undefined && x.price.representative <= maxPrice))
      .filter((x) => !x.fit || statusRank(x.fit.r.status) <= statusRank(minCompat))
      .sort((a, b) => sort === 'price'
        ? (a.price.representative ?? Infinity) - (b.price.representative ?? Infinity)
        : sort === 'bandwidth' ? b.h.bandwidthGBs - a.h.bandwidthGBs
        : b.h.memoryGB * b.h.deviceCount - a.h.memoryGB * a.h.deviceCount)
  }, [cat, maker, minMem, maxPrice, modelId, minCompat, sort, market, currency, workload])

  const priceSteps = [0, 50000, 100000, 250000, 500000, 1000000, 5000000].map((inr) => Math.round((inr / fxTable.rates.INR) * fxTable.rates[currency]))

  return (
    <>
      <PageHeader title="Explore Hardware" subtitle="GPUs, Apple Silicon, CPUs, workstations, servers and racks. Specs from manufacturer pages; derived configurations are labelled." />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="scroll-x -mx-4 flex gap-2 px-4 pb-3 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" className="chip" aria-pressed={cat === 'all'} onClick={() => set('category', 'all')}>All</button>
          {Object.entries(HARDWARE_CATEGORIES).map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={cat === k} onClick={() => set('category', k)}>{l}</button>)}
        </div>
        <button type="button" className="btn btn-ghost w-full sm:hidden" aria-expanded={showFilters} onClick={() => setShowFilters((s) => !s)}><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />Filters & sort</button>
        <div className={`${showFilters ? 'grid' : 'hidden'} mt-3 grid-cols-1 gap-3 sm:grid sm:grid-cols-3 lg:grid-cols-6`}>
          <SelectField label="Manufacturer" value={maker} onChange={(v) => set('maker', v)} options={[{ value: 'all', label: 'Any' }, ...makers.map((m) => ({ value: m, label: m }))]} />
          <SelectField label="Min memory" value={String(minMem)} onChange={(v) => set('mem', v)} options={MEM.map((g) => ({ value: String(g), label: g ? `≥ ${g} GB` : 'Any' }))} />
          <SelectField label={`Max price (${currency})`} value={String(maxPrice)} onChange={(v) => set('price', v)} options={priceSteps.map((p) => ({ value: String(p), label: p ? `≤ ${formatMoney(p, currency, { compact: true })}` : 'Any' }))} />
          <SelectField label="Runs model" value={modelId || 'all'} onChange={(v) => set('model', v)} options={[{ value: 'all', label: 'Any model' }, ...models.map((m) => ({ value: m.id, label: m.name }))]} />
          <SelectField label="Compatibility" value={minCompat} onChange={(v) => set('compat', v)} options={[
            { value: 'compatible', label: 'Compatible only' }, { value: 'limited', label: '+ with limitations' }, { value: 'needs-more', label: '+ needs more memory' }, { value: 'not-recommended', label: 'Show all' },
          ]} />
          <SelectField label="Sort by" value={sort} onChange={(v) => set('sort', v)} options={[{ value: 'memory', label: 'Memory' }, { value: 'bandwidth', label: 'Bandwidth' }, { value: 'price', label: 'Price (low → high)' }]} />
        </div>
        <p className="mt-4 mb-3 text-sm text-ink-400" aria-live="polite">{list.length} configuration{list.length === 1 ? '' : 's'}{maxPrice ? ' · items without a price are hidden by the price filter' : ''}</p>
        {list.length === 0 ? <EmptyState title="No hardware matches">Relax the memory, price or compatibility filters.</EmptyState> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map(({ h, fit }) => (
              <HardwareCard key={h.id} hw={h} extra={fit && <div className="flex items-center justify-between gap-2"><StatusBadge status={fit.r.status} /><span className="text-[11px] text-ink-300">{fit.q.label}</span></div>} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
