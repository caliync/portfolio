// Unit and component tests (npm run test:unit). They run in a simulated browser (happy-dom), so
// they're fast and need no real browser; tests/e2e/ covers the real thing. getViteConfig gives
// them Astro's own setup, so .astro components render exactly as they do in the build.
import { getViteConfig } from 'astro/config'
import type { ViteUserConfig } from 'vitest/config'

const config: ViteUserConfig = {
  test: {
    environment: 'happy-dom',
    include: ['tests/unit/**/*.test.ts'],
  },
}

// Astro and Vitest each bring their own copy of Vite's types; the settings themselves are the same.
export default getViteConfig(config as Parameters<typeof getViteConfig>[0])
