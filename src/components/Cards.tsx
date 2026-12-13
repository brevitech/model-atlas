import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Cpu, Layers, MemoryStick, Zap } from 'lucide-react'
import type { Hardware, Model } from '../types'
import { HARDWARE_CATEGORIES, MODEL_CATEGORIES } from '../data'
import { fmtCtx, fmtGB, fmtParams } from '../lib/hooks'
import { HardwareVisual } from './HardwareVisual'
import { PriceTag } from './PriceTag'

export function ModelCard({ model, extra }: { model: Model; extra?: ReactNode }) {
  return (
    <Link to={`/models/${model.id}`} className="card card-hover group flex h-full flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-md bg-violet-accent/15 px-2 py-0.5 text-[11px] font-medium text-violet-300">{MODEL_CATEGORIES[model.category]}</span>
        <span className="text-[11px] text-ink-400">{model.developer}</span>
      </div>
      <h3 className="font-semibold leading-snug group-hover:text-cyan-glow">{model.name}</h3>
      <p className="line-clamp-2 text-xs text-ink-400">{model.architecture}</p>
      <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-ink-700 pt-3 text-xs">
        <div><dt className="label">Params</dt><dd className="num text-ink-100">{fmtParams(model.paramsB)}{model.activeParamsB ? <span className="text-ink-400"> /{fmtParams(model.activeParamsB)}</span> : null}</dd></div>
        <div><dt className="label">Context</dt><dd className="num text-ink-100">{fmtCtx(model.contextLength)}</dd></div>
        <div><dt className="label">Licence</dt><dd className="truncate text-ink-100" title={model.licence}>{model.licence.replace(/ (Community )?License| Terms of Use/, '')}</dd></div>
      </dl>
      {extra}
    </Link>
  )
}

export function HardwareCard({ hw, extra }: { hw: Hardware; extra?: ReactNode }) {
  const total = hw.memoryGB * hw.deviceCount
  return (
    <Link to={`/hardware/${hw.id}`} className="card card-hover group flex h-full flex-col overflow-hidden">
      <HardwareVisual hw={hw} className="aspect-[5/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-[11px] text-ink-400">{hw.manufacturer} · {HARDWARE_CATEGORIES[hw.category]}</p>
          <h3 className="font-semibold leading-snug group-hover:text-cyan-glow">{hw.name}</h3>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-xs">
          <div><dt className="label flex items-center gap-1"><MemoryStick className="h-3 w-3" aria-hidden="true" />Mem</dt><dd className="num">{fmtGB(total)}</dd></div>
          <div><dt className="label flex items-center gap-1"><Layers className="h-3 w-3" aria-hidden="true" />BW</dt><dd className="num">{hw.bandwidthGBs >= 1000 ? `${(hw.bandwidthGBs / 1000).toFixed(1)} TB/s` : `${hw.bandwidthGBs} GB/s`}</dd></div>
          <div><dt className="label flex items-center gap-1"><Zap className="h-3 w-3" aria-hidden="true" />Power</dt><dd className="num">{hw.powerW >= 1000 ? `${(hw.powerW / 1000).toFixed(1)} kW` : `${hw.powerW} W`}</dd></div>
        </dl>
        {extra}
        <div className="mt-auto border-t border-ink-700 pt-3"><PriceTag hardwareId={hw.id} compact /></div>
      </div>
    </Link>
  )
}

export function MiniHardware({ hw }: { hw: Hardware }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Cpu className="h-4 w-4 text-cyan-glow" aria-hidden="true" />
      <span className="font-medium">{hw.name}</span>
      <span className="num text-xs text-ink-400">{fmtGB(hw.memoryGB * hw.deviceCount)}</span>
    </span>
  )
}
