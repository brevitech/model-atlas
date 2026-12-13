import { hardware, models, MODEL_CATEGORIES, HARDWARE_CATEGORIES } from '../data'

export interface SearchHit { type: 'model' | 'hardware'; id: string; title: string; subtitle: string; href: string; score: number }

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim()

export function search(query: string, limit = 12): SearchHit[] {
  const q = norm(query)
  if (!q) return []
  const terms = q.split(' ')
  const score = (hay: string, title: string) => {
    const h = norm(hay)
    if (!terms.every((t) => h.includes(t))) return 0
    const t = norm(title)
    return (t.startsWith(q) ? 3 : 0) + (t.includes(q) ? 2 : 0) + 1
  }
  const hits: SearchHit[] = []
  for (const m of models) {
    const s = score(`${m.name} ${m.developer} ${m.architecture} ${MODEL_CATEGORIES[m.category]} ${m.licence} ${m.modalities.join(' ')}`, m.name)
    if (s) hits.push({ type: 'model', id: m.id, title: m.name, subtitle: `${m.developer} · ${MODEL_CATEGORIES[m.category]}`, href: `/models/${m.id}`, score: s })
  }
  for (const h of hardware) {
    const s = score(`${h.name} ${h.manufacturer} ${HARDWARE_CATEGORIES[h.category]} ${h.memoryType ?? ''} ${h.memoryGB * h.deviceCount}gb`, h.name)
    if (s) hits.push({ type: 'hardware', id: h.id, title: h.name, subtitle: `${h.manufacturer} · ${HARDWARE_CATEGORIES[h.category]}`, href: `/hardware/${h.id}`, score: s })
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit)
}
