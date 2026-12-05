// The components, rendered to HTML with Astro's container API, the same way the build renders them.
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { beforeAll, describe, expect, it } from 'vitest'
import Cs from '../../src/components/Cs.astro'
import GhStats from '../../src/components/GhStats.astro'
import ProjectCard from '../../src/components/ProjectCard.astro'
import { ghDate, ghStats, projects, url } from '../../src/lib/content'

let container: AstroContainer
beforeAll(async () => { container = await AstroContainer.create() })

/** Renders a component and returns it as a DOM fragment to query. */
async function render(component: Parameters<AstroContainer['renderToString']>[0], props: Record<string, unknown>) {
  const t = document.createElement('template')
  t.innerHTML = await container.renderToString(component, { props })
  return t.content
}

describe('Cs (case-study text)', () => {
  it('shows plain text as plain text', async () => {
    const f = await render(Cs, { text: 'Nine route modules.' })
    expect(f.textContent).toBe('Nine route modules.')
    expect(f.querySelector('mark')).toBeNull()
  })

  it('shows an unfilled ?{blank} as a highlighted note, keeping the spaces around it', async () => {
    const f = await render(Cs, { text: 'Rated ?{where does 4.89 come from?} by users.' })
    expect(f.querySelector('mark.fill')!.textContent).toBe('where does 4.89 come from?')
    expect(f.textContent).toBe('Rated where does 4.89 come from? by users.')
  })
})

describe('ghDate', () => {
  it('formats like the live refresh does', () => {
    expect(ghDate('2026-11-15T14:27:36Z')).toBe('Nov 15, 2026')
    expect(ghDate('2026-01-05T00:00:00Z')).toBe('Jan 5, 2026')
  })
})

describe('GhStats', () => {
  const renderStats = (repos: { repo: string; label: string }[]) => render(GhStats, { repos })

  it('links a public repository and keeps the numbers the live refresh looks for', async () => {
    const li = (await renderStats([{ repo: 'caliync/portfolio', label: 'Website code' }])).querySelector('li[data-gh-repo="caliync/portfolio"]')!
    expect(li.querySelector('a')!.getAttribute('href')).toBe('https://github.com/caliync/portfolio')
    expect(li.querySelector('[data-gh="commits"]')!.textContent).toMatch(/^\d+$/)
    expect(li.querySelector('time[data-gh="updated"]')!.getAttribute('datetime')).toMatch(/^\d{4}-\d\d-\d\dT/)
    expect(li.querySelector('.gh-label')!.textContent).toBe('Website code:')
    // the space after the label is easy to lose in a template; it must be there
    expect(li.textContent).toMatch(/Website code: \d+ commits/)
  })

  it('shows a private repository without a link, and says so', async () => {
    // None of the portfolio's repos is private now, so add one just for this test.
    ghStats['caliync/private-example'] = { commits: 12, private: true, pushed_at: '2026-11-14T03:03:23Z', url: null }
    const f = await renderStats([{ repo: 'caliync/private-example', label: '' }])
    expect(f.querySelector('a')).toBeNull()
    expect(f.querySelector('li[data-gh-repo]')).toBeNull() // the live refresh must never try a private repo
    expect(f.textContent).toContain('private repository')
  })

  it('shows nothing for a repository it has no numbers for', async () => {
    expect((await renderStats([{ repo: 'caliync/unknown', label: '' }])).querySelector('ul')).toBeNull()
  })
})

describe('ProjectCard', () => {
  const baylo = projects.find((p) => p.slug === 'baylo')!

  it('links the project page', async () => {
    const f = await render(ProjectCard, { p: baylo })
    expect(f.querySelector('h3 a')!.getAttribute('href')).toBe(url('projects/baylo.html'))
    expect(f.querySelector('.card-links')!.textContent).toContain('How I built it')
  })

  it('shows the cover as a plain image, with no button over it', async () => {
    const f = await render(ProjectCard, { p: baylo })
    const img = f.querySelector('.card-img img')!
    expect(img.getAttribute('src')).toBe(url('images/covers/baylo.webp'))
    expect(img.getAttribute('alt')).toBe('Baylo cover')
    expect(f.querySelector('.card-img button')).toBeNull()
    expect(f.textContent).not.toContain('See the real screens')
  })
})
