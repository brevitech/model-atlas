import type { CompatResult, Workload } from '../engine/compatibility'
import { useSettings } from '../lib/settings'
import { EstimateTag } from './ui'

const CTX = [2048, 4096, 8192, 16384, 32768, 65536, 131072]

export function WorkloadControls({ maxContext }: { maxContext?: number }) {
  const { workload, setWorkload } = useSettings()
  const set = (p: Partial<Workload>) => setWorkload({ ...workload, ...p })
  const ctxOptions = CTX.filter((c) => !maxContext || c <= maxContext)
  return (
    <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <legend className="sr-only">Workload assumptions</legend>
      <label className="block">
        <span className="label mb-1 block">Context length</span>
        <select className="field" value={workload.contextTokens} onChange={(e) => set({ contextTokens: Number(e.target.value) })}>
          {ctxOptions.map((c) => <option key={c} value={c}>{c >= 1024 ? `${c / 1024}K` : c} tokens</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label mb-1 block">Concurrent sequences (batch)</span>
        <select className="field" value={workload.batchSize} onChange={(e) => set({ batchSize: Number(e.target.value) })}>
          {[1, 2, 4, 8, 16, 32, 64].map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label mb-1 block">KV-cache precision</span>
        <select className="field" value={workload.kvBytes} onChange={(e) => set({ kvBytes: Number(e.target.value) })}>
          <option value={2}>FP16 / BF16 (2 bytes)</option>
          <option value={1}>FP8 / Q8 (1 byte)</option>
        </select>
      </label>
    </fieldset>
  )
}

/** Stacked memory diagram: weights + KV + overhead against usable capacity. */
export function MemoryDiagram({ r }: { r: CompatResult }) {
  const { weightsGB, kvCacheGB, overheadGB, totalGB } = r.memory
  const scale = Math.max(totalGB, r.usableGB) * 1.05
  const pct = (v: number) => `${(v / scale) * 100}%`
  const over = totalGB > r.usableGB
  return (
    <figure className="space-y-2">
      <div className="relative h-7 w-full overflow-hidden rounded-lg bg-ink-800" role="img"
        aria-label={`Needs ${totalGB.toFixed(1)} GB: weights ${weightsGB.toFixed(1)}, KV cache ${kvCacheGB.toFixed(1)}, overhead ${overheadGB.toFixed(1)}. Usable ${r.usableGB.toFixed(1)} GB.`}>
        <div className="flex h-full">
          <div className="h-full bg-electric" style={{ width: pct(weightsGB) }} />
          <div className="h-full bg-violet-accent" style={{ width: pct(kvCacheGB) }} />
          <div className="h-full bg-ink-400" style={{ width: pct(overheadGB) }} />
        </div>
        <div className={`absolute inset-y-0 w-0.5 ${over ? 'bg-bad' : 'bg-cyan-glow'}`} style={{ left: pct(r.usableGB) }} />
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-300">
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-electric" />Weights <b className="num">{weightsGB.toFixed(1)} GB</b></span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-violet-accent" />KV cache <b className="num">{kvCacheGB.toFixed(1)} GB</b></span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-ink-400" />Runtime overhead <b className="num">{overheadGB.toFixed(1)} GB</b></span>
        <span><i className={`mr-1 inline-block h-2 w-0.5 ${over ? 'bg-bad' : 'bg-cyan-glow'}`} />Usable <b className="num">{r.usableGB.toFixed(1)} GB</b></span>
        <EstimateTag />
      </figcaption>
    </figure>
  )
}
