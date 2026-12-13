import { Link } from 'react-router-dom'
import { ArrowRight, Cpu, Sparkles } from 'lucide-react'
import { hardware, hardwareById, modelById, models, quantById } from '../data'
import { evaluate } from '../engine/compatibility'
import { runtimeBackends } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { HardwareCard, ModelCard } from '../components/Cards'
import { SearchBox } from '../components/SearchBox'
import { Showroom } from '../components/Showroom'
import { PriceTag } from '../components/PriceTag'
import { Section, StatusBadge, EstimateTag, Notice } from '../components/ui'

const COMBOS: [string, string, string][] = [
  ['llama-3.1-8b', 'gguf-q4_k_m', 'rtx-4060ti-16'],
  ['qwen3-30b-a3b', 'gguf-q4_k_m', 'rtx-4090'],
  ['gpt-oss-120b', 'mxfp4', 'dgx-spark'],
  ['llama-3.3-70b', 'gguf-q4_k_m', '2x-rtx-4090'],
  ['llama-3.3-70b', 'fp8', 'rtx-pro-6000-bw'],
  ['deepseek-r1', 'fp8', 'hgx-h200-8'],
]

export default function Home() {
  const { workload } = useSettings()
  const hero = hardwareById.get('rtx-5090')!
  const featuredModels = models.filter((m) => m.featured).slice(0, 8)
  const featuredHw = hardware.filter((h) => h.featured && h.memoryKind !== 'system').slice(0, 8)
  const priceHighlights = ['rtx-5090', 'rtx-4090', 'rx-7900xtx', 'dgx-spark', 'mac-studio-m3-ultra-96', 'arc-b580']

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-16">
          <div>
            <p className="label mb-3 text-cyan-glow">AI model ⇄ hardware discovery</p>
            <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="glow-text">MODEL ATLAS</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-ink-300 sm:text-lg">
              Map any AI model to the hardware that can run it — memory, runtimes, compatibility and indicative cost, in one place.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link to="/compatibility?mode=model" className="btn btn-primary h-14 text-base"><Sparkles className="h-5 w-5" aria-hidden="true" />Find hardware for my model</Link>
              <Link to="/compatibility?mode=hardware" className="btn btn-ghost h-14 text-base"><Cpu className="h-5 w-5" aria-hidden="true" />Find models for my hardware</Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SearchBox scope="model" placeholder="Search models…" />
              <SearchBox scope="hardware" placeholder="Search GPUs & systems…" />
            </div>
            <p className="mt-4 text-xs text-ink-400">{models.length} models · {hardware.length} hardware configurations · India pricing (sample data)</p>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-full bg-cyan-glow/10 blur-3xl" aria-hidden="true" />
            <Showroom hw={hero} autoStart className="aspect-[4/3]" />
            <p className="mt-2 text-center text-xs text-ink-400">{hero.name} · generic 3D schematic · drag to rotate</p>
          </div>
        </div>
      </section>

      <Section eyebrow="Catalogue" title="Featured models" action={<Link to="/models" className="inline-flex items-center gap-1 text-sm text-cyan-glow">All models <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}>
        <div className="scroll-x -mx-4 flex gap-4 px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-4">
          {featuredModels.map((m) => <div key={m.id} className="w-[78%] shrink-0 sm:w-auto"><ModelCard model={m} /></div>)}
        </div>
      </Section>

      <Section eyebrow="Showroom" title="Featured hardware" action={<Link to="/hardware" className="inline-flex items-center gap-1 text-sm text-cyan-glow">All hardware <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}>
        <div className="scroll-x -mx-4 flex gap-4 px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-4">
          {featuredHw.map((h) => <div key={h.id} className="w-[78%] shrink-0 sm:w-auto"><HardwareCard hw={h} /></div>)}
        </div>
      </Section>

      <Section eyebrow="Pairings" title="Popular model-hardware combinations" action={<EstimateTag>Estimated compatibility</EstimateTag>}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMBOS.map(([mid, qid, hid]) => {
            const m = modelById.get(mid)!, q = quantById.get(qid)!, h = hardwareById.get(hid)!
            const r = evaluate(m, q, h, workload, runtimeBackends)
            return (
              <Link key={mid + hid + qid} to={`/compatibility?mode=model&model=${mid}&quant=${qid}&hw=${hid}`} className="card card-hover flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2"><StatusBadge status={r.status} /><span className="num text-xs text-ink-400">{r.memory.totalGB.toFixed(1)} / {r.usableGB.toFixed(0)} GB</span></div>
                <p className="font-semibold">{m.name}</p>
                <p className="text-xs text-ink-300">{q.label} on <span className="text-ink-100">{h.name}</span></p>
              </Link>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-ink-400">At {workload.contextTokens.toLocaleString()} tokens context, batch {workload.batchSize}. Change workload in the Compatibility Explorer.</p>
      </Section>

      <Section eyebrow="India market" title="Hardware price highlights" action={<Link to="/cost" className="inline-flex items-center gap-1 text-sm text-cyan-glow">Cost Explorer <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}>
        <Notice tone="warn">Pricing feeds are not connected yet. Prices below are <strong>illustrative sample data</strong> for layout and calculation testing — not real listings or quotations.</Notice>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {priceHighlights.map((id) => {
            const h = hardwareById.get(id)!
            return (
              <Link key={id} to={`/hardware/${id}`} className="card card-hover flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="truncate font-medium">{h.name}</p><p className="text-xs text-ink-400">{h.manufacturer}</p></div>
                <div className="shrink-0 text-right"><PriceTag hardwareId={id} compact /></div>
              </Link>
            )
          })}
        </div>
      </Section>

      <Section title="Explore compatibility">
        <div className="card grid gap-6 overflow-hidden p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <h3 className="text-lg font-semibold">Will it run — and how well?</h3>
            <p className="mt-2 text-sm text-ink-300">The engine weighs weights, quantisation, KV cache, context, batch size, runtime overhead, multi-GPU splitting, bandwidth and runtime support — not just “does it fit in VRAM”.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:items-center lg:justify-end">
            <Link to="/compatibility?mode=model" className="btn btn-primary">Model → Hardware</Link>
            <Link to="/compatibility?mode=hardware" className="btn btn-ghost">Hardware → Model</Link>
          </div>
        </div>
      </Section>
    </>
  )
}
