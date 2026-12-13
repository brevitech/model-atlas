import { allAdapters } from '../adapters'
import { DATA_UPDATED, dataSources, fxTable, hardware, models } from '../data'
import { PRICE_CLASS_LABEL } from '../engine/pricing'
import { STATUS_LABEL } from '../engine/compatibility'
import { PageHeader, Section, SourceLink } from '../components/ui'

export default function About() {
  return (
    <>
      <PageHeader title="About Model Atlas" subtitle="An interactive map between open AI models and the hardware that runs them — by Brevitech. Prototype; not publicly released." />
      <Section title="How compatibility is estimated" eyebrow="Method" id="method">
        <div className="card space-y-3 p-5 text-sm leading-relaxed text-ink-300">
          <p><b className="text-ink-100">Weights</b> = parameters × bits-per-weight of the chosen format (incl. scale overhead). MoE models keep all experts resident.</p>
          <p><b className="text-ink-100">KV cache</b> = 2 × layers × KV heads × head dim × context × batch × bytes (MLA models use their compressed latent size). Sliding-window layers are treated as full attention, so estimates are conservative.</p>
          <p><b className="text-ink-100">Overhead</b> = 0.8 GB runtime context + 6% of weights for activations + a per-model workload allowance for diffusion, video, speech and vision encoders.</p>
          <p><b className="text-ink-100">Usable memory</b> = 92% of dedicated VRAM, 75% of Apple unified memory (macOS default GPU limit), 85% of other unified memory, 80% of system RAM. Splitting across devices adds 5% per extra device.</p>
          <p><b className="text-ink-100">Runtime support</b> checks that a runtime supports both the format and the hardware’s software stack (CUDA, ROCm, Metal, oneAPI, Gaudi, CPU). Non-native precisions are flagged.</p>
          <p><b className="text-ink-100">Decode upper bound</b> = bandwidth × 0.6 ÷ bytes read per token (active weights + KV). This is a theoretical ceiling, not a benchmark. Results below 3 tok/s are marked not recommended.</p>
          <ul className="grid gap-1 pt-2 sm:grid-cols-2">{Object.values(STATUS_LABEL).map((s, i) => <li key={s}><b className="text-ink-100">{i + 1}. {s}</b></li>)}</ul>
          <p>Every result is labelled <i>estimated</i>. The engine supports <i>tested</i> results, but none are stored until real measurements exist.</p>
        </div>
      </Section>
      <Section title="Price classifications" eyebrow="Pricing">
        <div className="card p-5 text-sm text-ink-300">
          <ul className="space-y-1">{Object.entries(PRICE_CLASS_LABEL).map(([k, v]) => <li key={k}><b className="text-ink-100">{v}</b></li>)}</ul>
          <p className="mt-3">Market (where prices come from) and currency (how they are displayed) are independent. Choosing USD with the India market converts Indian prices to USD; it does not switch to US prices. Exchange rates: {fxTable.source}, updated {fxTable.updated.slice(0, 10)}.</p>
        </div>
      </Section>
      <Section title="Data sources" eyebrow={`Catalogue updated ${DATA_UPDATED} · ${models.length} models · ${hardware.length} configurations`}>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-ink-700 text-left text-ink-400"><th scope="col" className="p-3 font-medium">Source</th><th scope="col" className="p-3 font-medium">Used for</th><th scope="col" className="p-3 font-medium">Status</th></tr></thead>
            <tbody>{dataSources.map((s) => (
              <tr key={s.id} className="border-b border-ink-800">
                <td className="p-3">{s.url ? <SourceLink href={s.url}>{s.name}</SourceLink> : s.name}{s.note && <span className="block text-xs text-ink-400">{s.note}</span>}</td>
                <td className="p-3 text-ink-300">{s.kind}</td>
                <td className="p-3"><span className={`text-xs ${s.status === 'manual' ? 'text-ok' : 'text-warn'}`}>{s.status === 'manual' ? 'Curated manually' : 'Not connected'}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <h3 className="mt-6 mb-2 font-semibold">Integration adapters</h3>
        <ul className="grid gap-2 sm:grid-cols-2">{allAdapters.map((a) => (
          <li key={a.status.id} className="card p-3 text-sm"><b>{a.status.id}</b> <span className="text-xs text-warn">disabled</span><span className="block text-xs text-ink-400">{a.status.reason}</span></li>
        ))}</ul>
      </Section>
      <Section title="Known limitations" eyebrow="Prototype">
        <ul className="card list-disc space-y-1.5 p-5 pl-9 text-sm text-ink-300">
          <li>All prices and cloud rates are illustrative samples; no authorised retailer, distributor or cloud feeds are connected.</li>
          <li>Hardware visuals are generic schematics and 3D primitives, not licensed product photography or manufacturer 3D models.</li>
          <li>Compatibility and throughput are estimates; no benchmarks have been run.</li>
          <li>Derived configurations (multi-GPU, workstations, racks) use estimated host power.</li>
          <li>The Brevitech logo is a placeholder until the official asset is supplied.</li>
        </ul>
      </Section>
    </>
  )
}
