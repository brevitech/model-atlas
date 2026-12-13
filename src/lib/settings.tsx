import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_WORKLOAD, type Workload } from '../engine/compatibility'

interface Settings {
  market: string
  currency: string
  workload: Workload
  setMarket(m: string): void
  setCurrency(c: string): void
  setWorkload(w: Workload): void
}

const Ctx = createContext<Settings | null>(null)

function usePersisted<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* storage unavailable */ }
  }, [key, v])
  return [v, setV] as const
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  // Market and currency are deliberately independent: changing one never changes the other.
  const [market, setMarket] = usePersisted('ma.market', 'in')
  const [currency, setCurrency] = usePersisted('ma.currency', 'INR')
  const [workload, setWorkload] = usePersisted<Workload>('ma.workload', DEFAULT_WORKLOAD)
  const value = useMemo(() => ({ market, currency, workload, setMarket, setCurrency, setWorkload }), [market, currency, workload, setMarket, setCurrency, setWorkload])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSettings() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useSettings outside SettingsProvider')
  return s
}
