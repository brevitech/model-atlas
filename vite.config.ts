import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Relative base so the build works from any static host or file preview.
// Public deployment is intentionally NOT configured — see deploy/README.md.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1100 },
  test: { environment: 'node' },
} as never)
