import type { CloudPricingAdapter, FxAdapter, HardwareSpecAdapter, ModelSpecAdapter, PriceFeedAdapter } from './types'

const notConnected = (id: string, reason: string) => ({ id, enabled: false, reason })
const disabled = (id: string) => () => Promise.reject(new Error(`${id} adapter is not connected`))

/**
 * Hugging Face Hub: public read API (https://huggingface.co/api/models/{repo}) +
 * config.json for layer/KV shape. No key needed for public repos; gated repos
 * (e.g. Llama) need a server-side token. Not enabled: prototype ships curated JSON.
 */
export const huggingFace: ModelSpecAdapter = {
  status: notConnected('huggingface', 'Curated JSON used; live sync planned with a server-side cache.'),
  fetchModel: disabled('huggingface'),
}

/** NVIDIA / AMD / Intel / Apple specs: no official public spec APIs; manual curation with source links. */
export const vendorSpecs: Record<'nvidia' | 'amd' | 'intel' | 'apple', HardwareSpecAdapter> = {
  nvidia: { status: notConnected('nvidia', 'No public spec API; curated from datasheets.'), fetchHardware: disabled('nvidia') },
  amd: { status: notConnected('amd', 'No public spec API; curated from product pages.'), fetchHardware: disabled('amd') },
  intel: { status: notConnected('intel', 'Intel ARK has no supported public API; curated.'), fetchHardware: disabled('intel') },
  apple: { status: notConnected('apple', 'Curated from Apple tech specs pages.'), fetchHardware: disabled('apple') },
}

/** Retailer / distributor feeds. Requires authorised feed or affiliate agreements. No scraping. */
export const retailerFeed: PriceFeedAdapter = {
  status: notConnected('retailer', 'Awaiting authorised feeds / affiliate programmes (India first).'),
  fetchListings: disabled('retailer'),
}

/** Cloud GPU pricing (provider APIs or published rate cards). */
export const cloudPricing: CloudPricingAdapter = {
  status: notConnected('cloud', 'Awaiting provider selection and API access.'),
  fetchRates: disabled('cloud'),
}

/** Currency API (e.g. a central-bank reference rate feed). Configure VITE_FX_API_URL. */
export const fx: FxAdapter = {
  status: notConnected('fx', 'Static sample table in src/data/fx-rates.json.'),
  fetchRates: disabled('fx'),
}

export const allAdapters = [huggingFace, ...Object.values(vendorSpecs), retailerFeed, cloudPricing, fx]
