// The site's content, typed. Everything lives in src/data/*.json and src/content/, so the pages,
// the tests and the tools (covers, link previews, GitHub numbers) all read the same files.
import projectsJson from '../data/projects.json'
import skillsJson from '../data/skills.json'
import credentialsJson from '../data/credentials.json'
import experienceJson from '../data/experience.json'
import siteJson from '../data/site.json'
import ghStatsJson from '../data/github-stats.json'
import aboutJson from '../data/about.json'
import { findBlanks, parseCaseStudy, type CaseStudy, type Labelled } from './caseStudies'

export type { CaseStudy, Labelled }
export interface Shot { src: string; alt: string; caption: string; width: number; height: number }
export interface Project {
  slug: string
  name: string
  og: string
  kind: string
  summary: string
  detail?: string
  stack: string[]
  score: { value: string; of: string; text: string } | null
  shots: Shot[]
  mission: string[]
  roles: { title: string; text: string }[]
  arch: Labelled[]
  links: { text: string; href: string }[]
  repos: { repo: string; label: string }[]
}
export interface Job { title: string; type: string; where: string; points: string[] }
export interface Certificate {
  slug: string; title: string; issuer: string; date: string; dateText: string; width: number; height: number
}
export interface RepoStats { commits: number; private: boolean; pushed_at: string; url: string | null }

export const projects = projectsJson as Project[]
export const skills = skillsJson as { tech: Record<string, string | null>; arsenal: { group: string; items: string[] }[] }
export const credentials = credentialsJson as { seminars: string[]; organizations: string[]; certificates: Certificate[] }
export const experience = experienceJson as Job[]
export const site = siteJson as {
  name: string; fullName: string; url: string; email: string; linkedin: string; github: string
  siteRepo: string; customIcons: Record<string, string>
}
export const ghStats = ghStatsJson as Record<string, RepoStats>
export const about = aboutJson as {
  role: string; school: string; paragraphs: string[]; subjects: string[]; interests: string[]; contactLine: string
}

// The case studies, one Markdown file each in src/content/case-studies/.
const studyFiles = import.meta.glob('../content/case-studies/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
export const caseStudies: Record<string, CaseStudy> = Object.fromEntries(
  Object.entries(studyFiles).map(([path, raw]) => {
    const file = path.split('/').pop()!
    return [file.replace(/\.md$/, ''), parseCaseStudy(raw, file)]
  }),
)
// No ?{blanks} may reach the live site; they show as highlighted notes in `npm run dev` only.
if (import.meta.env.PROD) {
  const blanks = findBlanks(caseStudies)
  if (blanks.length) throw new Error(`${blanks.length} case-study blanks still need filling in src/content/case-studies/*.md, starting with ${blanks[0]}`)
}

// The architecture diagrams: a wide shape for desktop and a tall one for phones.
const diagramFiles = import.meta.glob('../content/diagrams/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
export function diagram(name: string, variant: 'wide' | 'tall') {
  const key = Object.keys(diagramFiles).find((k) => k.endsWith(`/${name}-${variant}.svg`))
  if (!key) throw new Error(`No diagram src/content/diagrams/${name}-${variant}.svg`)
  const m = diagramFiles[key]!.trim().match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/)!
  return { viewBox: m[1]!.match(/viewBox="([^"]+)"/)![1]!, inner: m[2]! }
}

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

/** "2026-11-15T14:27:36Z" -> "Nov 15, 2026", the same format scripts/githubStats.ts uses when it refreshes. */
export function ghDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`
}

/** A path inside the site, with the /portfolio/ base: url('images/x.webp') -> '/portfolio/images/x.webp'. */
export function url(path = ''): string {
  return import.meta.env.BASE_URL.replace(/\/?$/, '/') + path.replace(/^\//, '')
}
