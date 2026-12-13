import { describe, expect, it } from 'vitest'
import { hardwareById, modelById, prices, quantById, runtimes, fxTable } from '../data'
import { DEFAULT_WORKLOAD, evaluate, kvCacheGB, weightsGB } from './compatibility'
import { convert } from './currency'
import { summarise } from './pricing'
import { calculateCost } from './cost'

const rb = Object.fromEntries(runtimes.map((r) => [r.id, r.backends]))
const m = (id: string) => modelById.get(id)!
const h = (id: string) => hardwareById.get(id)!
const q = (id: string) => quantById.get(id)!

describe('compatibility engine', () => {
  it('computes weight memory from params × bits', () => {
    expect(weightsGB(m('llama-3.1-8b'), q('bf16'))).toBeCloseTo(16.06, 1)
  })
  it('computes GQA KV cache: Llama 3.1 8B @ 8K FP16 = 1.07 GB', () => {
    // 2 * 32 layers * 8 heads * 128 dim * 8192 tokens * 2 bytes
    expect(kvCacheGB(m('llama-3.1-8b'), DEFAULT_WORKLOAD)).toBeCloseTo(1.074, 2)
  })
  it('8B Q4 fits comfortably on a 16 GB card', () => {
    expect(evaluate(m('llama-3.1-8b'), q('gguf-q4_k_m'), h('rtx-4060ti-16'), DEFAULT_WORKLOAD, rb).status).toBe('compatible')
  })
  it('does not call a model compatible just because weights fit', () => {
    // 8B BF16 weights (16 GB) ~ equal 16 GB VRAM; with overhead it must not be "compatible"
    const r = evaluate(m('llama-3.1-8b'), q('bf16'), h('rtx-4060ti-16'), DEFAULT_WORKLOAD, rb)
    expect(r.status).not.toBe('compatible')
  })
  it('70B BF16 on one RTX 4090 needs more GPUs', () => {
    const r = evaluate(m('llama-3.3-70b'), q('bf16'), h('rtx-4090'), DEFAULT_WORKLOAD, rb)
    expect(r.status).toBe('needs-more')
    expect(r.devicesNeeded).toBeGreaterThan(5)
  })
  it('70B FP8 fits on DGX H100', () => {
    expect(['compatible', 'limited']).toContain(evaluate(m('llama-3.3-70b'), q('fp8'), h('dgx-h100'), DEFAULT_WORKLOAD, rb).status)
  })
  it('flags non-native FP8 on Ampere', () => {
    const r = evaluate(m('llama-3.1-8b'), q('fp8'), h('rtx-3090'), DEFAULT_WORKLOAD, rb)
    expect(r.reasons.join(' ')).toMatch(/not native/)
  })
  it('vLLM is not offered on Apple; MLX/llama.cpp are', () => {
    const r = evaluate(m('llama-3.1-8b'), q('gguf-q4_k_m'), h('mac-studio-m3-ultra-96'), DEFAULT_WORKLOAD, rb)
    expect(r.runtimeOptions).toContain('llama.cpp')
    expect(r.runtimeOptions).not.toContain('vllm')
  })
  it('always labels results as estimated', () => {
    expect(evaluate(m('qwen2.5-7b'), q('bf16'), h('rtx-4090'), DEFAULT_WORKLOAD, rb).basis).toBe('estimated')
  })
})

describe('pricing & currency', () => {
  it('market and currency are independent: India prices shown in USD', () => {
    const s = summarise('rtx-4090', 'in', 'USD', prices, fxTable)
    expect(s.market).toBe('in')
    expect(s.displayCurrency).toBe('USD')
    expect(s.conversionApplied).toBe(true)
    expect(s.min).toBeCloseTo(185000 / fxTable.rates.INR, 0)
  })
  it('never upgrades sample data to verified', () => {
    expect(summarise('rtx-4090', 'in', 'INR', prices, fxTable).classification).toBe('sample')
  })
  it('on-request items have no price', () => {
    const s = summarise('h100-sxm', 'in', 'INR', prices, fxTable)
    expect(s.classification).toBe('on-request')
    expect(s.representative).toBeUndefined()
  })
  it('empty market returns none', () => {
    expect(summarise('rtx-4090', 'us', 'USD', prices, fxTable).classification).toBe('none')
  })
  it('round-trips conversion', () => {
    expect(convert(convert(1000, 'INR', 'GBP', fxTable)!, 'GBP', 'INR', fxTable)).toBeCloseTo(1000, 6)
  })
})

describe('cost calculator', () => {
  it('computes electricity and TCO', () => {
    const r = calculateCost({ unitPrice: 100000, units: 2, extraSystemCost: 50000, powerWPerUnit: 500, basePowerW: 0, utilisation: 1, hoursPerDay: 24, tariffPerKWh: 10, maintenancePctPerYear: 0, months: 36, cloudRatePerUnitHour: 100 })
    expect(r.acquisition).toBe(250000)
    expect(r.kWhPerMonth).toBeCloseTo(730.5, 1)
    expect(r.electricityPerMonth).toBeCloseTo(7305, 0)
    expect(r.tco).toBeCloseTo(250000 + 7305 * 36, -1)
    expect(r.cloudPerMonth).toBeCloseTo(146100, 0)
    expect(r.breakEvenMonths).toBeGreaterThan(1)
  })
})
