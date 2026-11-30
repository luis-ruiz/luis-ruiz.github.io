import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://lruiz.mx',
  output: 'static',
  integrations: [sitemap()],
  build: {
    // The playground engine is ~6 MB and is emitted twice on purpose: once for
    // the worker and once for the main-thread client. Both are fetched only
    // after a click, never at page load (see odd/tasks/browser-llm-demo.md S1),
    // so the default 500 kB warning would be noise.
    chunkSizeWarningLimit: 6500,
  },
  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: ['lruiz.mx'],
    },
  },
})
