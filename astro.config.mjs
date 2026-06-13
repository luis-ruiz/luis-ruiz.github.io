import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://lruiz.mx',
  output: 'static',
  integrations: [tailwind(), sitemap()],
  vite: {
    server: {
      allowedHosts: ['lruiz.mx'],
    },
  },
})
