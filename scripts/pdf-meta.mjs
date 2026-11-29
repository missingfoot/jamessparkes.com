// Sets the document details that ATS systems, AI tools and PDF viewers read: title, author, subject, keywords and
// language. Used by cv-pdf.mjs and cv-ats.mjs after Chromium writes each PDF. No hidden text: only standard metadata.
import { readFile, writeFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';

export const CV_KEYWORDS = [
  'Senior Product Designer', 'Product Design', 'UX Design', 'UI Design', 'Design Systems', 'User Research',
  'Prototyping', 'Interaction Design', 'Workflow Design', 'Accessibility', 'Product Management', 'AI-assisted design',
  'Healthtech', 'B2B SaaS', 'Regulated software', 'Ticketing', 'Marketplaces', 'Figma', 'React', 'TypeScript',
  'Tailwind CSS', 'Ruby on Rails', 'Claude Code', 'London',
];

export async function setPdfMeta(path, { title, subject, keywords = CV_KEYWORDS }) {
  const pdf = await PDFDocument.load(await readFile(path), { updateMetadata: false });
  pdf.setTitle(title, { showInWindowTitleBar: true });
  pdf.setAuthor('James Sparkes');
  pdf.setSubject(subject);
  // One comma-separated string, so multi-word keywords stay intact (pdf-lib joins an array with spaces)
  pdf.setKeywords([keywords.join(', ')]);
  pdf.setLanguage('en-GB');
  pdf.setCreator('jamessparkes.com');
  pdf.setProducer('jamessparkes.com');
  const now = new Date();
  pdf.setCreationDate(now);
  pdf.setModificationDate(now);
  await writeFile(path, await pdf.save({ useObjectStreams: false }));
}
