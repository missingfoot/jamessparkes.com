// src/content.config.ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Search results and link previews: what the project is, after its name.
      seoTitle: z.string().optional(),
      description: z.string(),
      // About page cards: one line on what I did (work) or the gist (personal).
      summary: z.string().optional(),
      tags: z.array(z.string()),
      category: z.enum(['work', 'personal']).default('work'),
      // Personal projects only: a small label in the sidebar and homepage listing.
      kind: z.enum(['Game', 'Mod', 'Tool', '3D']).optional(),
      // Personal projects only: the month it was made, e.g. "2026-03", shown as "Mar 2026" on the homepage
      // card. Keep `order` newest first to match, so the list reads as a log of progress.
      date: z.string().regex(/^\d{4}-\d{2}$/).optional(),
      // Work projects only: the industry, a small label beside the name in the sidebar, e.g. "Healthtech".
      industry: z.string().optional(),
      // Work projects only: shown above the title on the homepage, e.g. "2022 – 2025".
      years: z.string().optional(),
      // Work projects only: my job title there, shown above the highlights.
      role: z.string().optional(),
      // Work projects only: headline results shown at the top of the case study.
      // Optional `category`: a one- or two-word topic shown above the point.
      highlights: z.array(z.object({ category: z.string().optional(), icon: z.string().optional(), value: z.string(), label: z.string() })).optional(),
      // Work projects only: a client's or colleague's words about working with me, shown under the highlights.
      // `by` is who said it, e.g. "Client, H4 Technologies"; `source` is where it was said, e.g. "LinkedIn recommendation".
      quote: z.object({ text: z.string(), by: z.string(), source: z.string().optional() }).optional(),
      order: z.number(),
      visible: z.boolean().default(true),
      images: z.array(z.object({ src: image(), alt: z.string() })),
      // Homepage timeline thumbnail; falls back to the first gallery image.
      cover: image().optional(),
      // Background colour behind screenshots and recordings (class="stage"), matching the project's gallery images.
      stage: z.string().optional(),
      // Corner radius in px for those screenshots (not videos), to match the app's own windows (KDE's are small). Default: --media-radius.
      screenRadius: z.number().optional(),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // Position on the original blog page, to keep same-day posts in their old order
    order: z.number(),
    categories: z.array(z.string()),
    tags: z.array(z.string()).default([]),
    originalUrl: z.string().url(),
  }),
});

// Thoughts: opinion pieces, listed under the Thoughts tab on the homepage
const thoughts = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/thoughts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // The card summary on the homepage, and the description in search results and link previews
      description: z.string(),
      date: z.coerce.date(),
      // Link preview image (the homepage cards are text only)
      cover: image().optional(),
      visible: z.boolean().default(true),
    }),
});

export const collections = { projects, blog, thoughts };
