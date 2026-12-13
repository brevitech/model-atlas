import { Coins, Globe2 } from 'lucide-react'
import { markets } from '../data'
import { CURRENCIES } from '../engine/currency'
import { useSettings } from '../lib/settings'

/** Two independent controls: market = where prices come from; currency = how they are displayed. */
export function MarketCurrency({ stacked }: { stacked?: boolean }) {
  const { market, currency, setMarket, setCurrency } = useSettings()
  return (
    <div className={`flex gap-2 ${stacked ? 'flex-col' : 'items-center'}`}>
      <label className="relative flex items-center">
        <Globe2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
        <span className="sr-only">Pricing market</span>
        <select value={market} onChange={(e) => setMarket(e.target.value)} title="Pricing market (where prices are sourced)"
          className="field min-h-10 w-full py-0 pr-7 pl-8 text-sm lg:w-auto lg:max-w-[9.5rem]">
          {markets.map((m) => <option key={m.id} value={m.id}>{m.name}{m.enabled ? '' : ' (soon)'}</option>)}
        </select>
      </label>
      <label className="relative flex items-center">
        <Coins className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
        <span className="sr-only">Display currency</span>
        <select value={currency} onChange={(e) => setCurrency(e.target.value)} title="Display currency (conversion only)"
          className="field min-h-10 w-full py-0 pr-7 pl-8 text-sm lg:w-auto lg:max-w-[9.5rem]">
          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
    </div>
  )
}
