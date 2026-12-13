// Model ⇄ hardware compatibility engine. Pure functions, no UI imports.
// All outputs are ESTIMATES derived from published specs — never benchmarks.
import type { Hardware, Model, Precision, Quantisation } from '../types'

export type CompatStatus = 'compatible' | 'limited' | 'needs-more' | 'not-recommended'

export const STATUS_LABEL: Record<CompatStatus, string> = {
  compatible: 'Compatible',
  limited: 'Compatible with limitations',
  'needs-more': 'Requires more memory / GPUs',
  'not-recommended': 'Not recommended',
}

export interface Workload {
  contextTokens: number
  batchSize: number
  /** Bytes per KV element (2 = FP16 cache, 1 = FP8/Q8 cache). */
  kvBytes: number
}

export const DEFAULT_WORKLOAD: Workload = { contextTokens: 8192, batchSize: 1, kvBytes: 2 }

export interface MemoryBreakdown {
  weightsGB: number
  kvCacheGB: number
  overheadGB: number
  totalGB: number
}

export interface CompatResult {
  status: CompatStatus
  memory: MemoryBreakdown
  /** Memory the configuration can realistically give the model, GB. */
  usableGB: number
  /** Devices (of this hardware's per-device size) needed to fit. */
  devicesNeeded: number
  /** Largest context that fits at this batch size (LLMs), or undefined. */
  maxContextFit?: number
  /** Theoretical decode upper bound (tokens/s, batch 1); estimate. */
  estTokensPerSec?: number
  reasons: string[]
  runtimeOptions: string[]
  /** Always 'estimated' in this prototype — no tested results are stored. */
  basis: 'estimated' | 'tested'
}

const GB = 1e9
/** Fraction of per-device memory realistically available to a model. */
export function usableFraction(hw: Hardware): number {
  if (hw.memoryKind === 'unified') return hw.manufacturer === 'Apple' ? 0.75 : 0.85
  if (hw.memoryKind === 'system') return 0.8
  return 0.92
}
const FIXED_RUNTIME_GB = 0.8 // CUDA/Metal context, allocator slack, tokenizer etc.
const ACTIVATION_FRACTION = 0.06 // activations & temp buffers as a share of weights
/** Effective fraction of peak bandwidth reached during decode (heuristic). */
const BANDWIDTH_EFFICIENCY = 0.6
const MAX_DEVICES_SENSIBLE = 64

export function weightsGB(model: Model, q: Quantisation): number {
  return (model.paramsB * 1e9 * q.bitsPerWeight) / 8 / GB
}

export function kvCacheGB(model: Model, w: Workload): number {
  if (!model.kv) return 0
  const perLayer = model.kv.kvElementsPerTokenPerLayer ?? 2 * model.kv.kvHeads * model.kv.headDim
  const ctx = Math.min(w.contextTokens, model.contextLength ?? w.contextTokens)
  return (perLayer * model.kv.layers * ctx * w.batchSize * w.kvBytes) / GB
}

export function memoryBreakdown(model: Model, q: Quantisation, w: Workload): MemoryBreakdown {
  const weights = weightsGB(model, q)
  const kv = kvCacheGB(model, w)
  const overhead = FIXED_RUNTIME_GB + weights * ACTIVATION_FRACTION + (model.workloadOverheadGB ?? 0) * Math.max(1, w.batchSize ** 0.5)
  return { weightsGB: weights, kvCacheGB: kv, overheadGB: overhead, totalGB: weights + kv + overhead }
}

/** Maximum context that fits in `budgetGB` after weights and overhead. */
export function maxContextFor(model: Model, q: Quantisation, w: Workload, budgetGB: number): number | undefined {
  if (!model.kv || !model.contextLength) return undefined
  const base = memoryBreakdown(model, q, { ...w, contextTokens: 0 })
  const perToken = kvCacheGB(model, { ...w, contextTokens: 1 })
  const free = budgetGB - base.totalGB
  if (free <= 0 || perToken <= 0) return 0
  return Math.min(model.contextLength, Math.floor(free / perToken))
}

const PRECISION_RANK: Precision[] = ['FP4', 'INT4', 'INT8', 'FP8', 'FP16', 'BF16', 'FP32']

function runtimeOptions(model: Model, q: Quantisation, hw: Hardware, runtimeBackends: Record<string, string[]>): string[] {
  return q.runtimes.filter(
    (r) => model.runtimes.includes(r) && (runtimeBackends[r] ?? []).some((b) => hw.backends.includes(b)),
  )
}

