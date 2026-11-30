// /cv-print/ is only there for scripts/cv-pdf.mjs to print the CV PDF from, and it has my phone number and
// email address on it, which the website doesn't show. Remove it from the built site so it's never deployed.
// `npm run cv:pdf` runs astro build directly (not this), so the PDF script still finds the page.
import { rm } from 'node:fs/promises';
await rm(new URL('../dist/cv-print', import.meta.url), { recursive: true, force: true });
