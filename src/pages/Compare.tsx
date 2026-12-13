import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
import { fxTable, hardware, hardwareById, modelById, prices, quantById } from '../data'
import { bestFit, evaluate } from '../engine/compatibility'
import { formatMoney } from '../engine/currency'
import { summarise } from '../engine/pricing'
import { fmtGB, runtimeBackends } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { HardwareVisual } from '../components/HardwareVisual'
import { Bar, EmptyState, EstimateTag, Notice, PageHeader, SampleTag, StatusBadge } from '../components/ui'

const MAX = 4
const REF_MODELS = ['llama-3.1-8b', 'qwen3-30b-a3b', 'gemma-3-27b', 'llama-3.3-70b', 'gpt-oss-120b', 'deepseek-r1', 'flux.1-dev', 'wan2.1-t2v-14b']
const PERF_REF = { model: 'llama-3.1-8b', quant: 'gguf-q4_k_m' }

export default function Compare() {
  const [sp, setSp] = useSearchParams()
  const { market, currency, workload } = useSettings()
  const ids = (sp.get('ids') ?? 'rtx-4090,rtx-5090,mac-studio-m3-ultra-96,dgx-spark').split(',').filter((i) => hardwareById.has(i)).slice(0, MAX)
  const setIds = (xs: string[]) => setSp({ ids: xs.join(',') }, { replace: true })
  const items = useMemo(() => ids.map((id) => {
    const h = hardwareById.get(id)!
    const price = summarise(id, market, currency, prices, fxTable)
    const perfRaw = evaluate(modelById.get(PERF_REF.model)!, quantById.get(PERF_REF.quant)!, h, workload, runtimeBackends)
    const perf = { ...perfRaw, estTokensPerSec: perfRaw.status === 'compatible' || perfRaw.status === 'limited' ? perfRaw.estTokensPerSec : undefined }
    return { h, price, perf, totalMem: h.memoryGB * h.deviceCount }
  }), [ids, market, currency, workload])

  const maxMem = Math.max(1, ...items.map((i) => i.totalMem))
  const maxBw = Math.max(1, ...items.map((i) => i.h.bandwidthGBs))
  const maxPow = Math.max(1, ...items.map((i) => i.h.powerW))
  const maxPrice = Math.max(1, ...items.map((i) => i.price.representative ?? 0))
  const maxTok = Math.max(1, ...items.map((i) => i.perf.estTokensPerSec ?? 0))

  const rows: [string, (i: (typeof items)[number]) => React.ReactNode][] = [
    ['Manufacturer', (i) => i.h.manufacturer],
    ['Memory', (i) => `${fmtGB(i.totalMem)}${i.h.deviceCount > 1 ? ` (${i.h.deviceCount}×${i.h.memoryGB})` : ''} ${i.h.memoryType ?? ''}`],
    ['Memory kind', (i) => i.h.memoryKind],
    ['Bandwidth / device', (i) => `${i.h.bandwidthGBs.toLocaleString()} GB/s`],
    ...([0, 1, 2] as const).map((k) => [`Compute ${k + 1}`, (i: (typeof items)[number]) => i.h.compute[k] ? `${i.h.compute[k].label}: ${i.h.compute[k].value}` : '—'] as [string, (i: (typeof items)[number]) => React.ReactNode]),
    ['Power', (i) => `${i.h.powerW.toLocaleString()} W`],
    ['Precisions', (i) => i.h.precisions.join(', ')],
    ['Software', (i) => i.h.backends.join(', ')],
    ['Connectivity', (i) => i.h.connectivity.join(', ')],
    ['Price (representative)', (i) => i.price.representative !== undefined ? <>{formatMoney(i.price.representative, currency)} {i.price.classification === 'sample' && <SampleTag />}</> : i.price.classification === 'on-request' ? 'On request' : 'No data'],
    [`${currency} per GB memory`, (i) => i.price.representative !== undefined ? formatMoney(i.price.representative / i.totalMem, currency) : '—'],
    [`Total GB/s per 1,000 ${currency}`, (i) => i.price.representative !== undefined ? ((i.h.bandwidthGBs * i.h.deviceCount) / (i.price.representative / 1000)).toFixed(2) : '—'],
  ]

  return (
    <>
      <PageHeader title="Hardware Comparison" subtitle={`Compare up to ${MAX} configurations side by side.`} />
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end gap-2">
          {ids.map((id) => (
            <span key={id} className="chip border-cyan-glow/50">{hardwareById.get(id)!.name}
              <button type="button" aria-label={`Remove ${hardwareById.get(id)!.name}`} onClick={() => setIds(ids.filter((x) => x !== id))} className="-mr-1 grid h-7 w-7 place-items-center rounded-full hover:bg-ink-700"><X className="h-3.5 w-3.5" aria-hidden="true" /></button>
            </span>
          ))}
          {ids.length < MAX && (
            <label className="relative">
              <span className="sr-only">Add hardware</span>
              <Plus className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cyan-glow" aria-hidden="true" />
              <select className="field min-h-10 pl-9 text-sm" value="" onChange={(e) => e.target.value && setIds([...ids, e.target.value])}>
                <option value="">Add hardware…</option>
                {hardware.filter((h) => !ids.includes(h.id)).map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </label>
          )}
        </div>

        {items.length === 0 ? <EmptyState title="Nothing to compare yet">Add hardware with the selector above.</EmptyState> : <>
          <div className="scroll-x -mx-4 flex gap-4 px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:px-0 xl:grid-cols-4">
            {items.map((i) => (
              <article key={i.h.id} className="card w-[82%] shrink-0 overflow-hidden md:w-auto">
                <HardwareVisual hw={i.h} className="aspect-[5/2.4] rounded-none" />
                <div className="space-y-3 p-4">
                  <Link to={`/hardware/${i.h.id}`} className="font-semibold hover:text-cyan-glow">{i.h.name}</Link>
                  {[
                    ['Memory', fmtGB(i.totalMem), i.totalMem, maxMem, 'bg-cyan-glow'],
                    ['Bandwidth', `${i.h.bandwidthGBs.toLocaleString()} GB/s`, i.h.bandwidthGBs, maxBw, 'bg-electric'],
                    ['Power', `${i.h.powerW.toLocaleString()} W`, i.h.powerW, maxPow, 'bg-more'],
                    ['Price', i.price.representative !== undefined ? formatMoney(i.price.representative, currency, { compact: true }) : '—', i.price.representative ?? 0, maxPrice, 'bg-violet-accent'],
                    ['8B Q4 decode (est.)', i.perf.estTokensPerSec !== undefined ? `${Math.round(i.perf.estTokensPerSec)} tok/s` : '—', i.perf.estTokensPerSec ?? 0, maxTok, 'bg-ok'],
                  ].map(([l, v, n, m, c]) => (
                    <div key={l as string}>
                      <div className="mb-1 flex justify-between text-xs"><span className="text-ink-400">{l}</span><span className="num">{v}</span></div>
                      <Bar value={n as number} max={m as number} className={c as string} />
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <Notice>Performance bars are a <strong>theoretical decode upper bound</strong> (memory bandwidth ÷ bytes read per token, ×0.6 efficiency) for {modelById.get(PERF_REF.model)!.name} {quantById.get(PERF_REF.quant)!.label}. Not measured. Prices are sample data.</Notice>

          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Specification comparison</caption>
              <thead><tr className="border-b border-ink-700"><th scope="col" className="sticky left-0 bg-ink-900 p-3 text-left font-medium text-ink-400">Specification</th>{items.map((i) => <th scope="col" key={i.h.id} className="p-3 text-left font-semibold">{i.h.name}</th>)}</tr></thead>
              <tbody>
                {rows.map(([label, f]) => (
                  <tr key={label} className="border-b border-ink-800">
                    <th scope="row" className="sticky left-0 bg-ink-900 p-3 text-left text-xs font-medium text-ink-400">{label}</th>
                    {items.map((i) => <td key={i.h.id} className="num p-3 text-xs">{f(i)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">Model compatibility <EstimateTag /></h2>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <caption className="sr-only">Best-fit compatibility per model</caption>
                <thead><tr className="border-b border-ink-700"><th scope="col" className="sticky left-0 bg-ink-900 p-3 text-left font-medium text-ink-400">Model</th>{items.map((i) => <th scope="col" key={i.h.id} className="p-3 text-left font-semibold">{i.h.name}</th>)}</tr></thead>
                <tbody>
                  {REF_MODELS.map((mid) => {
                    const m = modelById.get(mid)!
                    return (
                      <tr key={mid} className="border-b border-ink-800">
                        <th scope="row" className="sticky left-0 bg-ink-900 p-3 text-left text-xs font-medium">{m.name}</th>
                        {items.map((i) => {
                          const b = bestFit(m, m.quantisations.map((q) => quantById.get(q)!), i.h, workload, runtimeBackends)
                          return <td key={i.h.id} className="p-3"><StatusBadge status={b.r.status} short /><span className="mt-1 block text-[11px] text-ink-400">{b.q.label}</span></td>
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>}
      </div>
    </>
  )
}
