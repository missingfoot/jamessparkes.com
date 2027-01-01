// astro.config.mjs
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Browser targets for the CSS minifier (lightningcss). Without explicit targets it
// collapses prefixed/standard pairs (e.g. -webkit-backdrop-filter + backdrop-filter)
// down to one, which was dropping the blur in Chrome/Firefox.
const cssTargets = { chrome: 87 << 16, firefox: 78 << 16, safari: 14 << 16 };

export default defineConfig({
  site: 'https://www.jamessparkes.com',
  // Not Astro's usual 4321: the findmoves app runs there, and the browser keeps a copy of it that opens instead of this site
  server: { port: 4330 },
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/blog/') && !page.includes('/cv-print/') && !page.includes('/contact/thanks') })],
  // Fetch a page when its link is hovered (or touched) so clicks feel instant
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    css: {
      transformer: 'lightningcss',
      lightningcss: { targets: cssTargets },
    },
    build: { cssTarget: ['chrome87', 'firefox78', 'safari14'] },
  },
});
