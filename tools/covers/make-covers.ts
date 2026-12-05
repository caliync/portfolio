// Poster-style project covers (991x1300) for the project cards, saved as WebP in
// public/images/covers/. Each project has its own look, in its own fonts.
// (The Baylo cover is a finished image and is not made here.)
//
//   npm run covers
import { writeFileSync } from 'node:fs'
import { dataUri, render, repo, webp, withPage } from '../lib.ts'

const gfonts = (q: string) => `<link href="https://fonts.googleapis.com/css2?${q}&display=block" rel="stylesheet">`

const covers: Record<string, string> = {
  // LakbayWise: the logo over its own home screen, with the plan screen laid flat like a print on a table.
  lakbaywise: `<!doctype html><html><head><meta charset="utf-8">${gfonts('family=Plus+Jakarta+Sans:wght@600;700;800')}
<style>
html,body{margin:0;width:991px;height:1300px;overflow:hidden;background:#EAF2FC}
.bg{position:absolute;inset:-40px;background:url(${dataUri('public/images/projects/lakbaywise-home.webp')}) center/cover;filter:blur(14px) saturate(1.1)}
.wash{position:absolute;inset:0;background:linear-gradient(180deg,rgba(246,250,255,.97) 0%,rgba(238,246,255,.93) 52%,rgba(18,60,124,.38) 100%)}
.logo{position:absolute;top:118px;left:50%;width:680px;margin-left:-340px;display:block;filter:drop-shadow(0 18px 26px rgba(18,60,124,.22))}
.title{position:absolute;top:690px;left:0;right:0;text-align:center;font:800 31px/1.1 "Plus Jakarta Sans";letter-spacing:.14em;text-transform:uppercase;color:#12326B}
.rule{position:absolute;top:748px;left:50%;width:84px;height:5px;margin-left:-42px;border-radius:3px;background:linear-gradient(90deg,#2A6FCC,#E0921F)}
.sub{position:absolute;top:780px;left:60px;right:60px;text-align:center;font:600 30px/1.3 "Plus Jakarta Sans";color:#3C5A8C}
.stage{position:absolute;left:0;right:0;bottom:0;height:470px;perspective:1100px;perspective-origin:50% 0%}
.floor{position:absolute;left:50%;bottom:-130px;width:1100px;height:700px;margin-left:-550px;border-radius:26px;overflow:hidden;
  transform:rotateX(62deg);transform-origin:50% 100%;background:url(${dataUri('public/images/projects/lakbaywise-plan.webp')}) center/cover;
  box-shadow:0 -2px 0 rgba(255,255,255,.5) inset, 0 40px 80px rgba(8,30,70,.55)}
.floor:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,60,124,.28),rgba(18,60,124,.04) 45%,rgba(0,0,0,.05))}
</style></head><body>
<div class="bg"></div><div class="wash"></div>
<img class="logo" src="${dataUri('public/assets/logos/lakbaywise.png')}">
<div class="title">LakbayWise</div><div class="rule"></div><div class="sub">AI-powered trip itineraries, starting in Calamba, Laguna</div>
<div class="stage"><div class="floor"></div></div>
</body></html>`,

  // Mosswork: the store's own dark look, with the laptop from the 3D configurator.
  mosswork: `<!doctype html><html><head><meta charset="utf-8">${gfonts('family=Inter+Tight:wght@400;800&family=Instrument+Serif:ital@1&family=IBM+Plex+Mono:wght@500')}
<style>
html,body{margin:0;width:991px;height:1300px;overflow:hidden;background:#121417}
.glow{position:absolute;inset:0;background:radial-gradient(62% 40% at 58% 66%,rgba(234,99,45,.42),rgba(234,99,45,0) 70%)}
.contours{position:absolute;inset:0;background:url(${dataUri('tools/covers/art/mosswork-contours.svg')}) center/cover;opacity:.16}
.label{position:absolute;top:84px;left:64px;font:500 22px/1 "IBM Plex Mono";letter-spacing:.14em;color:#b9b8b4}
.label:before{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:#ea632d;margin-right:14px}
.word{position:absolute;top:130px;left:58px;font:800 168px/1 "Inter Tight";letter-spacing:-.045em;color:#fff}
.word span{color:#ea632d}
.sub{position:absolute;top:340px;left:64px;right:64px;font:400 40px/1.25 "Inter Tight";color:#d4d3cf;letter-spacing:-.01em}
.sub i{font:italic 400 48px/1 "Instrument Serif";color:#ea632d;letter-spacing:0}
.laptop{position:absolute;left:-150px;bottom:40px;width:1290px;filter:drop-shadow(0 40px 50px rgba(0,0,0,.55))}
.chips{position:absolute;left:64px;bottom:64px;display:flex;gap:12px;font:500 19px/1 "IBM Plex Mono";letter-spacing:.08em;color:#d4d3cf}
.chips b{font-weight:500;padding:11px 16px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(18,20,23,.55)}
</style></head><body>
<div class="contours"></div><div class="glow"></div>
<div class="label">A SAMPLE LAPTOP STORE</div>
<div class="word">Mosswork<span>.</span></div>
<div class="sub">A laptop store with a <i>live 3D</i> configurator</div>
<img class="laptop" src="${dataUri('tools/covers/art/mosswork-laptop.webp')}">
<div class="chips"><b>NEXT.JS</b><b>POSTGRESQL</b><b>STRIPE</b></div>
</body></html>`,
}

await withPage({ width: 991, height: 1300 }, async (page) => {
  for (const [slug, html] of Object.entries(covers)) {
    await render(page, html)
    writeFileSync(repo(`public/images/covers/${slug}.webp`), await webp(page))
    console.log(`wrote public/images/covers/${slug}.webp`)
  }
})
