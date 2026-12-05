// Prints resume.html and cv.html to the two PDFs the site links to, in public/.
//
//   npm run pdfs
import { pathToFileURL } from 'node:url'
import { repo, withPage } from '../lib.ts'

const jobs = [['resume.html', 'casey-ats-resume.pdf'], ['cv.html', 'casey-cv.pdf']] as const

await withPage({ width: 816, height: 1056 }, async (page) => {
  for (const [src, pdf] of jobs) {
    await page.goto(pathToFileURL(repo(`tools/resume/${src}`)).href, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.pdf({ path: repo(`public/${pdf}`), format: 'Letter', printBackground: true, preferCSSPageSize: true })
    console.log(`wrote public/${pdf}`)
  }
})
