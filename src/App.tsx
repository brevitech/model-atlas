import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { SettingsProvider } from './lib/settings'
import Home from './pages/Home'

// Route-level code splitting keeps the first load light.
const Models = lazy(() => import('./pages/Models'))
const ModelDetail = lazy(() => import('./pages/ModelDetail'))
const HardwarePage = lazy(() => import('./pages/HardwarePage'))
const HardwareDetail = lazy(() => import('./pages/HardwareDetail'))
const Compatibility = lazy(() => import('./pages/Compatibility'))
const Compare = lazy(() => import('./pages/Compare'))
const Cost = lazy(() => import('./pages/Cost'))
const About = lazy(() => import('./pages/About'))
const Legal = lazy(() => import('./pages/Legal'))
const NotFound = lazy(() => import('./pages/NotFound'))

const Loading = () => <div className="grid min-h-[50vh] place-items-center text-sm text-ink-400" role="status">Loading…</div>

export default function App() {
  return (
    <SettingsProvider>
      <HashRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="models" element={<Models />} />
              <Route path="models/:id" element={<ModelDetail />} />
              <Route path="hardware" element={<HardwarePage />} />
              <Route path="hardware/:id" element={<HardwareDetail />} />
              <Route path="compatibility" element={<Compatibility />} />
              <Route path="compare" element={<Compare />} />
              <Route path="cost" element={<Cost />} />
              <Route path="about" element={<About />} />
              <Route path="legal/:doc" element={<Legal />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </SettingsProvider>
  )
}
