// Makes cv/James-Sparkes-Senior-Product-Designer-CV.pdf: a plain, single-column CV with every job, for uploading to
// applicant tracking systems (ATS). Built from src/data/cv.ts, the same source as the website CV,
// but saved outside public/ so it's never published on the site. Run via `npm run cv:pdf`.
import { build } from 'esbuild';
import { mkdir, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

// Playwright: see scripts/cv-pdf.mjs for how to install it
const { chromium } = createRequire(import.meta.url)('playwright');
import { setPdfMeta } from './pdf-meta.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const tmp = fileURLToPath(new URL('../node_modules/.cache/cv-data.mjs', import.meta.url));
const outDir = fileURLToPath(new URL('../cv/', import.meta.url));
// A file name recruiters can recognise in their ATS list
const out = `${outDir}James-Sparkes-Senior-Product-Designer-CV.pdf`;

// Load the TypeScript CV data by bundling it to a temporary ES module
await build({ entryPoints: [`${root}src/data/cv.ts`], bundle: true, format: 'esm', platform: 'node', outfile: tmp, logLevel: 'silent' });
const { contact, summary, jobs, skills, education } = await import(`${pathToFileURL(tmp).href}?t=${Date.now()}`);
await rm(tmp, { force: true });

// The data can contain <strong> and HTML entities. Keep the text, drop the markup.
const plain = (html) => html.replace(/<[^>]+>/g, '');

const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<title>${contact.name} – ${contact.role} CV</title>
<style>
  @page { size: A4; margin: 16mm 18mm; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.4; color: #000; margin: 0; }
  h1 { font-size: 18pt; margin: 0 0 2pt; }
  h2 { font-size: 12pt; margin: 14pt 0 4pt; padding-bottom: 2pt; border-bottom: 1px solid #000; }
  h3 { font-size: 10.5pt; margin: 10pt 0 1pt; }
  p { margin: 0 0 4pt; }
  ul { margin: 2pt 0 0; padding-left: 14pt; }
  li { margin-bottom: 2pt; }
  .meta { margin: 0 0 2pt; }
  a { color: #000; text-decoration: none; }
  /* Keep each job together, and never leave a heading alone at the bottom of a page */
  .job { break-inside: avoid; }
  h2, h3 { break-after: avoid; }
</style>
</head>
<body>
  <h1>${contact.name}</h1>
  <p class="meta">${contact.role}</p>
  <p class="meta">London, UK | ${contact.phone} | <a href="mailto:${contact.email}">${contact.email}</a></p>
  <p class="meta"><a href="https://www.${contact.website}">${contact.website}</a> | <a href="https://www.${contact.linkedin}">${contact.linkedin}</a></p>

  <h2>Summary</h2>
  <p>${plain(summary)}</p>

  <h2>Experience</h2>
  ${jobs.map((job) => `
  <section class="job">
  <h3>${plain(job.title)}, ${plain(job.company)}</h3>
  <p class="meta">${plain(job.dates)} | ${plain(job.location)}</p>
  <ul>${job.points.map((point) => `<li>${plain(point)}</li>`).join('')}</ul>
  </section>`).join('')}

  <h2>Skills</h2>
  ${skills.map((group) => `<p>${group.label}: ${plain(group.items)}</p>`).join('')}

  <h2>Education</h2>
  <p>${plain(education.degree)}, ${education.school}, ${plain(education.years)}</p>
</body>
</html>`;

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({ path: out, format: 'A4', preferCSSPageSize: true, tagged: true, outline: true });
await browser.close();
await setPdfMeta(out, {
  title: `${contact.name} – ${contact.role} CV`,
  subject: `Full CV of ${contact.name}, a senior product designer in London: healthtech and B2B SaaS, from user research to production code.`,
});
console.log(`Wrote ${out}`);
