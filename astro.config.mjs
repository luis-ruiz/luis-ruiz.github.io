import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'

// sitemap re-enabled in PR3 when pages exist (crashes with empty pages dir)
// import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://lruiz.mx',
  output: 'static',
  integrations: [tailwind()],
})
