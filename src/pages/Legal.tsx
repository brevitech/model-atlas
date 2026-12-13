import { Link, useParams } from 'react-router-dom'
import { Notice, PageHeader } from '../components/ui'

const DOCS: Record<string, { title: string; body: string[] }> = {
  terms: { title: 'Terms of Use', body: ['Model Atlas provides informational estimates about AI models and hardware. It is provided “as is” without warranties.', 'Users are responsible for verifying specifications, compatibility and prices with manufacturers and sellers before purchase.', 'Model licences are set by their publishers; Model Atlas does not grant any rights to models listed.'] },
  privacy: { title: 'Privacy Policy', body: ['The prototype stores your market, currency and workload preferences in your browser’s local storage only.', 'No accounts, payment data or personal information are collected. No analytics or tracking scripts are included in the prototype.', 'External seller links take you to third-party sites with their own policies.'] },
  affiliate: { title: 'Affiliate Disclosure', body: ['Some seller links may in future be affiliate links. Where they are, they will be clearly labelled “Affiliate” next to the seller.', 'Affiliate relationships do not affect compatibility results or the order of hardware listings.', 'No affiliate links are active in this prototype.'] },
  'third-party': { title: 'Third-party Links Disclaimer', body: ['Links to manufacturers, model repositories, runtimes and sellers lead to sites we do not control.', 'All purchases happen on the external seller’s website. Model Atlas does not process payments, manage inventory, shipping or warranties.'] },
  pricing: { title: 'Pricing Estimation Disclaimer', body: ['Prices are classified as verified listing, observed market price, estimated range, price on request, or illustrative sample.', 'Representative prices are medians of available listings, not quotations. Currency conversions use the displayed exchange-rate source and timestamp.', 'In this prototype, all prices are illustrative samples and must not be relied on.'] },
  performance: { title: 'Performance Estimation Disclaimer', body: ['Compatibility classifications and throughput figures are calculated estimates from published specifications, not measured benchmarks.', 'Real performance depends on runtime version, drivers, kernels, prompt length, batch, cooling and system configuration.', 'Results will be marked “tested” only when backed by documented measurements.'] },
}

export default function Legal() {
  const { doc = 'terms' } = useParams()
  const d = DOCS[doc] ?? DOCS.terms
  return (
    <>
      <PageHeader title={d.title} />
      <div className="mx-auto max-w-3xl space-y-4 px-4 sm:px-6">
        <Notice tone="warn">Draft placeholder for founder and legal review. Not final legal text.</Notice>
        <div className="card space-y-3 p-5 text-sm leading-relaxed text-ink-300">{d.body.map((p) => <p key={p}>{p}</p>)}</div>
        <nav aria-label="Legal documents" className="flex flex-wrap gap-2">{Object.entries(DOCS).map(([k, v]) => <Link key={k} to={`/legal/${k}`} className="chip" aria-current={k === doc ? 'page' : undefined}>{v.title}</Link>)}</nav>
      </div>
    </>
  )
}
