// Heavy module: only loaded on demand (React.lazy) so three.js never blocks first paint.
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei'
import { forwardRef, useImperativeHandle, useRef } from 'react'
import type { Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { Hardware } from '../types'

export interface ShowroomHandle { zoom(dir: 1 | -1): void; reset(): void }

const DARK = '#151a23'
const MID = '#2a3342'

function accentFor(hw: Hardware) {
  if (hw.manufacturer.startsWith('AMD')) return '#f87171'
  if (hw.manufacturer === 'Intel') return '#60a5fa'
  if (hw.manufacturer === 'Apple') return '#e5e7eb'
  return '#22d3ee'
}

function Fan({ x, accent }: { x: number; accent: string }) {
  const ref = useRef<Group>(null)
  useFrame((_, d) => { if (ref.current) ref.current.rotation.z += d * 4 })
  return (
    <group position={[x, 0, 0.21]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.42, 0.42, 0.04, 40]} /><meshStandardMaterial color="#0b0e13" metalness={0.4} roughness={0.6} /></mesh>
      <group ref={ref}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} rotation={[0, 0, (i / 9) * Math.PI * 2]} position={[0, 0, 0.03]}>
            <boxGeometry args={[0.06, 0.36, 0.01]} /><meshStandardMaterial color={MID} metalness={0.3} roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.04]}><circleGeometry args={[0.1, 24]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6} /></mesh>
      </group>
    </group>
  )
}

function GpuCard({ accent }: { accent: string }) {
  return (
    <group>
      <RoundedBox args={[3, 1.2, 0.4]} radius={0.08}><meshStandardMaterial color={DARK} metalness={0.7} roughness={0.35} /></RoundedBox>
      <Fan x={-0.95} accent={accent} /><Fan x={0} accent={accent} /><Fan x={0.95} accent={accent} />
      <mesh position={[0, -0.61, 0]}><boxGeometry args={[3, 0.02, 0.41]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} /></mesh>
      <mesh position={[-0.5, -0.68, -0.1]}><boxGeometry args={[1.6, 0.14, 0.05]} /><meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.2} /></mesh>
      <mesh position={[1.53, 0, 0]}><boxGeometry args={[0.06, 1.3, 0.45]} /><meshStandardMaterial color="#8a93a3" metalness={0.9} roughness={0.25} /></mesh>
    </group>
  )
}

function Chip({ accent }: { accent: string }) {
  return (
    <group rotation={[-0.5, 0, 0]}>
      <RoundedBox args={[2.2, 2.2, 0.12]} radius={0.04}><meshStandardMaterial color="#0f3d2e" metalness={0.3} roughness={0.6} /></RoundedBox>
      <RoundedBox args={[1.1, 1.1, 0.12]} radius={0.03} position={[0, 0, 0.1]}><meshStandardMaterial color="#9aa3b2" metalness={0.95} roughness={0.15} /></RoundedBox>
      {[-0.75, 0.75].flatMap((x) => [-0.55, 0, 0.55].map((y) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.1]}><boxGeometry args={[0.3, 0.42, 0.08]} /><meshStandardMaterial color={MID} metalness={0.6} roughness={0.3} emissive={accent} emissiveIntensity={0.08} /></mesh>
      )))}
    </group>
  )
}

function Compact({ accent }: { accent: string }) {
  return (
    <group>
      <RoundedBox args={[2, 0.9, 2]} radius={0.2} smoothness={6}><meshStandardMaterial color="#b8bec8" metalness={0.9} roughness={0.25} /></RoundedBox>
      <mesh position={[0.7, -0.2, 1.01]}><circleGeometry args={[0.035, 16]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} /></mesh>
    </group>
  )
}

function Tower({ accent, cards }: { accent: string; cards: number }) {
  return (
    <group>
      <RoundedBox args={[1.2, 2.6, 2.4]} radius={0.06}><meshStandardMaterial color={DARK} metalness={0.6} roughness={0.4} /></RoundedBox>
      {Array.from({ length: Math.min(cards, 4) }).map((_, i) => (
        <mesh key={i} position={[0.61, 0.7 - i * 0.45, 0]}><boxGeometry args={[0.02, 0.32, 2]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.8} transparent opacity={0.85} /></mesh>
      ))}
      <mesh position={[0, 0, 1.21]}><planeGeometry args={[1.0, 2.4]} /><meshStandardMaterial color="#0b0e13" metalness={0.2} roughness={0.1} transparent opacity={0.6} /></mesh>
    </group>
  )
}

function Server({ accent, units = 1 }: { accent: string; units?: number }) {
  return (
    <group>
      {Array.from({ length: units }).map((_, u) => (
        <group key={u} position={[0, (u - (units - 1) / 2) * 0.62, 0]}>
          <RoundedBox args={[3, 0.5, 2]} radius={0.03}><meshStandardMaterial color={DARK} metalness={0.7} roughness={0.35} /></RoundedBox>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[-1.2 + i * 0.34, 0, 1.01]}><planeGeometry args={[0.26, 0.34]} /><meshStandardMaterial color={MID} emissive={accent} emissiveIntensity={0.25} /></mesh>
          ))}
          <mesh position={[1.4, 0.15, 1.01]}><circleGeometry args={[0.025, 12]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Rack({ accent }: { accent: string }) {
  return (
    <group>
      <mesh><boxGeometry args={[3.4, 3.4, 2.2]} /><meshStandardMaterial color="#0b0e13" metalness={0.5} roughness={0.5} wireframe /></mesh>
      <group scale={0.95}><Server accent={accent} units={4} /></group>
    </group>
  )
}

function Model({ hw, spin }: { hw: Hardware; spin: boolean }) {
  const ref = useRef<Group>(null)
  useFrame((_, d) => { if (spin && ref.current) ref.current.rotation.y += d * 0.35 })
  const accent = accentFor(hw)
  const kind = hw.model3d ?? 'gpu'
  return (
    <group ref={ref}>
      {kind === 'gpu' && <GpuCard accent={accent} />}
      {kind === 'chip' && <Chip accent={accent} />}
      {kind === 'compact' && <Compact accent={accent} />}
      {kind === 'workstation' && <Tower accent={accent} cards={hw.deviceCount} />}
      {kind === 'server' && <Server accent={accent} />}
      {kind === 'rack' && <Rack accent={accent} />}
    </group>
  )
}

const Scene = forwardRef<ShowroomHandle, { hw: Hardware; spin: boolean }>(function Scene({ hw, spin }, ref) {
  const controls = useRef<OrbitControlsImpl>(null)
  useImperativeHandle(ref, () => ({
    zoom(dir) {
      const c = controls.current
      if (!c) return
      const cam = c.object
      const k = dir > 0 ? 0.8 : 1.25
      cam.position.sub(c.target).multiplyScalar(k).add(c.target)
      c.update()
    },
    reset() { controls.current?.reset() },
  }))
  return (
    <Canvas camera={{ position: [3.2, 1.6, 4.2], fov: 40 }} dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: 'low-power' }}>
      <color attach="background" args={['#07090c']} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#9fdcff", "#0b0e13", 0.6]} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <pointLight position={[-4, 1, -3]} intensity={30} color="#8b5cf6" />
      <pointLight position={[3, -1, 3]} intensity={20} color="#22d3ee" />
      <Model hw={hw} spin={spin} />
      <ContactShadows position={[0, -1.6, 0]} opacity={0.5} scale={10} blur={2.4} far={4} />
      <OrbitControls ref={controls} enablePan={false} minDistance={2.5} maxDistance={10} makeDefault />
    </Canvas>
  )
})

export default Scene
