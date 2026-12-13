# Founder review notes (prototype)

## Run locally
`npm install && npm run dev` → http://localhost:5173 (or `npm run build && npm run preview`).

## Completed
- Home: hero with interactive 3D schematic, model + hardware search, two entry points, featured models/hardware, popular pairings, India price highlights.
- Explore Models: 25 models across all 7 categories; filters (category, size, quantisation, runs-on-hardware, compatibility); detail page with quantisation explorer and model→hardware results.
- Explore Hardware: 28 configurations across all 12 categories; filters (category, manufacturer, memory, price, runs-model, compatibility) and sort; detail page with 3D viewer, specs, seller table, hardware→model results.
- Compatibility Explorer: both directions, four-lane classification, memory diagram (weights / KV / overhead vs usable), devices needed, max context, decode upper bound, runtime check.
- Hardware Comparison: up to 4, visual bars, spec table, price-per-GB and bandwidth-per-price, model compatibility matrix.
- Cost Explorer: editable assumptions, electricity, opex, TCO, cloud comparison, break-even, formulas shown.
- Independent market and currency selectors with FX source/timestamp; empty state for markets without data.
- Global search (header), About (method, sources, adapter status), draft legal pages, CI (test + build only).

## Tests
- 15 engine unit tests (`npm test`): KV-cache maths, overhead beyond weights, multi-GPU need, non-native precision, runtime/backends, market/currency independence, classification never upgraded, cost formulas.
- Browser QA at 360, 390, 430, 768, 1366, 1920 px on 11 routes: no horizontal overflow, no page errors.
- Functional checks: currency change keeps market, market change keeps currency, US market empty state, search navigation, cost comparison, reverse compatibility, filters.

## Known limitations / needed from Brevitech
- **Prices and cloud rates are illustrative samples.** Need authorised retailer/distributor feeds or affiliate programmes, and cloud provider data.
- **FX is a static sample table.** Need an FX provider choice.
- **Visuals are generic schematics**, not product photos or manufacturer 3D models. Need licensed assets.
- **Brevitech logo is a placeholder.** Need the official SVG.
- Compatibility/performance are estimates only; no benchmarks have been run.
- Legal pages are drafts for legal review.
- 3D bundle (~250 KB gz) loads only when the viewer is on screen; initial load ~107 KB gz JS.
- Public deployment disabled (see `deploy/README.md`).
