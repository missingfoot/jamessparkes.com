// Gallery strips (.project-images): the sideways rows of images in case studies.
// Paged, a whole image at a time, the same everywhere: drag or the arrows on desktop, swipe on phones, dots underneath.
// On phones, swiping on past the last image glides back to the first.
// Clicking an image to open it full screen is handled by viewer.ts.
import { isPhone, onChange, phoneQuery, reducedMotion, scrollBehavior } from './ui';

const galleries = [...document.querySelectorAll<HTMLElement>('.project-images')];

// Lazy images in a sideways strip only load when scrolled into view, which flashes blank while swiping.
// Once a gallery is near the screen, load all of its images.
if ('IntersectionObserver' in window) {
  const eager = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((im) => (im.loading = 'eager'));
        eager.unobserve(entry.target);
      }
    },
    { rootMargin: '400px 0px' },
  );
  galleries.forEach((g) => eager.observe(g));
}

for (const gallery of galleries) {
  labelStrip(gallery);
  addPaging(gallery);
  loopAtEnd(gallery);
}

/** A labelled region. On phones the images don't open anything, so the strip itself is focusable,
 *  letting keyboard users scroll it with the arrow keys (on larger screens each image is focusable, viewer.ts). */
function labelStrip(gallery: HTMLElement) {
  gallery.setAttribute('role', 'region');
  // Named after the section it's in, so a page with more than one gallery has distinct names
  const headings = [...document.querySelectorAll<HTMLElement>('.project-case-study h2')];
  const section = headings.filter((h) => h.compareDocumentPosition(gallery) & Node.DOCUMENT_POSITION_FOLLOWING).pop();
  gallery.setAttribute('aria-label', section ? `Image gallery: ${section.textContent?.trim()}` : 'Image gallery');
  const apply = () => (isPhone() ? (gallery.tabIndex = 0) : gallery.removeAttribute('tabindex'));
  apply();
  onChange(phoneQuery, apply);
}

/** The strip moves a page at a time, the same everywhere: one image per page, each coming to rest in line with
 *  the text (the strip's padding). Swipes and trackpads snap there (CSS scroll-snap); a mouse drag follows the
 *  pointer and then settles on the next or previous page; the arrows step one page.
 *  Near the end, the last few images may all fit at once: those share the final page, the strip's furthest scroll.
 *  Under the strip: dots, one per page, and (desktop and tablet; hidden by CSS on phones) previous and next arrows
 *  at the text's edges. The dots are an indicator only, so they aren't tappable. */
