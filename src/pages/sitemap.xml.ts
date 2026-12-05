import type { APIRoute } from 'astro'
import { projects, site } from '../lib/content'

export const GET: APIRoute = () => {
  const urls = [site.url, `${site.url}how-its-built.html`, ...projects.map((p) => `${site.url}projects/${p.slug}.html`)]
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map((u) => `  <url><loc>${u}</loc></url>\n`).join('') + '</urlset>\n'
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } })
}