export function evaluate(
  model: Model,
  q: Quantisation,
  hw: Hardware,
  w: Workload,
  runtimeBackends: Record<string, string[]>,
): CompatResult {
  const reasons: string[] = []
  const memory = memoryBreakdown(model, q, w)
  const perDevice = hw.memoryGB * usableFraction(hw)
  const usable = perDevice * hw.deviceCount
  // Splitting across devices duplicates some buffers; add 5% per extra device.
  const needOnN = (n: number) => memory.totalGB * (1 + 0.05 * (n - 1))
  let devicesNeeded = 1
  while (needOnN(devicesNeeded) > perDevice * devicesNeeded && devicesNeeded < 10_000) devicesNeeded++

  const rts = runtimeOptions(model, q, hw, runtimeBackends)
  const nativePrecision = hw.precisions.includes(q.requires) || (q.requires === 'FP16' && hw.precisions.includes('BF16'))

  // Throughput upper bound: bytes of ACTIVE weights read per generated token.
  let estTokensPerSec: number | undefined
  if (model.kv) {
    const activeGB = ((model.activeParamsB ?? model.paramsB) * 1e9 * q.bitsPerWeight) / 8 / GB
    const effBw = hw.bandwidthGBs * Math.min(hw.deviceCount, devicesNeeded) * BANDWIDTH_EFFICIENCY
    estTokensPerSec = effBw / Math.max(activeGB + memory.kvCacheGB / Math.max(1, w.batchSize), 0.01)
  }

  const fitsTotal = needOnN(Math.min(hw.deviceCount, Math.max(devicesNeeded, 1))) <= usable && devicesNeeded <= hw.deviceCount
  const maxCtx = maxContextFor(model, q, w, hw.deviceCount > 1 ? usable / (1 + 0.05 * (hw.deviceCount - 1)) : perDevice)

  let status: CompatStatus
  if (rts.length === 0) {
    status = 'not-recommended'
    reasons.push(`No supported runtime for ${q.label} on ${hw.backends.join('/')} backends.`)
  } else if (fitsTotal) {
    const headroom = 1 - needOnN(Math.max(1, Math.min(devicesNeeded, hw.deviceCount))) / (perDevice * Math.max(1, Math.min(devicesNeeded, hw.deviceCount)))
    status = 'compatible'
    if (headroom < 0.1) { status = 'limited'; reasons.push('Less than 10% memory headroom; long prompts or other apps may cause OOM.') }
    if (devicesNeeded > 1) { status = 'limited'; reasons.push(`Model must be split across ${devicesNeeded} devices (tensor/pipeline parallel).`) }
    if (hw.memoryKind === 'system') { status = 'limited'; reasons.push('CPU-only inference: functional but slow.') }
  } else if (model.kv && maxCtx !== undefined && maxCtx >= 2048 && w.contextTokens > maxCtx) {
    status = 'limited'
    reasons.push(`Fits only with a reduced context of ~${maxCtx.toLocaleString()} tokens (requested ${w.contextTokens.toLocaleString()}).`)
  } else if (devicesNeeded <= MAX_DEVICES_SENSIBLE && hw.memoryKind === 'dedicated') {
    status = 'needs-more'
    reasons.push(`Needs ~${memory.totalGB.toFixed(1)} GB; this configuration offers ~${usable.toFixed(1)} GB usable. About ${devicesNeeded}x ${hw.memoryGB} GB devices required.`)
  } else if (hw.memoryKind !== 'dedicated' && memory.totalGB <= hw.memoryGB) {
    status = 'needs-more'
    reasons.push(`Needs ~${memory.totalGB.toFixed(1)} GB, above the ~${usable.toFixed(0)} GB the OS normally allows for models. A larger memory configuration is required.`)
  } else {
    status = 'not-recommended'
    reasons.push(`Needs ~${memory.totalGB.toFixed(0)} GB — far beyond this configuration.`)
  }

  if (status !== 'not-recommended' && rts.length > 0 && !nativePrecision) {
    reasons.push(`${q.requires} is not native on this hardware; runtime will emulate or upcast (slower, more memory).`)
    if (status === 'compatible') status = 'limited'
  }
  if ((status === 'compatible' || status === 'limited') && estTokensPerSec !== undefined && estTokensPerSec < 3) {
    reasons.push(`Estimated decode upper bound ~${estTokensPerSec.toFixed(1)} tok/s — too slow for interactive use.`)
    status = 'not-recommended'
  }
  if (status === 'compatible') reasons.push('Weights, KV cache and runtime overhead fit with headroom.')

  return {
    status, memory, usableGB: usable, devicesNeeded, maxContextFit: maxCtx,
    estTokensPerSec, reasons, runtimeOptions: rts, basis: 'estimated',
  }
}

const STATUS_ORDER: CompatStatus[] = ['compatible', 'limited', 'needs-more', 'not-recommended']
export const statusRank = (s: CompatStatus) => STATUS_ORDER.indexOf(s)

/** Best quantisation of a model for a given hardware (highest precision that is fully compatible). */
export function bestFit(model: Model, quants: Quantisation[], hw: Hardware, w: Workload, rb: Record<string, string[]>) {
  const results = quants.map((q) => ({ q, r: evaluate(model, q, hw, w, rb) }))
  results.sort((a, b) => statusRank(a.r.status) - statusRank(b.r.status) || b.q.bitsPerWeight - a.q.bitsPerWeight)
  return results[0]
}

export { PRECISION_RANK }
