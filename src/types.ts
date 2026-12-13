// Core domain types. Data lives in src/data/*.json; logic lives in src/engine/*.

export type ModelCategory =
  | 'llm'
  | 'vision'
  | 'multimodal'
  | 'speech'
  | 'embedding'
  | 'image-gen'
  | 'video-gen'

export type Precision = 'FP32' | 'FP16' | 'BF16' | 'FP8' | 'INT8' | 'INT4' | 'FP4'

export interface SourceRef {
  label: string
  url: string
}

/** Transformer shape used for KV-cache estimation (decoder LLM / VLM only). */
export interface KvShape {
  layers: number
  kvHeads: number
  headDim: number
  /** For MLA-style compressed caches: elements cached per token per layer (overrides 2*kvHeads*headDim). */
  kvElementsPerTokenPerLayer?: number
}

export interface Model {
  id: string
  name: string
  developer: string
  category: ModelCategory
  architecture: string
  /** Total parameters, billions. */
  paramsB: number
  /** Active parameters per token, billions (MoE). Defaults to paramsB. */
  activeParamsB?: number
  contextLength?: number
  modalities: string[]
  licence: string
  quantisations: string[] // ids into quantisations.json
  runtimes: string[]
  kv?: KvShape
  /**
   * Heuristic extra working memory (GB) for non-autoregressive workloads
   * (diffusion activations, VAE decode, audio buffers). Estimate only.
   */
  workloadOverheadGB?: number
  source: SourceRef
  featured?: boolean
  notes?: string
}

export interface Quantisation {
  id: string
  label: string
  family: 'native' | 'gguf' | 'weight-only' | 'fp8'
  /** Average stored bits per weight incl. scales/metadata (approximate). */
  bitsPerWeight: number
  /** Hardware precision needed for native execution. */
  requires: Precision
  runtimes: string[]
  note?: string
}

export type HardwareCategory =
  | 'geforce'
  | 'rtx-pro'
  | 'nvidia-dc'
  | 'amd'
  | 'intel'
  | 'apple'
  | 'cpu'
  | 'workstation'
  | 'server'
  | 'multi-gpu'
  | 'rack'
  | 'accelerator'

export type MemoryKind = 'dedicated' | 'unified' | 'system'

export interface Hardware {
  id: string
  name: string
  manufacturer: string
  category: HardwareCategory
  /** Memory per device in GB. */
  memoryGB: number
  memoryKind: MemoryKind
  memoryType?: string
  /** Number of accelerators in this configuration (1 for a single card). */
  deviceCount: number
  /** Per-device memory bandwidth GB/s. */
  bandwidthGBs: number
  compute: { label: string; value: string }[]
  /** Typical board / system power in watts (whole configuration). */
  powerW: number
  connectivity: string[]
  precisions: Precision[]
  backends: string[] // cuda | rocm | oneapi | metal | cpu
  /** Optional host RAM (GB) available for CPU offload in systems. */
  systemRamGB?: number
  image?: { src: string; credit: string; licence: string }
  model3d?: 'gpu' | 'workstation' | 'server' | 'rack' | 'compact' | 'chip'
  launchPriceUSD?: { value: number; source: SourceRef }
  /** Ids of component hardware when this is a derived configuration. */
  composedOf?: { id: string; count: number }[]
  source: SourceRef
  featured?: boolean
  notes?: string
}

export type PriceClass = 'verified' | 'observed' | 'estimated-range' | 'on-request' | 'sample'

export interface PriceListing {
  hardwareId: string
  market: string
  seller: string
  price?: number
  currency: string
  url?: string
  lastChecked?: string
  availability?: 'in-stock' | 'limited' | 'out-of-stock' | 'unknown'
  classification: PriceClass
  affiliate?: boolean
}

export interface CloudRate {
  hardwareId: string
  market: string
  provider: string
  perGpuHour: number
  currency: string
  classification: PriceClass
  url?: string
  lastChecked?: string
}

export interface Market {
  id: string
  name: string
  currency: string
  enabled: boolean
  electricityTariff: { value: number; currency: string; classification: PriceClass; note: string }
}

export interface FxTable {
  base: string
  rates: Record<string, number>
  source: string
  sourceUrl?: string
  updated: string
  classification: PriceClass
}

export interface Runtime {
  id: string
  name: string
  backends: string[]
  formats: string[] // quant families
  url: string
}
