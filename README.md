# Model Atlas · Brevitech

Interactive AI model ⇄ hardware discovery prototype: catalogue, compatibility engine, hardware comparison, India-first pricing and cost explorer.

> **Status:** prototype for founder review. **Public deployment is disabled** (see `deploy/README.md`).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine unit tests
npm run build      # static build in dist/
npm run preview    # serve the build locally
```

## Structure

```
src/
  data/        JSON catalogue: models, quantisations, runtimes, hardware, prices, cloud-rates, markets, fx-rates, sources
  engine/      pure logic: compatibility.ts, pricing.ts, currency.ts, cost.ts (+ tests)
  adapters/    documented stubs for Hugging Face, vendor specs, retailer feeds, cloud pricing, FX
  lib/         settings (market / currency / workload), hooks, search
  components/  UI kit, cards, layout, 3D showroom (lazy-loaded) with static fallback
  pages/       Home, Models, Hardware, Compatibility, Compare, Cost, About, Legal
deploy/        deployment configs, all disabled
```

UI never contains business logic; engines never import UI.

## Data honesty rules

- Specs are copied from manufacturer pages / model cards, with a source link per record. Derived configurations (multi-GPU, racks) are labelled and their estimated parts noted.
- **All prices and cloud rates are illustrative samples** (`classification: "sample"`) until authorised feeds are connected.
- Compatibility and throughput are **estimates**, never benchmarks. Results carry `basis: "estimated"`.
- Hardware visuals are generic schematics, not product photos. Add licensed images via `hardware[].image`.

## Adding data

- Model: append to `src/data/models.json` (`kv` shape from the model's `config.json`).
- Hardware: append to `src/data/hardware.json`.
- Prices: append listings to `src/data/prices.json` with seller, URL, `lastChecked` and a classification.
