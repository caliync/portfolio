// Snapshot of each project's GitHub repository: commit count and last update.
//
//   npm run stats            # then: npm run build
//
// Writes src/data/github-stats.json, which the pages show at build time, so the numbers show
// without JavaScript. For public repos, the page also refreshes them live in the visitor's browser.
//
// Private repos can only be read with a token: set GITHUB_TOKEN to one that can read them.
// Only the count and the date are kept; nothing else about a private repo reaches the site.
import { existsSync, writeFileSync } from 'node:fs'
import { readJson, repo } from './lib.ts'

interface Stats { commits: number; pushed_at: string; private: boolean; url: string | null }

const OUT = 'src/data/github-stats.json'
const API = 'https://api.github.com/repos/'
const projects = readJson<{ repos: { repo: string }[] }[]>('src/data/projects.json')
const siteRepo = readJson<{ siteRepo: string }>('src/data/site.json').siteRepo
const token = process.env.GITHUB_TOKEN ?? ''

async function get(url: string) {
  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-stats', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return { body: await res.json(), link: res.headers.get('link') ?? '' }
}

async function repoStats(full: string): Promise<Stats> {
  const { body: info } = await get(API + full)
  // One commit per page: the page number of the "last" link is the commit count on the default branch.
  const { body: commits, link } = await get(`${API}${full}/commits?per_page=1&sha=${info.default_branch}`)
  const last = link.match(/[?&]page=(\d+)>; rel="last"/)
  return {
    commits: last ? Number(last[1]) : commits.length,
    pushed_at: info.pushed_at,
    private: Boolean(info.private),
    url: info.private ? null : info.html_url,
  }
}

const repos = [...new Set([...projects.flatMap((p) => p.repos.map((r) => r.repo)), siteRepo])].sort()
const old: Record<string, Stats> = existsSync(repo(OUT)) ? readJson(OUT) : {}
const stats: Record<string, Stats> = {}
for (const full of repos) {
  try {
    stats[full] = await repoStats(full)
    console.log(`${full}: ${stats[full].commits} commits, updated ${stats[full].pushed_at.slice(0, 10)}`)
  } catch (e) {
    if (old[full]) { // keep the last good snapshot rather than dropping a project's numbers
      stats[full] = old[full]
      console.log(`${full}: kept the previous numbers (${(e as Error).message})`)
    } else console.log(`${full}: skipped (${(e as Error).message})`)
  }
}
// Sorted keys, so a refresh only changes the lines whose numbers moved.
const sorted = Object.fromEntries(Object.keys(stats).sort().map((k) => { const s = stats[k]!; return [k, { commits: s.commits, private: s.private, pushed_at: s.pushed_at, url: s.url }] }))
writeFileSync(repo(OUT), JSON.stringify(sorted, null, 2) + '\n')
