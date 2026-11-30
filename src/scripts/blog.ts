// Uni Blog page (pages/blog.astro): search, category and tag filters, highlighting matches,
// the phone filter sheet, back to top and click-to-play video embeds.
// The matching logic itself is in lib/blog-filter.ts, which has tests.
import { matches, normalize, readState, writeState, findRanges } from '../lib/blog-filter';
import { scrollBehavior } from './ui';

const view = document.querySelector<HTMLElement>('.blog-view')!;
const controls = view.querySelector<HTMLElement>('.blog-controls')!;
const input = view.querySelector<HTMLInputElement>('#blog-search')!;
const chips = [...view.querySelectorAll<HTMLButtonElement>('.blog-cat')];
const empty = view.querySelector<HTMLElement>('.blog-empty')!;
const status = view.querySelector<HTMLElement>('.blog-status')!;
const results = view.querySelector<HTMLElement>('.blog-results')!;
const resultsTitle = results.querySelector<HTMLElement>('.blog-results-title')!;
const resultsCount = results.querySelector<HTMLElement>('.blog-results-count')!;
// Category names in each post's date line and the tags under it, marked when selected
const catLabels = [...view.querySelectorAll<HTMLElement>('.blog-post-cat, .blog-tag')];
const postTags = [...view.querySelectorAll<HTMLButtonElement>('.blog-tag')];
const moreTags = view.querySelector<HTMLDetailsElement>('.blog-more-tags')!;
const nameOf = (slug: string | null) =>
  slug ? view.querySelector<HTMLElement>(`[data-cat="${CSS.escape(slug)}"][data-name]`)?.dataset.name : undefined;
const knownCats = (view.dataset.cats ?? '').split(' ').filter(Boolean);
const posts = [...view.querySelectorAll<HTMLElement>('.blog-post')].map((el) => ({
  el,
  // Title, date, categories, body and tags are all in the post's own text
  text: normalize(el.textContent ?? '').replace(/\s+/g, ' '),
  categorySlugs: (el.dataset.cats ?? '').split(' ').filter(Boolean),
}));

let state = readState(location.search, knownCats);

function apply() {
  let shown = 0;
  for (const p of posts) {
    const ok = matches(p, state.q, state.cat);
    p.el.hidden = !ok;
    // The first visible post drops its top rule so it never doubles up with the line above
    p.el.classList.toggle('is-first', ok && shown === 0);
    if (ok) shown++;
  }
  chips.forEach((c) => c.setAttribute('aria-pressed', String((c.dataset.cat || null) === state.cat)));
  empty.hidden = shown > 0;
  // With a category selected, the heading above the posts carries the count instead
  status.textContent = state.q && !state.cat ? `${shown} of ${posts.length} posts` : '';
  // Name the selected category above the posts and mark it inside each post
  const name = nameOf(state.cat);
  results.hidden = !name;
  if (name) {
    resultsTitle.textContent = name;
    resultsCount.textContent = `${shown} ${shown === 1 ? 'post' : 'posts'}${state.q ? ` matching “${state.q}”` : ''}`;
  }
  for (const el of catLabels) el.classList.toggle('is-active', el.dataset.cat === state.cat);
  for (const t of postTags) t.setAttribute('aria-pressed', String(t.dataset.cat === state.cat));
  highlight();
  history.replaceState(history.state, '', `${location.pathname}${writeState(state)}${location.hash}`);
}

// Mark search matches in the visible posts' titles, bodies and tags (CSS Custom Highlight API;
// browsers without it simply show no marks)
const canHighlight = typeof Highlight !== 'undefined' && 'highlights' in CSS;
function highlight() {
  if (!canHighlight) return;
  CSS.highlights.delete('blog-search');
  if (!state.q) return;
  const ranges: Range[] = [];
  for (const p of posts) {
    if (p.el.hidden) continue;
    for (const root of p.el.querySelectorAll('.blog-post-title, .blog-body, .blog-tags')) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const [start, end] of findRanges(node.nodeValue ?? '', state.q)) {
          const r = new Range();
          r.setStart(node, start);
          r.setEnd(node, end);
          ranges.push(r);
        }
      }
    }
  }
  CSS.highlights.set('blog-search', new Highlight(...ranges));
}

