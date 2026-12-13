import type { FxTable } from '../types'

/** Convert between currencies via the table's base. Returns undefined if a rate is missing. */
export function convert(amount: number, from: string, to: string, fx: FxTable): number | undefined {
  if (from === to) return amount
  const rf = fx.rates[from]
  const rt = fx.rates[to]
  if (!rf || !rt) return undefined
  return (amount / rf) * rt
}

export function formatMoney(amount: number | undefined, currency: string, opts: { compact?: boolean } = {}): string {
  if (amount === undefined || Number.isNaN(amount)) return '—'
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: amount < 100 ? 2 : 0,
    notation: opts.compact ? 'compact' : 'standard',
  }).format(amount)
}

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'] as const
