import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { hardware, MODEL_CATEGORIES, modelById, quantById, runtimeById } from '../data'
import { evaluate, memoryBreakdown, statusRank, weightsGB } from '../engine/compatibility'
import { fmtCtx, fmtGB, fmtParams, runtimeBackends } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { MemoryDiagram, WorkloadControls } from '../components/Workload'
import { EmptyState, EstimateTag, Notice, PageHeader, Section, SourceLink, Stat, StatusBadge } from '../components/ui'

export default function ModelDetail() {
  const { id = '' } = useParams()
  const model = modelById.get(id)
  const { workload } = useSettings()
  const [quantId, setQuantId] = useState(model?.quantisations.includes('gguf-q4_k_m') ? 'gguf-q4_k_m' : model?.quantisations[0] ?? '')
  const quant = quantById.get(quantId)

  const results = useMemo(() => {
    if (!model || !quant) return []
    return hardware
      .map((h) => ({ h, r: evaluate(model, quant, h, workload, runtimeBackends) }))
      .sort((a, b) => statusRank(a.r.status) - statusRank(b.r.status) || a.h.memoryGB * a.h.deviceCount - b.h.memoryGB * b.h.deviceCount)
  }, [model, quant, workload])

  if (!model) return <div className="mx-auto max-w-3xl p-8"><EmptyState title="Model not found"><Link className="text-cyan-glow" to="/models">Back to models</Link></EmptyState></div>

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8"><Link to="/models" className="inline-flex items-center gap-1 text-sm text-ink-300 hover:text-cyan-glow"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Models</Link></div>
      <PageHeader title={model.name} subtitle={`${model.developer} · ${MODEL_CATEGORIES[model.category]} · ${model.architecture}`} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-6 sm:p-6">
          <Stat label="Parameters" value={fmtParams(model.paramsB)} sub={model.activeParamsB ? `${fmtParams(model.activeParamsB)} active / token` : 'dense'} />
          <Stat label="Context" value={fmtCtx(model.contextLength)} sub={model.contextLength ? `${model.contextLength.toLocaleString()} tokens` : 'n/a'} />
          <Stat label="Modalities" value={model.modalities.join(', ')} />
          <Stat label="Licence" value={<span className="text-sm">{model.licence}</span>} />
          <Stat label="BF16 download" value={fmtGB(weightsGB(model, quantById.get('bf16')!))} sub="approx." />
          <Stat label="Source" value={<span className="text-sm"><SourceLink href={model.source.url}>Model card</SourceLink></span>} />
        </div>
        {model.notes && <div className="mt-3"><Notice>{model.notes}</Notice></div>}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="label mr-1 self-center">Runtimes</span>
          {model.runtimes.map((r) => { const rt = runtimeById.get(r); return rt ? <a key={r} href={rt.url} target="_blank" rel="noopener noreferrer" className="chip hover:border-cyan-glow">{rt.name}</a> : null })}
        </div>
      </div>

      <Section eyebrow="Quantisation" title="Formats & memory" action={<EstimateTag />}>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Quantisation options with estimated download size and memory need</caption>
            <thead><tr className="border-b border-ink-700 text-left text-ink-400">
              <th scope="col" className="p-3 font-medium">Format</th><th scope="col" className="p-3 font-medium">Bits / weight</th>
              <th scope="col" className="p-3 font-medium">Download size</th><th scope="col" className="p-3 font-medium">Memory at current workload</th><th scope="col" className="p-3" />
            </tr></thead>
            <tbody>
              {model.quantisations.map((qid) => {
                const q = quantById.get(qid)!
                const mem = memoryBreakdown(model, q, workload)
                return (
                  <tr key={qid} className={`border-b border-ink-800 ${qid === quantId ? 'bg-cyan-glow/5' : ''}`}>
                    <th scope="row" className="p-3 text-left font-medium">{q.label}{q.note && <span className="block text-xs font-normal text-ink-400">{q.note}</span>}</th>
                    <td className="num p-3">{q.bitsPerWeight}</td>
                    <td className="num p-3">{fmtGB(weightsGB(model, q))}</td>
                    <td className="num p-3">{fmtGB(mem.totalGB)}</td>
                    <td className="p-3 text-right"><button type="button" className="chip" aria-pressed={qid === quantId} onClick={() => setQuantId(qid)}>{qid === quantId ? 'Selected' : 'Use'}</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4"><WorkloadControls maxContext={model.contextLength} /></div>
      </Section>

      <Section eyebrow="Model → Hardware" title={`Hardware for ${quant?.label ?? ''}`} action={<EstimateTag>Estimated, not tested</EstimateTag>}>
        {results.length === 0 ? <EmptyState title="No quantisation selected" /> : (
          <div className="grid gap-3 lg:grid-cols-2">
            {results.map(({ h, r }) => (
              <article key={h.id} className="card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link to={`/hardware/${h.id}`} className="font-semibold hover:text-cyan-glow">{h.name}</Link>
                  <StatusBadge status={r.status} />
                </div>
                <div className="mt-3"><MemoryDiagram r={r} /></div>
                <ul className="mt-2 space-y-1 text-xs text-ink-300">{r.reasons.map((x) => <li key={x}>• {x}</li>)}</ul>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400">
                  {r.estTokensPerSec !== undefined && (r.status === 'compatible' || r.status === 'limited') && <span>Decode upper bound ≈ <b className="num text-ink-200">{Math.round(r.estTokensPerSec)}</b> tok/s</span>}
                  {r.runtimeOptions.length > 0 && <span>Runtimes: {r.runtimeOptions.map((x) => runtimeById.get(x)?.name).join(', ')}</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
    </>
  )
}
