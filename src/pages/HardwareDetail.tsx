import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, GitCompare, Calculator } from 'lucide-react'
import { HARDWARE_CATEGORIES, hardwareById, marketById, models, quantById } from '../data'
import { bestFit, statusRank } from '../engine/compatibility'
import { formatMoney } from '../engine/currency'
import { PRICE_CLASS_LABEL } from '../engine/pricing'
import { fmtGB, runtimeBackends, useCloudRate, usePrice } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import { Showroom } from '../components/Showroom'
import { EmptyState, EstimateTag, Notice, PageHeader, SampleTag, Section, SourceLink, Stat, StatusBadge } from '../components/ui'

export default function HardwareDetail() {
  const { id = '' } = useParams()
  const hw = hardwareById.get(id)
  const { workload, currency } = useSettings()
  const price = usePrice(id)
  const cloud = useCloudRate(id)

  const compat = useMemo(() => {
    if (!hw) return []
    return models
      .map((m) => ({ m, ...bestFit(m, m.quantisations.map((q) => quantById.get(q)!), hw, workload, runtimeBackends) }))
      .sort((a, b) => statusRank(a.r.status) - statusRank(b.r.status) || b.m.paramsB - a.m.paramsB)
  }, [hw, workload])

  if (!hw) return <div className="mx-auto max-w-3xl p-8"><EmptyState title="Hardware not found"><Link className="text-cyan-glow" to="/hardware">Back to hardware</Link></EmptyState></div>
  const market = marketById.get(price.market)

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8"><Link to="/hardware" className="inline-flex items-center gap-1 text-sm text-ink-300 hover:text-cyan-glow"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Hardware</Link></div>
      <PageHeader title={hw.name} subtitle={`${hw.manufacturer} · ${HARDWARE_CATEGORIES[hw.category]}`} />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8">
        <div className="space-y-3">
          <Showroom hw={hw} />
          <p className="text-xs text-ink-400">Generic 3D schematic for orientation only — not a licensed product model or photograph. Drag/touch to rotate, use buttons to zoom.</p>
        </div>
        <div className="space-y-4">
          <div className="card grid grid-cols-2 gap-4 p-4 sm:p-5">
            <Stat label={hw.memoryKind === 'unified' ? 'Unified memory' : hw.memoryKind === 'system' ? 'System RAM' : 'VRAM'} value={fmtGB(hw.memoryGB * hw.deviceCount)} sub={hw.deviceCount > 1 ? `${hw.deviceCount} × ${hw.memoryGB} GB ${hw.memoryType ?? ''}` : hw.memoryType} />
            <Stat label="Memory bandwidth" value={`${hw.bandwidthGBs.toLocaleString()} GB/s`} sub={hw.deviceCount > 1 ? 'per device' : undefined} />
            <Stat label="Power" value={hw.powerW >= 1000 ? `${(hw.powerW / 1000).toFixed(1)} kW` : `${hw.powerW} W`} sub={hw.composedOf ? 'incl. estimated host' : 'rated'} />
            <Stat label="Precisions" value={<span className="text-sm">{hw.precisions.join(' · ')}</span>} />
            {hw.compute.map((c) => <Stat key={c.label} label={c.label} value={<span className="text-sm">{c.value}</span>} />)}
            <Stat label="Connectivity" value={<span className="text-sm">{hw.connectivity.join(', ')}</span>} />
            <Stat label="Software" value={<span className="text-sm">{hw.backends.join(', ')}</span>} />
          </div>
          {hw.notes && <Notice>{hw.notes}</Notice>}
          <p className="text-xs text-ink-400">Spec source: <SourceLink href={hw.source.url}>{hw.source.label}</SourceLink></p>
          <div className="flex flex-wrap gap-2">
            <Link to={`/compare?ids=${hw.id}`} className="btn btn-ghost"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare</Link>
            <Link to={`/cost?hw=${hw.id}`} className="btn btn-ghost"><Calculator className="h-4 w-4" aria-hidden="true" />Cost explorer</Link>
          </div>
        </div>
      </div>

      <Section eyebrow={`${market?.name ?? ''} market · shown in ${currency}`} title="Pricing & sellers">
        {price.classification === 'none' ? (
          <EmptyState title={`No pricing data for ${market?.name}`}>This market is planned. Switch the market selector to India to see sample pricing.</EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <div className="card space-y-3 p-5">
              <p className="label">Representative market price</p>
              <p className="num text-3xl font-bold">{price.representative !== undefined ? formatMoney(price.representative, currency) : 'On request'}</p>
              {price.min !== undefined && price.min !== price.max && <p className="num text-sm text-ink-300">Range {formatMoney(price.min, currency)} – {formatMoney(price.max, currency)}</p>}
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-300">{price.classification === 'sample' ? <SampleTag /> : null}<span>{PRICE_CLASS_LABEL[price.classification]}</span></div>
              {price.conversionApplied && <p className="text-xs text-ink-400">Converted from {market?.currency} using sample FX table. Market stays {market?.name}.</p>}
              {hw.launchPriceUSD && <p className="text-xs text-ink-400">Reference: launch MSRP US${hw.launchPriceUSD.value.toLocaleString()} (<SourceLink href={hw.launchPriceUSD.source.url}>{hw.launchPriceUSD.source.label}</SourceLink>) — US price, not an India quote.</p>}
              {cloud && <p className="text-xs text-ink-400">Cloud (sample): {formatMoney(cloud.display, currency)} / GPU-hour · {cloud.provider}</p>}
            </div>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <caption className="sr-only">Seller listings</caption>
                <thead><tr className="border-b border-ink-700 text-left text-ink-400"><th scope="col" className="p-3 font-medium">Seller</th><th scope="col" className="p-3 font-medium">Price</th><th scope="col" className="p-3 font-medium">Type</th><th scope="col" className="p-3 font-medium">Checked</th><th scope="col" className="p-3" /></tr></thead>
                <tbody>
                  {price.listings.map((l, i) => (
                    <tr key={i} className="border-b border-ink-800">
                      <td className="p-3">{l.seller}{l.affiliate && <span className="ml-1 rounded bg-violet-accent/20 px-1 text-[10px] text-violet-300">Affiliate</span>}</td>
                      <td className="num p-3">{l.displayPrice !== undefined ? formatMoney(l.displayPrice, currency) : 'On request'}</td>
                      <td className="p-3 text-xs text-ink-300">{l.classification === 'sample' ? 'Sample' : PRICE_CLASS_LABEL[l.classification]}</td>
                      <td className="p-3 text-xs text-ink-400">{l.lastChecked ?? '—'}</td>
                      <td className="p-3 text-right">{l.url
                        ? <a href={l.url} target="_blank" rel="noopener noreferrer sponsored" className="inline-flex items-center gap-1 text-cyan-glow">Visit seller <ExternalLink className="h-3 w-3" aria-hidden="true" /></a>
                        : <span className="text-xs text-ink-400">No link (sample)</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="p-3 text-[11px] text-ink-400">Purchases happen on the seller’s site. Model Atlas does not process payments, hold inventory, ship or provide warranties. Affiliate links, when added, are labelled. <Link className="text-cyan-glow" to="/legal/affiliate">Disclosure</Link></p>
            </div>
          </div>
        )}
      </Section>

      <Section eyebrow="Hardware → Model" title="Models this configuration can run" action={<EstimateTag>Estimated, not tested</EstimateTag>}>
        <p className="mb-3 text-sm text-ink-400">Best quantisation per model at {workload.contextTokens.toLocaleString()} tokens, batch {workload.batchSize}.</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {compat.map(({ m, q, r }) => (
            <Link key={m.id} to={`/compatibility?mode=model&model=${m.id}&quant=${q.id}&hw=${hw.id}`} className="card card-hover flex items-center justify-between gap-3 p-3">
              <span className="min-w-0"><span className="block truncate text-sm font-medium">{m.name}</span><span className="block text-xs text-ink-400">{q.label} · {r.memory.totalGB.toFixed(1)} GB</span></span>
              <StatusBadge status={r.status} short />
            </Link>
          ))}
        </div>
      </Section>
    </>
  )
}
