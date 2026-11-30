// Makes public/james-sparkes-cv.pdf from the /cv-print/ page, so the PDF always matches the
// website CV (both read src/data/cv.ts). Run with `npm run cv:pdf`, which builds the site first.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// Playwright isn't a project dependency (it's large and brings its own browser). Install it once with
// `npm i --no-save playwright && npx playwright install chromium` (a global install isn't found from here).
const { chromium } = createRequire(import.meta.url)('playwright');
import { setPdfMeta } from './pdf-meta.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const out = fileURLToPath(new URL('../public/james-sparkes-cv.pdf', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

// Serve the built site (dist/) so the page's fonts and assets load exactly as they do online
const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (path === '' || path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(dist, path));
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/cv-print/`;

try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.emulateMedia({ media: 'print' });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // A4 is 297mm (1123px at 96dpi). Warn rather than silently spilling onto a second page.
  const height = await page.evaluate(() => document.querySelector('.page').scrollHeight);
  if (height > 1123) console.warn(`Warning: the CV is ${height}px tall and will run onto a second page (A4 fits 1123px).`);

  // tagged: adds a document structure (headings, lists) that screen readers and CV parsers can use
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true, outline: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await browser.close();
  await setPdfMeta(out, {
    title: 'James Sparkes – Senior Product Designer CV',
    subject: 'CV of James Sparkes, a senior product designer in London: healthtech and B2B SaaS, from user research to production code.',
  });
  console.log(`Wrote ${out}`);
} finally {
  server.close();
}
