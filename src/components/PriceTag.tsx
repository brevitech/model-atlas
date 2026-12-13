import { formatMoney } from '../engine/currency'
import { PRICE_CLASS_LABEL } from '../engine/pricing'
import { usePrice } from '../lib/hooks'
import { marketById } from '../data'
import { SampleTag } from './ui'

export function PriceTag({ hardwareId, compact }: { hardwareId: string; compact?: boolean }) {
  const p = usePrice(hardwareId)
  const market = marketById.get(p.market)
  if (p.classification === 'none') {
    return <p className="text-xs text-ink-400">No {market?.name ?? ''} pricing yet</p>
  }
  if (p.classification === 'on-request') {
    return <p className="text-sm text-ink-300">Price on request <span className="text-xs text-ink-400">· {market?.name}</span></p>
  }
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="num text-lg font-semibold text-ink-100">{formatMoney(p.representative, p.displayCurrency, { compact })}</span>
        {p.min !== p.max && (
          <span className="num text-xs text-ink-400">{formatMoney(p.min, p.displayCurrency, { compact: true })}–{formatMoney(p.max, p.displayCurrency, { compact: true })}</span>
        )}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-400">
        {p.classification === 'sample' ? <SampleTag /> : <span>{PRICE_CLASS_LABEL[p.classification]}</span>}
        <span>{market?.name} market{p.conversionApplied ? ` · shown in ${p.displayCurrency}` : ''}</span>
      </div>
    </div>
  )
}
