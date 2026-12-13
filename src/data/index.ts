// Typed access to the static JSON catalogue. Swap these imports for adapter
// calls (src/adapters) once live integrations exist.
import type { CloudRate, FxTable, Hardware, Market, Model, PriceListing, Quantisation, Runtime } from '../types'
import modelsJson from './models.json'
import hardwareJson from './hardware.json'
import quantJson from './quantisations.json'
import runtimesJson from './runtimes.json'
import pricesJson from './prices.json'
import cloudJson from './cloud-rates.json'
import marketsJson from './markets.json'
import fxJson from './fx-rates.json'
import sourcesJson from './sources.json'

export const models = modelsJson as Model[]
export const hardware = hardwareJson as Hardware[]
export const quantisations = quantJson as Quantisation[]
export const runtimes = runtimesJson as Runtime[]
export const prices = pricesJson as PriceListing[]
export const cloudRates = cloudJson as CloudRate[]
export const markets = marketsJson as Market[]
export const fxTable = fxJson as FxTable
export const dataSources = sourcesJson as {
  id: string; name: string; kind: string; url?: string; status: string; note?: string
}[]

export const DATA_UPDATED = '2026-12-13'

const byId = <T extends { id: string }>(xs: T[]) => new Map(xs.map((x) => [x.id, x]))
export const modelById = byId(models)
export const hardwareById = byId(hardware)
export const quantById = byId(quantisations)
export const runtimeById = byId(runtimes)
export const marketById = byId(markets)

export const MODEL_CATEGORIES: Record<Model['category'], string> = {
  llm: 'Large Language Models',
  vision: 'Vision',
  multimodal: 'Multimodal',
  speech: 'Speech & Audio',
  embedding: 'Embedding',
  'image-gen': 'Image Generation',
  'video-gen': 'Video Generation',
}

export const HARDWARE_CATEGORIES: Record<Hardware['category'], string> = {
  geforce: 'NVIDIA GeForce',
  'rtx-pro': 'NVIDIA RTX Professional',
  'nvidia-dc': 'NVIDIA Data Centre',
  amd: 'AMD Radeon & Instinct',
  intel: 'Intel Arc',
  apple: 'Apple Silicon',
  cpu: 'CPUs',
  workstation: 'AI Workstations',
  server: 'GPU Servers',
  'multi-gpu': 'Multi-GPU Configurations',
  rack: 'AI Server Racks',
  accelerator: 'Specialised Accelerators',
}
