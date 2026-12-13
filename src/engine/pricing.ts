// Pricing engine: aggregates listings for a market and converts for display.
// Market (where prices come from) and currency (how they are shown) are independent.
import type { CloudRate, FxTable, PriceClass, PriceListing } from '../types'
import { convert } from './currency'

export const PRICE_CLASS_LABEL: Record<PriceClass, string> = {
  verified: 'Verified listing price',
  observed: 'Observed market price',
  'estimated-range': 'Estimated market range',
  'on-request': 'Unavailable / price on request',
  sample: 'Illustrative sample — not a real listing',
}

export interface PriceSummary {
  hardwareId: string
  market: string
  listings: (PriceListing & { displayPrice?: number })[]
  min?: number
  max?: number
  /** Median of priced listings — representative, not a quote. */
  representative?: number
  displayCurrency: string
  classification: PriceClass | 'none'
  conversionApplied: boolean
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** Weakest classification among listings wins, so estimates are never shown as verified. */
const CLASS_STRENGTH: PriceClass[] = ['verified', 'observed', 'estimated-range', 'sample', 'on-request']

export function summarise(
  hardwareId: string,
  market: string,
  displayCurrency: string,
  listings: PriceListing[],
  fx: FxTable,
): PriceSummary {
  const ls = listings
    .filter((l) => l.hardwareId === hardwareId && l.market === market)
    .map((l) => ({ ...l, displayPrice: l.price !== undefined ? convert(l.price, l.currency, displayCurrency, fx) : undefined }))
  const priced = ls.map((l) => l.displayPrice).filter((p): p is number => p !== undefined)
  const classes = ls.map((l) => l.classification)
  const classification: PriceClass | 'none' = ls.length === 0
    ? 'none'
    : priced.length === 0
      ? 'on-request'
      : CLASS_STRENGTH.slice().reverse().find((c) => c !== 'on-request' && classes.includes(c)) ?? 'on-request'
  return {
    hardwareId, market, listings: ls, displayCurrency, classification,
    min: priced.length ? Math.min(...priced) : undefined,
    max: priced.length ? Math.max(...priced) : undefined,
    representative: priced.length ? median(priced) : undefined,
    conversionApplied: ls.some((l) => l.currency !== displayCurrency),
  }
}

export function cloudRateFor(hardwareId: string, market: string, displayCurrency: string, rates: CloudRate[], fx: FxTable) {
  const r = rates.find((x) => x.hardwareId === hardwareId && x.market === market)
  if (!r) return undefined
  return { ...r, display: convert(r.perGpuHour, r.currency, displayCurrency, fx) }
}
