// The site is built to static HTML (`npm run build`) and served by GitHub Pages at
// https://caliync.github.io/portfolio/, so every page lives under /portfolio/.
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://caliync.github.io',
  base: '/portfolio/',
  // Pages are written as files (how-its-built.html, projects/baylo.html), the addresses the site
  // has always had, so existing links keep working.
  build: { format: 'file', assets: 'assets/_astro' },
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
})
