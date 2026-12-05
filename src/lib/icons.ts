// The brand icons the pages show, from simple-icons, in one cached SVG sprite
// (served at assets/icons.svg by src/pages/assets/icons.svg.ts).
import { createHash } from 'node:crypto'
import * as simpleIcons from 'simple-icons'
import { projects, site, skills } from './content'

const bySlug = new Map<string, string>()
for (const icon of Object.values(simpleIcons) as { slug?: string; path?: string }[]) {
  if (icon?.slug && icon.path) bySlug.set(icon.slug, icon.path)
}

const used = new Set(['github'])
for (const n of [...projects.flatMap((p) => p.stack), ...skills.arsenal.flatMap((g) => g.items)]) {
  const slug = skills.tech[n]
  if (slug && !site.customIcons[slug]) used.add(slug)
}

export const sprite = `<svg xmlns="http://www.w3.org/2000/svg">${[...used].sort().map((slug) => {
  const path = bySlug.get(slug)
  if (!path) throw new Error(`simple-icons has no icon "${slug}" (src/data/skills.json)`)
  return `<symbol id="si-${slug}" viewBox="0 0 24 24"><path d="${path}"/></symbol>`
}).join('')}</svg>\n`

/** Changes whenever the sprite does, so browsers fetch the new one. */
export const spriteVersion = createHash('sha1').update(sprite).digest('hex').slice(0, 8)
