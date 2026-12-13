import { useMemo, useSyncExternalStore } from 'react'
import { fxTable, prices, cloudRates, runtimes } from '../data'
import { summarise, cloudRateFor } from '../engine/pricing'
import { useSettings } from './settings'

export const runtimeBackends: Record<string, string[]> = Object.fromEntries(runtimes.map((r) => [r.id, r.backends]))

export function usePrice(hardwareId: string) {
  const { market, currency } = useSettings()
  return useMemo(() => summarise(hardwareId, market, currency, prices, fxTable), [hardwareId, market, currency])
}

export function useCloudRate(hardwareId: string) {
  const { market, currency } = useSettings()
  return useMemo(() => cloudRateFor(hardwareId, market, currency, cloudRates, fxTable), [hardwareId, market, currency])
}

function subscribeMq(q: string) {
  return (cb: () => void) => {
    const m = window.matchMedia(q)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  }
}
export function useMediaQuery(q: string) {
  const sub = useMemo(() => subscribeMq(q), [q])
  return useSyncExternalStore(sub, () => window.matchMedia(q).matches, () => false)
}
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')

let webglCache: boolean | undefined
export function hasWebGL(): boolean {
  if (webglCache !== undefined) return webglCache
  try {
    const c = document.createElement('canvas')
    webglCache = !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    webglCache = false
  }
  return webglCache
}

export const fmtGB = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} TB` : n >= 10 ? `${n.toFixed(0)} GB` : `${n.toFixed(1)} GB`)
export const fmtParams = (b: number) => (b >= 1 ? `${b % 1 === 0 ? b : b.toFixed(1)}B` : `${Math.round(b * 1000)}M`)
export const fmtCtx = (n?: number) => (n ? (n >= 1024 ? `${Math.round(n / 1024)}K` : `${n}`) : '—')
