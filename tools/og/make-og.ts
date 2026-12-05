// Link-preview images (1200x630) for the home page and each project, in the site's style,
// saved as JPEG in public/images/og/. JPEG, not WebP: some link-preview crawlers still skip WebP.
//
//   npm run og
import { mkdirSync, writeFileSync } from 'node:fs'
import { dataUri, esc, readJson, render, repo, withPage } from '../lib.ts'

const projects = readJson<{ slug: string; name: string; kind: string; og: string; stack: string[] }[]>('src/data/projects.json')
// The site's own font files, so the images match the pages exactly.
const fontFace = (family: string, file: string, style = 'normal') =>
  `@font-face{font-family:"${family}";font-style:${style};src:url(${dataUri(`public/assets/fonts/${file}.woff2`)})}`

const CSS = `
${fontFace('Karla', 'karla-normal-latin')}${fontFace('Karla', 'karla-italic-latin', 'italic')}${fontFace('Young Serif', 'young-serif-normal-latin')}
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
body { position: relative; background: #160A0C; color: #F4EAE0; font-family: Karla, sans-serif; }
.bg { position: absolute; inset: 0; background: url(${dataUri('public/images/library-dark.webp')}) center / cover; filter: saturate(1.1); }
.glow { position: absolute; inset: 0; background:
  radial-gradient(60% 80% at 22% 55%, rgba(22, 10, 12, .92), rgba(22, 10, 12, .55) 70%, rgba(22, 10, 12, .35)),
  radial-gradient(40% 50% at 80% 10%, rgba(255, 196, 110, .14), transparent 70%); }
.top { position: absolute; top: 44px; left: 64px; display: flex; align-items: center; gap: 16px; font-size: 22px; color: #C2ADA6; letter-spacing: .02em; }
.top img { width: 56px; height: 56px; }
.text { position: absolute; left: 64px; bottom: 64px; }
.kicker { font-size: 24px; font-style: italic; color: #C2ADA6; margin: 0 0 12px; }
h1 { font-family: "Young Serif", Georgia, serif; font-weight: 400; line-height: 1.02; margin: 0; color: #F4EAE0; }
.rule { width: 120px; height: 4px; border-radius: 2px; margin: 24px 0 22px; background: linear-gradient(90deg, #F5C518, #E03A4E); }
.role { font-family: "Young Serif", Georgia, serif; font-size: 36px; color: #FF6B7C; margin: 0 0 16px; }
.line { font-size: 27px; line-height: 1.4; color: #EADBCC; margin: 0; }
.tags { display: flex; gap: 10px; margin-top: 24px; }
.tags span { padding: 6px 14px; border: 1px solid rgba(244, 234, 224, .22); border-radius: 999px; font-size: 19px; color: #F4EAE0; background: rgba(244, 234, 224, .06); }
.cover { position: absolute; right: 64px; top: 50%; width: 384px; height: 504px; transform: translateY(-50%) rotate(2deg); border-radius: 18px;
  background: center / cover; box-shadow: 0 30px 60px -20px rgba(0, 0, 0, .8), 0 0 0 1px rgba(244, 234, 224, .16); }`

const card = (inner: string, width: number, hsize: number) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}
.text { width: ${width}px; } h1 { font-size: ${hsize}px; }</style></head><body>
<div class="bg"></div><div class="glow"></div>
<div class="top"><img src="${dataUri('public/assets/logo.svg')}" alt="">caliync.github.io/portfolio</div>${inner}</body></html>`

const cards: [string, string][] = [
  ['home', card(`<div class="text"><h1>Casey Yncierto</h1><div class="rule"></div>
    <p class="role">Web and mobile application developer</p><p class="line">Fourth-year IT student at FEU Alabang.</p></div>`, 1000, 96)],
  ...projects.map((p): [string, string] => [p.slug, card(`<div class="text">
    <p class="kicker">${esc(p.kind)}</p><h1>${esc(p.name)}</h1><div class="rule"></div>
    <p class="line">${esc(p.og)}</p><div class="tags">${p.stack.slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>
    <div class="cover" style="background-image:url(${dataUri(`public/images/covers/${p.slug}.webp`)})"></div>`, 640, 80)]),
]

mkdirSync(repo('public/images/og'), { recursive: true })
await withPage({ width: 1200, height: 630 }, async (page) => {
  for (const [name, html] of cards) {
    await render(page, html)
    writeFileSync(repo(`public/images/og/${name}.jpg`), await page.screenshot({ type: 'jpeg', quality: 86 }))
    console.log(`wrote public/images/og/${name}.jpg`)
  }
})
