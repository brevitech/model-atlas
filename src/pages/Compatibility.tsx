import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Cpu, Sparkles } from 'lucide-react'
import { hardware, hardwareById, MODEL_CATEGORIES, modelById, models, quantById, runtimeById } from '../data'
import { bestFit, evaluate, STATUS_LABEL, type CompatStatus } from '../engine/compatibility'
import { runtimeBackends } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { MemoryDiagram, WorkloadControls } from '../components/Workload'
import { EstimateTag, Notice, PageHeader, SelectField, STATUS_DOT, StatusBadge } from '../components/ui'

const LANES: CompatStatus[] = ['compatible', 'limited', 'needs-more', 'not-recommended']

function Lanes<T>({ items, status, render }: { items: T[]; status: (t: T) => CompatStatus; render: (t: T) => React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {LANES.map((s) => {
        const xs = items.filter((i) => status(i) === s)
        return (
          <section key={s} className="card flex min-w-0 flex-col p-3" aria-label={STATUS_LABEL[s]}>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><span className={`h-2 w-2 rounded-full ${STATUS_DOT[s]}`} aria-hidden="true" />{STATUS_LABEL[s]}<span className="num ml-auto text-xs text-ink-400">{xs.length}</span></h3>
            <ul className="flex flex-col gap-1.5">{xs.length === 0 ? <li className="text-xs text-ink-400">None</li> : xs.map(render)}</ul>
          </section>
        )
      })}
    </div>
  )
}

