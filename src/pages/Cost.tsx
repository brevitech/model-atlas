import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { cloudRates, fxTable, hardware, hardwareById, marketById, prices } from '../data'
import { calculateCost, type CostInputs } from '../engine/cost'
import { convert, formatMoney } from '../engine/currency'
import { cloudRateFor, summarise } from '../engine/pricing'
import { useSettings } from '../lib/settings'
import { Bar, EstimateTag, Notice, PageHeader, SampleTag, SelectField, Stat } from '../components/ui'

function NumField({ label, value, onChange, step = 1, min = 0, suffix, hint }: { label: string; value: number; onChange(v: number): void; step?: number; min?: number; suffix?: string; hint?: string }) {
  return (
    <label className="block">
      <span className="label mb-1 block">{label}</span>
      <span className="relative block">
        <input type="number" inputMode="decimal" className="field num pr-14" value={Number.isFinite(value) ? value : ''} min={min} step={step}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Math.max(min, Number(e.target.value)))} />
        {suffix && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-400">{suffix}</span>}
      </span>
      {hint && <span className="mt-1 block text-[11px] text-ink-400">{hint}</span>}
    </label>
  )
}

export default function Cost() {
  const [sp, setSp] = useSearchParams()
  const { market, currency } = useSettings()
  const hwId = hardwareById.has(sp.get('hw') ?? '') ? sp.get('hw')! : 'rtx-4090'
  const hw = hardwareById.get(hwId)!
  const mk = marketById.get(market)!

  const defaults = useMemo((): CostInputs & { cloudAvailable: boolean; priceIsSample: boolean } => {
    const p = summarise(hw.id, market, currency, prices, fxTable)
    const baseId = hw.composedOf?.[0]?.id
    const gpuId = baseId && hardwareById.get(baseId)?.composedOf ? hardwareById.get(baseId)!.composedOf![0].id : baseId ?? hw.id
    const cr = cloudRateFor(gpuId, market, currency, cloudRates, fxTable)
    const tariff = convert(mk.electricityTariff.value, mk.electricityTariff.currency, currency, fxTable) ?? 0
    return {
      unitPrice: Math.round(p.representative ?? 0), units: 1, extraSystemCost: 0,
      powerWPerUnit: hw.powerW, basePowerW: hw.category === 'geforce' || hw.category === 'rtx-pro' || hw.category === 'amd' || hw.category === 'intel' ? 150 : 0,
      utilisation: 0.7, hoursPerDay: 8, tariffPerKWh: Math.round(tariff * 100) / 100, maintenancePctPerYear: 0,
      cloudRatePerUnitHour: cr?.display !== undefined ? Math.round(cr.display * hw.deviceCount * 100) / 100 : undefined, months: 36,
      cloudAvailable: !!cr, priceIsSample: p.classification === 'sample',
    }
  }, [hw, market, currency, mk])

  const [inp, setInp] = useState<CostInputs>(defaults)
  useEffect(() => setInp(defaults), [defaults])
  const set = (p: Partial<CostInputs>) => setInp((s) => ({ ...s, ...p }))
  const r = useMemo(() => calculateCost(inp), [inp])
  const f = (n?: number) => formatMoney(n, currency)
  const maxTotal = Math.max(r.tco, r.cloudTotal ?? 0, 1)

  return (
    <>
      <PageHeader title="Cost Explorer" subtitle="Indicative acquisition, electricity and 3-year cost of ownership vs cloud rental. Every assumption is visible and editable." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:px-8">
        <form className="card space-y-4 p-4 sm:p-5" onSubmit={(e) => e.preventDefault()} aria-label="Cost assumptions">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Assumptions</h2>
            <button type="button" className="chip" onClick={() => setInp(defaults)}><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset</button></div>
          <SelectField label="Configuration" value={hw.id} onChange={(v) => setSp({ hw: v }, { replace: true })} options={hardware.map((h) => ({ value: h.id, label: h.name }))} />
          <div className="grid gap-3 sm:grid-cols-2">
            <NumField label={`Unit price (${currency})`} value={inp.unitPrice} onChange={(v) => set({ unitPrice: v })} step={1000}
              hint={defaults.unitPrice ? (defaults.priceIsSample ? `Prefilled from ${mk.name} sample data — replace with a real quote` : `From ${mk.name} market`) : 'No price available — enter a quote'} />
            <NumField label="Number of units" value={inp.units} onChange={(v) => set({ units: Math.max(1, Math.round(v)) })} min={1} hint={`${hw.deviceCount * inp.units} accelerator(s) total`} />
            <NumField label={`Other system cost (${currency})`} value={inp.extraSystemCost} onChange={(v) => set({ extraSystemCost: v })} step={1000} hint="Host, RAM, storage, networking" />
            <NumField label="Power per unit" value={inp.powerWPerUnit} onChange={(v) => set({ powerWPerUnit: v })} step={10} suffix="W" hint="Rated / max power" />
            <NumField label="Host / platform power" value={inp.basePowerW} onChange={(v) => set({ basePowerW: v })} step={10} suffix="W" />
            <NumField label="Average load" value={Math.round(inp.utilisation * 100)} onChange={(v) => set({ utilisation: Math.min(100, v) / 100 })} suffix="%" />
            <NumField label="Operating hours / day" value={inp.hoursPerDay} onChange={(v) => set({ hoursPerDay: Math.min(24, v) })} suffix="h" />
            <NumField label={`Electricity tariff (${currency}/kWh)`} value={inp.tariffPerKWh} onChange={(v) => set({ tariffPerKWh: v })} step={0.01} hint={mk.electricityTariff.note} />
            <NumField label="Maintenance / year" value={inp.maintenancePctPerYear} onChange={(v) => set({ maintenancePctPerYear: v })} step={0.5} suffix="%" hint="Of acquisition cost" />
            <NumField label="Period" value={inp.months} onChange={(v) => set({ months: Math.max(1, Math.round(v)) })} suffix="months" />
            <NumField label={`Cloud rate per unit-hour (${currency})`} value={inp.cloudRatePerUnitHour ?? 0} onChange={(v) => set({ cloudRatePerUnitHour: v || undefined })} step={1}
              hint={defaults.cloudAvailable ? 'Sample cloud rate × accelerators per unit' : 'No cloud rate data — enter one to compare'} />
          </div>
        </form>

        <div className="space-y-4">
          <div className="card space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Results</h2><span className="flex gap-1.5"><EstimateTag>Indicative</EstimateTag>{defaults.priceIsSample && <SampleTag />}</span></div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Stat label="Acquisition" value={f(r.acquisition)} />
              <Stat label="Energy / month" value={`${Math.round(r.kWhPerMonth).toLocaleString()} kWh`} />
              <Stat label="Electricity / month" value={f(r.electricityPerMonth)} />
              <Stat label="Opex / month" value={f(r.opexPerMonth)} sub="electricity + maintenance" />
              <Stat label={`${inp.months}-month TCO`} value={f(r.tco)} />
              <Stat label="Cloud / month" value={r.cloudPerMonth !== undefined ? f(r.cloudPerMonth) : '—'} />
            </div>
            <div className="space-y-3 border-t border-ink-700 pt-4">
              <div><div className="mb-1 flex justify-between text-sm"><span>Own ({inp.months} mo)</span><span className="num">{f(r.tco)}</span></div><Bar value={r.tco} max={maxTotal} /></div>
              <div><div className="mb-1 flex justify-between text-sm"><span>Cloud ({inp.months} mo)</span><span className="num">{r.cloudTotal !== undefined ? f(r.cloudTotal) : '—'}</span></div><Bar value={r.cloudTotal ?? 0} max={maxTotal} className="bg-violet-accent" /></div>
              <p className="text-sm text-ink-300">{r.cloudTotal === undefined ? 'Enter a cloud rate to compare.' : r.breakEvenMonths !== undefined ? <>Owning breaks even after about <b className="num text-ink-100">{r.breakEvenMonths.toFixed(1)} months</b> at {inp.hoursPerDay} h/day.</> : 'At these settings, cloud rental stays cheaper than owning.'}</p>
            </div>
          </div>
          <Notice tone="warn">Indicative only. Excludes taxes/GST, import duties, cooling, rack space, networking, staff, financing and resale value. Cloud comparison assumes the same hours. Prices and tariffs here are sample values; FX: {fxTable.source} ({fxTable.updated.slice(0, 10)}).</Notice>
          <details className="card p-4 text-sm text-ink-300">
            <summary className="cursor-pointer font-medium text-ink-100">Formulas</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              <li>Acquisition = unit price × units + other system cost</li>
              <li>kWh/month = (power per unit × units + host power) × load × hours/day × 30.44 ÷ 1000</li>
              <li>Opex/month = kWh × tariff + acquisition × maintenance% ÷ 12</li>
              <li>TCO = acquisition + opex × months</li>
              <li>Cloud/month = rate × units × hours/day × 30.44; break-even = acquisition ÷ (cloud − opex)</li>
            </ul>
          </details>
        </div>
      </div>
    </>
  )
}
