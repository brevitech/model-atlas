import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { AtlasMark, BrevitechLogo } from './Logo'
import { SearchBox } from './SearchBox'
import { MarketCurrency } from './MarketCurrency'
import { DATA_UPDATED, fxTable } from '../data'

export const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/models', label: 'Explore Models' },
  { to: '/hardware', label: 'Explore Hardware' },
  { to: '/compatibility', label: 'Compatibility' },
  { to: '/compare', label: 'Compare' },
  { to: '/cost', label: 'Cost Explorer' },
  { to: '/about', label: 'About' },
]

function Header() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false); setSearchOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-ink-800 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Model Atlas home">
          <AtlasMark />
          <span className="leading-none">
            <span className="block text-sm font-bold tracking-[0.18em]">MODEL ATLAS</span>
            <BrevitechLogo className="mt-0.5 scale-90 origin-left" />
          </span>
        </Link>
        <nav aria-label="Primary" className="ml-2 hidden flex-1 items-center gap-0.5 xl:flex">
          {NAV.slice(1).map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `rounded-lg px-2.5 py-2 text-sm whitespace-nowrap transition ${isActive ? 'bg-ink-800 text-cyan-glow' : 'text-ink-300 hover:text-ink-100'}`}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden lg:block"><MarketCurrency /></div>
          <button type="button" onClick={() => setSearchOpen((s) => !s)} aria-label="Search" aria-expanded={searchOpen}
            className="grid h-11 w-11 place-items-center rounded-lg border border-ink-700 text-ink-200 hover:border-cyan-glow"><Search className="h-4 w-4" aria-hidden="true" /></button>
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="mobile-nav"
            className="grid h-11 w-11 place-items-center rounded-lg border border-ink-700 text-ink-200 xl:hidden"><Menu className="h-5 w-5" aria-hidden="true" /></button>
        </div>
      </div>
      {searchOpen && (
        <div className="border-t border-ink-800 px-4 py-3 sm:px-6"><div className="mx-auto max-w-2xl"><SearchBox autoFocus onDone={() => setSearchOpen(false)} /></div></div>
      )}
      {open && (
        <div id="mobile-nav" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 xl:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div className="absolute top-0 right-0 flex h-full w-[86%] max-w-sm flex-col gap-4 overflow-y-auto border-l border-ink-700 bg-ink-900 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold tracking-[0.18em]">MENU</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-lg border border-ink-700"><X className="h-5 w-5" aria-hidden="true" /></button>
            </div>
            <SearchBox onDone={() => setOpen(false)} />
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex min-h-12 items-center rounded-lg px-3 text-base ${isActive ? 'bg-ink-800 text-cyan-glow' : 'text-ink-200'}`}>{n.label}</NavLink>
              ))}
            </nav>
            <div className="mt-auto border-t border-ink-700 pt-4">
              <p className="label mb-2">Pricing market · Display currency</p>
              <MarketCurrency stacked />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-800 bg-ink-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2"><AtlasMark className="h-6 w-6" /><span className="text-sm font-bold tracking-[0.18em]">MODEL ATLAS</span></div>
          <BrevitechLogo />
          <p className="text-xs text-ink-400">Prototype · not publicly released. Catalogue updated {DATA_UPDATED}.</p>
        </div>
        <div>
          <p className="label mb-3">Explore</p>
          <ul className="space-y-2 text-sm text-ink-300">{NAV.slice(1, 6).map((n) => <li key={n.to}><Link className="hover:text-cyan-glow" to={n.to}>{n.label}</Link></li>)}</ul>
        </div>
        <div>
          <p className="label mb-3">Legal (drafts)</p>
          <ul className="space-y-2 text-sm text-ink-300">
            {[['terms', 'Terms of Use'], ['privacy', 'Privacy Policy'], ['affiliate', 'Affiliate Disclosure'], ['third-party', 'Third-party Links'], ['pricing', 'Pricing Estimates'], ['performance', 'Performance Estimates']].map(([k, l]) => (
              <li key={k}><Link className="hover:text-cyan-glow" to={`/legal/${k}`}>{l}</Link></li>
            ))}
          </ul>
        </div>
        <div className="space-y-2 text-xs text-ink-400">
          <p className="label mb-3">Data transparency</p>
          <p>Compatibility and performance figures are <strong className="text-ink-200">estimates</strong>, not benchmarks.</p>
          <p>All prices in this prototype are <strong className="text-warn">illustrative samples</strong>, not seller quotations.</p>
          <p>FX: {fxTable.source}, updated {fxTable.updated.slice(0, 10)}.</p>
          <p>Model Atlas does not sell products or process payments.</p>
        </div>
      </div>
    </footer>
  )
}

export function Layout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-lg focus:bg-ink-800 focus:px-3 focus:py-2">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
