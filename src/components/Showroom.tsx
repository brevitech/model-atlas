import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Box, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react'
import type { Hardware } from '../types'
import { hasWebGL, useReducedMotion } from '../lib/hooks'
import { HardwareVisual } from './HardwareVisual'
import type { ShowroomHandle } from './Showroom3DScene'

const Scene = lazy(() => import('./Showroom3DScene'))

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** 3D preview with lazy loading, mouse/touch orbit, zoom & reset, and static fallback. */
export function Showroom({ hw, className = 'aspect-[4/3] sm:aspect-[16/10]', autoStart = false }: { hw: Hardware; className?: string; autoStart?: boolean }) {
  const reduced = useReducedMotion()
  const [active, setActive] = useState(autoStart)
  const [spin, setSpin] = useState(!reduced)
  const [gl] = useState(() => typeof window !== 'undefined' && hasWebGL())
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ShowroomHandle>(null)

  // Start loading 3D only when the viewer scrolls into view.
  useEffect(() => {
    if (active || !gl || !host.current) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setActive(true); io.disconnect() } }, { rootMargin: '200px' })
    io.observe(host.current)
    return () => io.disconnect()
  }, [active, gl])
  useEffect(() => { if (reduced) setSpin(false) }, [reduced])

  const fallback = <HardwareVisual hw={hw} className="h-full w-full" />

  return (
    <div ref={host} className={`card relative overflow-hidden ${className}`}>
      {gl && active ? (
        <GLBoundary fallback={fallback}>
          <Suspense fallback={<div className="relative h-full w-full">{fallback}<div className="absolute inset-0 grid place-items-center text-xs text-ink-300"><span className="animate-pulse">Loading 3D preview…</span></div></div>}>
            <div className="h-full w-full touch-none" aria-label={`Interactive 3D schematic of ${hw.name}. Drag to rotate, pinch or use buttons to zoom.`} role="img">
              <Scene ref={scene} hw={hw} spin={spin} />
            </div>
          </Suspense>
        </GLBoundary>
      ) : fallback}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-2.5">
        <span className="rounded-md bg-ink-950/70 px-2 py-1 text-[10px] tracking-wider text-ink-300 uppercase backdrop-blur">
          <Box className="mr-1 inline h-3 w-3" aria-hidden="true" />{gl ? 'Generic 3D schematic' : 'Static fallback (WebGL unavailable)'}
        </span>
      </div>
      {gl && active && (
        <div className="absolute right-2.5 bottom-2.5 flex gap-1.5">
          {[
            { label: spin ? 'Pause rotation' : 'Auto-rotate', icon: spin ? Pause : Play, on: () => setSpin((s) => !s) },
            { label: 'Zoom in', icon: Plus, on: () => scene.current?.zoom(1) },
            { label: 'Zoom out', icon: Minus, on: () => scene.current?.zoom(-1) },
            { label: 'Reset view', icon: RotateCcw, on: () => scene.current?.reset() },
          ].map(({ label, icon: Icon, on }) => (
            <button key={label} type="button" onClick={on} aria-label={label} title={label}
              className="grid h-11 w-11 place-items-center rounded-lg border border-ink-600 bg-ink-950/80 text-ink-200 backdrop-blur hover:border-cyan-glow hover:text-cyan-glow">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      {gl && !active && (
        <button type="button" className="btn btn-ghost absolute bottom-3 left-1/2 -translate-x-1/2" onClick={() => setActive(true)}>Load 3D preview</button>
      )}
    </div>
  )
}
