# Deployment — DISABLED

Public deployment is **not authorised** until the founder has reviewed the prototype and explicitly approved release.

- No GitHub Pages workflow is included. No Hugging Face Space is configured.
- `npm run deploy` intentionally exits with an error.
- `index.html` sets `robots: noindex, nofollow`.

## When approved (do not run before)

The build is a static site (`npm run build` → `dist/`, relative asset paths, hash routing), so it can be served by:

- **GitHub Pages:** copy `deploy/github-pages.workflow.yml.disabled` to `.github/workflows/pages.yml`, then enable Pages in repo settings.
- **Hugging Face Space (static):** create a Static Space and upload `dist/` with `deploy/hf-space.README.md.disabled` as its `README.md`.

Before release: remove `noindex`, replace sample prices with authorised feeds, finalise legal pages, supply the Brevitech logo.
