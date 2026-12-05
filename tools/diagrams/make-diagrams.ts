// Architecture diagrams for the case studies, as plain SVG in src/content/diagrams/.
//
// Each diagram comes in two shapes: wide for desktop and tall for phones, so the labels stay readable.
// Colours come from the site's CSS (.dg rules in src/styles/site.css), so they follow light and dark mode.
//
//   npm run diagrams
import { writeFileSync } from 'node:fs'
import { repo } from '../lib.ts'

type Part = string | ((markerId: string) => string)

function box(x: number, y: number, w: number, h: number, title: string, lines: string[], mine = false): string {
  let out = `<g class="${mine ? 'node mine' : 'node'}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`
  out += `<text class="dt" x="${x + 16}" y="${y + 30}">${title}</text>`
  lines.forEach((line, i) => { out += `<text class="dl" x="${x + 16}" y="${y + 54 + i * 20}">${line}</text>` })
  return out + '</g>'
}

interface EdgeOpts { label?: string; at?: [number, number]; faint?: boolean }

function edge(x1: number, y1: number, x2: number, y2: number, { label, at, faint = false }: EdgeOpts = {}): Part {
  return (mid) => {
    let out = `<g class="${faint ? 'edge faint' : 'edge'}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${mid})"/>`
    if (label && at) out += `<text class="el" x="${at[0]}" y="${at[1]}">${label}</text>`
    return out + '</g>'
  }
}

function svg(name: string, variant: 'wide' | 'tall', [w, h]: [number, number], parts: Part[]) {
  // Marker ids must be unique per document: both variants sit in the same page, one hidden.
  const mid = `ah-${name}-${variant}`
  const defs = `<defs><marker id="${mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" `
    + `orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahead"/></marker></defs>`
  const body = parts.map((p) => (typeof p === 'function' ? p(mid) : p)).join('')
  writeFileSync(repo(`src/content/diagrams/${name}-${variant}.svg`), `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${defs}${body}</svg>\n`)
}

// Baylo: the web app (mine) and the team's mobile app share one backend; Firebase serves both apps.
svg('baylo', 'wide', [960, 440], [
  box(20, 40, 250, 104, 'Web app', ['React, TypeScript, Tailwind', 'Firebase Hosting · built by me'], true),
  box(20, 196, 250, 104, 'Mobile app', ['Built by my teammates']),
  box(360, 96, 260, 150, 'FastAPI backend', ['9 route modules', 'Docker on Google Cloud Run', 'Built by me'], true),
  box(710, 40, 230, 104, 'PostgreSQL', ['On Neon (serverless)', '13 tables']),
  box(710, 196, 230, 104, 'Gemini API', ['Value, category, screening,', 'trade matching']),
  box(20, 352, 920, 72, 'Firebase', ['Sign-in, real-time chat and push notifications, shared by both apps']),
  edge(270, 100, 356, 140, { label: 'HTTPS, JSON', at: [278, 92] }),
  edge(270, 248, 356, 206),
  edge(620, 140, 706, 100, { label: 'SQL', at: [650, 104] }),
  edge(620, 206, 706, 244, { label: 'API calls', at: [640, 252] }),
  edge(145, 144, 145, 192, { faint: true }),
  edge(145, 300, 145, 348, { faint: true }),
])
svg('baylo', 'tall', [340, 600], [
  box(10, 10, 320, 84, 'Web app', ['React, TypeScript, Tailwind · by me'], true),
  box(10, 110, 320, 64, 'Mobile app', ['by my teammates']),
  box(10, 230, 320, 104, 'FastAPI backend', ['9 route modules', 'Docker on Google Cloud Run · by me'], true),
  box(10, 390, 152, 84, 'PostgreSQL', ['Neon · 13 tables']),
  box(178, 390, 152, 84, 'Gemini API', ['AI features']),
  box(10, 500, 320, 84, 'Firebase', ['Sign-in, chat, notifications']),
  edge(170, 176, 170, 226, { label: 'HTTPS, JSON', at: [182, 206] }),
  edge(86, 336, 86, 386),
  edge(254, 336, 254, 386),
])

// LakbayWise: a Nuxt app calls one FastAPI server; the planner decides, OSRM and Nominatim help.
svg('lakbaywise', 'wide', [960, 470], [
  box(20, 40, 250, 130, 'Nuxt 3 website', ['Vue 3, TypeScript, Tailwind', 'Leaflet map', 'Types made from the API'], true),
  box(20, 230, 250, 104, 'Owner form', ['Business owners add', 'their place for review']),
  box(350, 40, 270, 150, 'FastAPI backend', ['Pydantic checks every request', 'Plans, swaps, add and remove', 'Stored plans with a version'], true),
  box(350, 250, 270, 104, 'Planner', ['Pick, time and warn', 'No AI in the beta'], true),
  box(700, 40, 240, 104, 'OSRM and Nominatim', ['Drive times and stay lookup', 'Estimates if they fail']),
  box(700, 250, 240, 104, 'SQLite', ['Places from OpenStreetMap', 'and a hand-checked list']),
  box(20, 390, 920, 64, 'GitHub Actions', ["Lint, 102 backend tests, and a check that the website's types match the API"]),
  edge(270, 100, 346, 110, { label: 'HTTPS, JSON', at: [278, 92] }),
  edge(270, 282, 346, 160),
  edge(485, 190, 485, 246),
  edge(620, 300, 696, 300, { label: 'SQL', at: [646, 292] }),
  edge(620, 92, 696, 92, { label: 'drive times', at: [626, 84] }),
  edge(145, 334, 145, 386, { faint: true }),
])
svg('lakbaywise', 'tall', [340, 700], [
  box(10, 10, 320, 104, 'Nuxt 3 website', ['Vue, TypeScript, Tailwind, Leaflet', 'Types made from the API'], true),
  box(10, 170, 320, 104, 'FastAPI backend', ['Pydantic checks every request', 'Stored plans with a version'], true),
  box(10, 330, 320, 84, 'Planner', ['Pick, time and warn · no AI in the beta'], true),
  box(10, 470, 152, 104, 'SQLite', ['OSM places', '+ hand-checked']),
  box(178, 470, 152, 104, 'OSRM', ['Drive times,', 'estimates if down']),
  box(10, 600, 320, 84, 'GitHub Actions', ['Lint, tests, type check']),
  edge(170, 116, 170, 166, { label: 'HTTPS, JSON', at: [182, 146] }),
  edge(170, 276, 170, 326),
  edge(86, 416, 86, 466),
  edge(254, 416, 254, 466),
])
console.log('wrote the diagrams into src/content/diagrams/')