function addPaging(gallery: HTMLElement) {
  const thumbs = [...gallery.querySelectorAll<HTMLElement>('.project-thumb')];
  if (thumbs.length < 2) {
    enableDrag(gallery, () => {});
    return;
  }

  const controls = document.createElement('div');
  controls.className = 'gallery-controls';
  const arrow = (label: string, path: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--sm btn--float round-button gallery-arrow';
    b.setAttribute('aria-label', label);
    b.innerHTML = `<svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
    return b;
  };
  const prev = arrow('Previous image', 'm15 18-6-6 6-6');
  const next = arrow('Next image', 'm9 18 6-6-6-6');
  // A visual page count, not a control: hidden from screen readers (the images themselves carry the content)
  const dots = document.createElement('div');
  dots.className = 'gallery-dots';
  dots.setAttribute('aria-hidden', 'true');
  controls.append(prev, dots, next);
  gallery.insertAdjacentElement('afterend', controls);

  // Each page's scroll position: where its image rests in line with the text, as far as the strip can scroll
  let pages: number[] = [];
  const measure = () => {
    const first = thumbs[0].getBoundingClientRect().left;
    const max = gallery.scrollWidth - gallery.clientWidth;
    pages = [];
    for (const t of thumbs) {
      const at = Math.min(max, Math.max(0, t.getBoundingClientRect().left - first));
      if (!pages.length || at - pages[pages.length - 1] > 4) pages.push(at);
    }
    if (dots.children.length !== pages.length) dots.replaceChildren(...pages.map(() => document.createElement('span')));
  };
  const nearest = () => {
    let best = 0;
    pages.forEach((at, i) => { if (Math.abs(at - gallery.scrollLeft) < Math.abs(pages[best] - gallery.scrollLeft)) best = i; });
    return best;
  };

  // The page shown (or being glided to: a second click while moving goes on from there, it doesn't stall)
  let page = 0;
  let gliding = false;
  const show = (i: number) => {
    page = i;
    [...dots.children].forEach((d, j) => d.classList.toggle('is-current', j === i));
    prev.disabled = i <= 0;
    next.disabled = i >= pages.length - 1;
  };

  // Glide to a page. Snapping is off while it moves (so the browser can't pull it elsewhere partway) and back on
  // once it has arrived, exactly on a snap point. `page` is set straight away, so a click mid-glide goes on from there.
  let settle = 0;
  const stop = () => {
    clearTimeout(settle);
    gliding = false;
    gallery.classList.remove('is-gliding');
  };
  const go = (i: number) => {
    measure();
    i = Math.max(0, Math.min(pages.length - 1, i));
    show(i);
    gliding = true;
    gallery.classList.add('is-gliding');
    gallery.scrollTo({ left: pages[i], behavior: scrollBehavior() });
    clearTimeout(settle);
    settle = window.setTimeout(stop, reducedMotion() ? 50 : 700);   // browsers without scrollend
  };
  gallery.addEventListener('scrollend', () => gliding && stop());

  prev.addEventListener('click', () => go(page - 1));
  next.addEventListener('click', () => go(page + 1));
  // Letting go of a drag: one page on in the direction dragged once it's gone 40px, otherwise back to where it was
  enableDrag(gallery, (from, dx) => {
    const start = pages.reduce((b, at, i) => (Math.abs(at - from) < Math.abs(pages[b] - from) ? i : b), 0);
    go(Math.abs(dx) > 40 ? start - Math.sign(dx) : start);
  });

  // Swipes, trackpads and keys move the strip themselves: follow along
  gallery.addEventListener('scroll', () => { if (!gliding) show(nearest()); }, { passive: true });
  window.addEventListener('resize', () => { measure(); show(nearest()); });
  measure();
  show(0);
}

/** Mouse: drag the strip sideways (snapping off, so it follows the pointer), then let `release` settle it on a page.
 *  A drag isn't a click, so it doesn't open the viewer. */
function enableDrag(gallery: HTMLElement, release: (from: number, dx: number) => void) {
  let isDown = false;
  let moved = false;
  let startX = 0;
  let startScroll = 0;

  gallery.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    isDown = true;
    moved = false;
    startX = e.pageX;
    startScroll = gallery.scrollLeft;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const dx = e.pageX - startX;
    if (!moved && Math.abs(dx) <= 3) return;
    if (!moved) gallery.classList.add('dragging');
    moved = true;
    gallery.scrollLeft = startScroll - dx;
  });
  window.addEventListener('mouseup', (e) => {
    if (!isDown) return;
    isDown = false;
    if (!moved) return;
    // Start the glide before snapping comes back on, or the browser jumps straight to a snap point
    release(startScroll, e.pageX - startX);
    gallery.classList.remove('dragging');
  });
  // Firefox ignores -webkit-user-drag and starts its own image drag, which swallows the mouseup
  gallery.addEventListener('dragstart', (e) => e.preventDefault());
  // Suppress the click that opens the viewer when the mousedown was actually a drag
  gallery.addEventListener(
    'click',
    (e) => {
      if (!moved) return;
      e.stopPropagation();
      e.preventDefault();
    },
    true,
  );
}

/** Touch: swiping on past the last image glides back to the first. */
function loopAtEnd(gallery: HTMLElement) {
  let swipe: { x: number; y: number; loop: boolean } | null = null;
  gallery.addEventListener(
    'touchstart',
    (e) => {
      swipe = atEnd(gallery) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, loop: false } : null;
    },
    { passive: true },
  );
  gallery.addEventListener(
    'touchmove',
    (e) => {
      if (!swipe) return;
      const dx = e.touches[0].clientX - swipe.x;
      const dy = e.touches[0].clientY - swipe.y;
      swipe.loop = dx < -50 && Math.abs(dx) > Math.abs(dy);
    },
    { passive: true },
  );
  gallery.addEventListener(
    'touchend',
    () => {
      const loop = swipe?.loop;
      swipe = null;
      // Wait for the edge bounce to settle, then glide back
      if (loop) setTimeout(() => gallery.scrollTo({ left: 0, behavior: scrollBehavior() }), 120);
    },
    { passive: true },
  );
  gallery.addEventListener('touchcancel', () => (swipe = null), { passive: true });
}

function atEnd(gallery: HTMLElement) {
  return gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 4;
}