export default function Compatibility() {
  const [sp, setSp] = useSearchParams()
  const { workload } = useSettings()
  const mode = sp.get('mode') === 'hardware' ? 'hardware' : 'model'
  const modelId = sp.get('model') ?? 'llama-3.3-70b'
  const model = modelById.get(modelId) ?? models[0]
  const quantId = sp.get('quant') && model.quantisations.includes(sp.get('quant')!) ? sp.get('quant')! : (model.quantisations.includes('gguf-q4_k_m') ? 'gguf-q4_k_m' : model.quantisations[0])
  const quant = quantById.get(quantId)!
  const hwId = sp.get('hw') ?? 'rtx-4090'
  const hw = hardwareById.get(hwId) ?? hardware[0]
  const set = (p: Record<string, string>) => { const n = new URLSearchParams(sp); Object.entries(p).forEach(([k, v]) => n.set(k, v)); setSp(n, { replace: true }) }

  const hwResults = useMemo(() => hardware.map((h) => ({ h, r: evaluate(model, quant, h, workload, runtimeBackends) })), [model, quant, workload])
  const focus = useMemo(() => evaluate(model, quant, hw, workload, runtimeBackends), [model, quant, hw, workload])
  const modelResults = useMemo(() => models.map((m) => ({ m, ...bestFit(m, m.quantisations.map((q) => quantById.get(q)!), hw, workload, runtimeBackends) })), [hw, workload])

  return (
    <>
      <PageHeader title="Compatibility Explorer" subtitle="Estimate whether a model runs on a configuration, accounting for weights, KV cache, context, batch, runtime overhead, multi-GPU splitting, bandwidth and runtime support." />
      <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
        <div role="tablist" aria-label="Direction" className="grid grid-cols-2 gap-2 sm:inline-grid">
          <button role="tab" type="button" aria-selected={mode === 'model'} onClick={() => set({ mode: 'model' })} className={`btn ${mode === 'model' ? 'btn-primary' : 'btn-ghost'}`}><Sparkles className="h-4 w-4" aria-hidden="true" />Model → Hardware</button>
          <button role="tab" type="button" aria-selected={mode === 'hardware'} onClick={() => set({ mode: 'hardware' })} className={`btn ${mode === 'hardware' ? 'btn-primary' : 'btn-ghost'}`}><Cpu className="h-4 w-4" aria-hidden="true" />Hardware → Model</button>
        </div>

        <div className="card space-y-4 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {mode === 'model' && <>
              <SelectField label="Model" value={model.id} onChange={(v) => set({ model: v, quant: '' })} options={models.map((m) => ({ value: m.id, label: `${m.name} (${MODEL_CATEGORIES[m.category]})` }))} />
              <SelectField label="Quantisation" value={quant.id} onChange={(v) => set({ quant: v })} options={model.quantisations.map((q) => ({ value: q, label: quantById.get(q)!.label }))} />
            </>}
            <SelectField label={mode === 'model' ? 'Focus hardware' : 'Hardware'} value={hw.id} onChange={(v) => set({ hw: v })} options={hardware.map((h) => ({ value: h.id, label: h.name }))} />
          </div>
          <WorkloadControls />
        </div>

        <Notice>All results are <strong>estimated</strong> from published specs using the method on the <Link className="text-cyan-glow" to="/about#method">About page</Link>. No results here are tested benchmarks.</Notice>

        {mode === 'model' ? (
          <>
            <article className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{model.name} · {quant.label} on <Link className="text-cyan-glow" to={`/hardware/${hw.id}`}>{hw.name}</Link></h2>
                <StatusBadge status={focus.status} />
              </div>
              <div className="mt-4"><MemoryDiagram r={focus} /></div>
              <ul className="mt-3 space-y-1 text-sm text-ink-300">{focus.reasons.map((x) => <li key={x}>• {x}</li>)}</ul>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div><dt className="label">Devices needed</dt><dd className="num text-ink-100">{focus.devicesNeeded > 1000 ? '—' : focus.devicesNeeded} × {hw.memoryGB} GB</dd></div>
                <div><dt className="label">Max context that fits</dt><dd className="num text-ink-100">{focus.maxContextFit !== undefined ? focus.maxContextFit.toLocaleString() : 'n/a'}</dd></div>
                <div><dt className="label">Decode upper bound <EstimateTag /></dt><dd className="num text-ink-100">{focus.estTokensPerSec !== undefined && (focus.status === 'compatible' || focus.status === 'limited') ? `${Math.round(focus.estTokensPerSec)} tok/s` : 'n/a (does not fit)'}</dd></div>
                <div><dt className="label">Runtimes</dt><dd className="text-ink-100">{focus.runtimeOptions.map((r) => runtimeById.get(r)?.name).join(', ') || 'None'}</dd></div>
              </dl>
            </article>
            <h2 className="pt-2 text-lg font-semibold">All hardware for {model.name} · {quant.label}</h2>
            <Lanes items={hwResults} status={(x) => x.r.status} render={({ h, r }) => (
              <li key={h.id}>
                <button type="button" onClick={() => set({ hw: h.id })} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-sm ${h.id === hw.id ? 'border-cyan-glow bg-cyan-glow/5' : 'border-ink-700 hover:border-ink-500'}`}>
                  <span className="min-w-0 truncate">{h.name}</span><span className="num shrink-0 text-[11px] text-ink-400">{r.memory.totalGB.toFixed(0)}/{r.usableGB.toFixed(0)} GB</span>
                </button>
              </li>
            )} />
          </>
        ) : (
          <>
            <h2 className="pt-2 text-lg font-semibold">Models for {hw.name} <span className="text-sm font-normal text-ink-400">· best quantisation each</span></h2>
            <Lanes items={modelResults} status={(x) => x.r.status} render={({ m, q, r }) => (
              <li key={m.id}>
                <Link to={`/compatibility?mode=model&model=${m.id}&quant=${q.id}&hw=${hw.id}`} className="flex min-h-11 items-center justify-between gap-2 rounded-lg border border-ink-700 px-3 py-1.5 text-sm hover:border-cyan-glow">
                  <span className="min-w-0"><span className="block truncate">{m.name}</span><span className="block text-[11px] text-ink-400">{q.label}</span></span>
                  <span className="num shrink-0 text-[11px] text-ink-400">{r.memory.totalGB.toFixed(0)} GB</span>
                </Link>
              </li>
            )} />
          </>
        )}
      </div>
    </>
  )
}
