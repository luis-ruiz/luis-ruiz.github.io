import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'

// sitemap re-enabled in PR2 when pages exist
// import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://lruiz.mx',
  output: 'static',
  integrations: [tailwind()],
})