// Change the filter without losing your place: the post at the top of the screen stays
// exactly where it was if it's still in the results; otherwise start from the first result
function update(next: typeof state, keep?: HTMLElement) {
  const anchor = keep ?? posts.find((p) => !p.el.hidden && p.el.getBoundingClientRect().bottom > 0)?.el;
  const before = anchor?.getBoundingClientRect().top ?? 0;
  state = next;
  apply();
  if (anchor && !anchor.hidden) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  else if (view.getBoundingClientRect().top < 0) view.scrollIntoView();
}

controls.hidden = false;
input.value = state.q;
apply();

let timer: ReturnType<typeof setTimeout>;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    update({ ...state, q: input.value.trim() });
  }, 120);
});
chips.forEach((c) =>
  c.addEventListener('click', () => {
    update({ ...state, cat: c.dataset.cat || null });
  })
);
// Phones: the floating Filter button opens search & filters as a sheet from the bottom
const sheetToggle = document.querySelector<HTMLButtonElement>('.blog-filter-toggle')!;
const setSheet = (open: boolean) => {
  view.classList.toggle('filters-open', open);
  sheetToggle.setAttribute('aria-expanded', String(open));
  if (!open && document.activeElement instanceof HTMLElement && controls.contains(document.activeElement)) {
    document.activeElement.blur();
  }
};
sheetToggle.hidden = false;
sheetToggle.addEventListener('click', () => setSheet(true));
view.querySelector('.blog-sheet-done')!.addEventListener('click', () => setSheet(false));
// Tapping the dimmed page behind the sheet closes it
view.addEventListener('click', (e) => {
  if (view.classList.contains('filters-open') && !controls.contains(e.target as Node)) setSheet(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setSheet(false);
});
// Picking a category or tag closes the sheet so the results show
chips.forEach((c) => c.addEventListener('click', () => setSheet(false)));

// The X next to the heading clears the category or tag (a search stays)
results.querySelector('.blog-results-clear')!.addEventListener('click', () => update({ ...state, cat: null }));

// A tag under a post filters by it; clicking the selected tag again goes back to all posts
postTags.forEach((t) =>
  t.addEventListener('click', () => {
    update({ ...state, cat: state.cat === t.dataset.cat ? null : t.dataset.cat! }, t.closest<HTMLElement>('.blog-post')!);
  })
);
// Open "View more" when the page loads with one of its tags selected
if (moreTags.querySelector(`[data-cat="${CSS.escape(state.cat ?? '')}"]`)) moreTags.open = true;

// Back to top: shows once you're well into the posts
const topButton = view.querySelector<HTMLButtonElement>('.blog-top')!;
const syncTopButton = () => topButton.classList.toggle('is-visible', window.scrollY > 800);
window.addEventListener('scroll', syncTopButton, { passive: true });
syncTopButton();
topButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  input.focus({ preventScroll: true });
});

// Dev server only: mark dead links (from npm run blog:check-links) with the reason on hover
const deadData = document.getElementById('blog-dead-links');
if (deadData) {
  const deadLinks: Record<string, string> = JSON.parse(deadData.textContent || '{}');
  for (const a of view.querySelectorAll<HTMLAnchorElement>('.blog-body a[href^="http"]')) {
    const reason = deadLinks[a.getAttribute('href') ?? ''];
    if (reason) {
      a.classList.add('is-dead');
      a.title = `Dead link: ${reason}`;
    }
  }
}

// Videos: a link until clicked, then the real player. YouTube thumbnails load near the viewport.
const embeds = [...view.querySelectorAll<HTMLAnchorElement>('a.video-embed')];
const thumbs = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const a = e.target as HTMLAnchorElement;
      a.style.backgroundImage = `url(https://i.ytimg.com/vi/${a.dataset.id}/hqdefault.jpg)`;
      thumbs.unobserve(a);
    }
  },
  { rootMargin: '600px' }
);
for (const a of embeds) {
  a.setAttribute('aria-label', `Play video (${a.dataset.provider === 'youtube' ? 'YouTube' : 'Vimeo'})`);
  a.dataset.label = a.dataset.provider === 'youtube' ? 'YouTube' : 'Vimeo';
  if (a.dataset.provider === 'youtube') thumbs.observe(a);
  a.addEventListener('click', (ev) => {
    ev.preventDefault();
    const id = a.dataset.id;
    const frame = document.createElement('iframe');
    frame.className = 'video-embed-frame';
    frame.src =
      a.dataset.provider === 'youtube'
        ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
        : `https://player.vimeo.com/video/${id}?${a.dataset.hash ? `h=${a.dataset.hash}&` : ''}autoplay=1`;
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.title = 'Video';
    a.replaceWith(frame);
  });
}
