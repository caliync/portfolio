# Development notes

How this portfolio is built and run. The short introduction is in the [README](../README.md).

## Built with

One stack, end to end: **Astro** and **TypeScript**, run with **Node**.

- **Astro 5**, in **TypeScript**. Astro builds every page into plain HTML ahead of time, so GitHub Pages serves finished pages and no framework code runs in the visitor's browser.
- **Hand-written CSS** with design tokens for colour, spacing, type and motion, in light and dark mode. No CSS framework.
- **Small TypeScript modules** for the parts that move (sideways scroll, theme switch, image viewer, live GitHub numbers), which Astro bundles into one script of about 5 KB.
- **three.js** (r128) for the 3D library, loaded only on the home page and only when it will move.
- **TypeScript tools** for the cover art, link previews, diagrams, resume PDFs and GitHub numbers. Node runs them straight from TypeScript.
- **Vitest**, **Playwright** with axe, and **Lighthouse** for the checks, run by **GitHub Actions**, which also deploys to **GitHub Pages**.

## What's where

```
src/
  pages/              the home page, a "How I built it" page per project, "How this site is built",
                      the 404 page, and the generated icon sprite and sitemap
  layouts/Base.astro  every page's <head>: title, link previews, fonts, theme, the browser script
  components/         the pieces the pages are made of: project cards, tags, GitHub numbers, case study
  scripts/            the browser-side behaviour, one typed module each; entry.ts starts them
  styles/site.css     the one stylesheet
  lib/                content.ts (typed content), caseStudies.ts (the Markdown reader), icons.ts
  data/               the content: projects, skills, experience, credentials, about, contact
  content/
    case-studies/     one Markdown file per case study
    diagrams/         the architecture diagrams, as SVG
public/
  assets/             fonts and logos
  images/             covers, screenshots, certificates and link-preview images
  casey-cv.pdf        my CV
  casey-ats-resume.pdf  my ATS resume
scripts/              serve.ts (serves the build like GitHub Pages does) and lighthouse.ts
tools/                helpers I run by hand: covers, link previews, diagrams, resume PDFs, GitHub numbers
tests/
  unit/               Vitest: components, the case-study reader and the browser modules
  e2e/                Playwright: the built site in a real browser
```

## Running it locally

You need Node 22.18 or newer (the tools run TypeScript directly).

```bash
npm ci
```

```bash
npm run dev
```

Then go to http://localhost:4321/portfolio/. Pages, styles and browser scripts all reload as you save.

To see the real static build the way GitHub Pages serves it:

```bash
npm run build
```

```bash
npm run preview
```

Then go to http://127.0.0.1:4173/portfolio/.

## Changing the content

Edit the files in `src/data/` or `src/content/case-studies/`. `npm run check` checks the content and the code against their types, and the build stops if a case study has a heading it doesn't know or a blank that was never filled in. In `npm run dev`, an unfilled blank shows as a highlighted note instead.

The helpers in `tools/` take screenshots with Playwright. They use Playwright's own Chromium (`npx playwright install chromium`), or an installed browser if you set `PW_CHANNEL=msedge` or `PW_CHANNEL=chrome`.

| Command | What it does |
| --- | --- |
| `npm run covers` | Remakes the LakbayWise and Mosswork poster covers on the project cards |
| `npm run og` | Remakes the link-preview images |
| `npm run diagrams` | Redraws the architecture diagrams |
| `npm run pdfs` | Prints my CV and ATS resume to PDF |
| `npm run stats` | Refreshes the GitHub numbers. Only private repos need a `GITHUB_TOKEN`. |

## Checks

```bash
npm run check
```

Strict TypeScript over the pages, components, browser modules, tools and tests (`astro check`).

```bash
npm run test:unit
```

Fast checks in a simulated browser (Vitest): the Markdown case-study reader and the errors it must give, the components rendered the way the build renders them, the GitHub numbers display, and the browser behaviours.

```bash
npm test
```

34 checks in a real browser (Playwright) against the built site: every page loads without errors and fits phone, tablet and desktop screens; passes automated accessibility checks (axe) in light and dark mode; has no broken links or files; shows link previews; and falls back to the still library for reduced motion and when WebGL is missing. Run `npm run build` first. The first time, install the browser with `npx playwright install chromium`, or set `PW_CHANNEL=msedge` to use Edge.

```bash
npm run lighthouse
```

Runs Lighthouse on the home page and a project page on a throttled phone profile, and fails if performance drops under 85 or accessibility, best practices or SEO under 95. The home page is measured with the still library, because a CI machine has no graphics card to draw the 3D scene.

## How changes go live

`main` is the live branch. Every change goes on its own branch and into a pull request. GitHub Actions type-checks, tests and runs Lighthouse on every push and pull request, and when a pull request is merged into `main` it builds the site and publishes it to GitHub Pages.
