// Shared helpers for the tools in this folder. They run straight from TypeScript (Node 22.18+
// strips the types), and take screenshots with the same Playwright the tests use.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium, type Page } from '@playwright/test'

/** A path from the repository root: repo('public/images'). */
export const repo = (p = '') => fileURLToPath(new URL(`../${p}`, import.meta.url))

export const readJson = <T>(p: string): T => JSON.parse(readFileSync(repo(p), 'utf8')) as T

const TYPES: Record<string, string> = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }

/** A file as a data: URI, so a generated page needs nothing from disk. */
export function dataUri(p: string): string {
  const ext = p.split('.').pop()!.toLowerCase()
  return `data:${TYPES[ext]};base64,${readFileSync(repo(p)).toString('base64')}`
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** Opens a browser page of the given size. PW_CHANNEL=msedge or chrome uses an installed browser. */
export async function withPage(viewport: { width: number; height: number }, fn: (page: Page) => Promise<void>) {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {})
  try {
    await fn(await browser.newPage({ viewport }))
  } finally {
    await browser.close()
  }
}

/** Loads an HTML document and waits for its fonts and images. */
export async function render(page: Page, html: string) {
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
}

/** Screenshots the page as WebP, encoded by the browser itself. */
export async function webp(page: Page, quality = 0.86): Promise<Buffer> {
  const png = (await page.screenshot()).toString('base64')
  const out = await page.evaluate(async ([src, q]) => {
    const img = new Image()
    img.src = `data:image/png;base64,${src}`
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    c.getContext('2d')!.drawImage(img, 0, 0)
    return c.toDataURL('image/webp', q).split(',')[1]!
  }, [png, quality] as const)
  return Buffer.from(out, 'base64')
}
