// src/lib/blog-filter.ts
// Search and category filtering for the /blog/ page. Plain functions so they
// run in the browser and under `node --test` (erasable TS syntax only).

export interface FilterState {
  q: string;
  cat: string | null;
}

export function slugify(s: string): string {
  return normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase();
}

/**
 * Search syntax: words separated by spaces are one exact phrase ("last of us");
 * `+` separates terms that must all appear somewhere ("typeface+logo").
 */
export function searchTerms(q: string): string[] {
  return q
    .split('+')
    .map((t) => t.trim().replace(/\s+/g, ' '))
    .filter(Boolean);
}

/** `post.text` must already be normalized, with whitespace collapsed. */
export function matches(post: { text: string; categorySlugs: string[] }, q: string, cat: string | null): boolean {
  if (cat && !post.categorySlugs.includes(cat)) return false;
  return searchTerms(normalize(q)).every((term) => post.text.includes(term));
}

export function readState(search: string, knownCats: string[]): FilterState {
  const params = new URLSearchParams(search);
  const cat = params.get('cat');
  return { q: params.get('q') ?? '', cat: cat && knownCats.includes(cat) ? cat : null };
}

export function writeState(state: FilterState): string {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat) params.set('cat', state.cat);
  const s = params.toString();
  return s ? `?${s}` : '';
}

/** Newest first; posts from the same day keep the old blog's order (`order` ascending). */
export function byNewest(a: { date: Date; order: number }, b: { date: Date; order: number }): number {
  return b.date.valueOf() - a.date.valueOf() || a.order - b.order;
}

/** Same-length folding (case, accents and quote style, like normalize()) so match positions map straight
 *  back onto the text: each character is folded on its own, and kept as it was if folding would change its length. */
const fold = (s: string) =>
  Array.from(s.toLowerCase(), (ch) => {
    const base = ch.normalize('NFD').replace(/\p{M}/gu, '');
    return base.length === ch.length ? base : ch;
  }).join('').replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"');

/** [start, end) ranges in `text` where any search term occurs, sorted and merged. */
export function findRanges(text: string, q: string): [number, number][] {
  const terms = searchTerms(fold(q));
  if (!terms.length) return [];
  const hay = fold(text);
  const found: [number, number][] = [];
  for (const term of terms) {
    // A phrase matches across any run of whitespace in the text
    const pattern = term
      .split(' ')
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('\\s+');
    for (const m of hay.matchAll(new RegExp(pattern, 'g'))) found.push([m.index, m.index + m[0].length]);
  }
  found.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of found) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}
