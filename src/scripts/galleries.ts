// Gallery strips (.project-images): the sideways rows of images in case studies.
// Desktop: drag to scroll. Phones: swipe, dots underneath, and swiping past the last image glides back to the first.
// Clicking an image to open it full screen is handled by viewer.ts.
import { isPhone, onChange, phoneQuery, scrollBehavior } from './ui';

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
  enableDrag(gallery);
  addDots(gallery);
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

/** Mouse: drag the strip sideways. A drag isn't a click, so it doesn't open the viewer. */
function enableDrag(gallery: HTMLElement) {
  let isDown = false;
  let moved = false;
  let startX = 0;
  let startScroll = 0;

  gallery.addEventListener('mousedown', (e) => {
    isDown = true;
    moved = false;
    gallery.classList.add('dragging');
    startX = e.pageX;
    startScroll = gallery.scrollLeft;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const dx = e.pageX - startX;
    if (Math.abs(dx) > 3) moved = true;
    gallery.scrollLeft = startScroll - dx;
  });
  window.addEventListener('mouseup', () => {
    isDown = false;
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

/** Phones: dots under a multi-image gallery, showing which image you're on and that it scrolls (hidden by CSS elsewhere). */
function addDots(gallery: HTMLElement) {
  const thumbs = [...gallery.querySelectorAll<HTMLElement>('.project-thumb')];
  if (thumbs.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'gallery-dots';
  dots.setAttribute('aria-label', 'Gallery position');
  const buttons = thumbs.map((thumb, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Image ${i + 1} of ${thumbs.length}`);
    dot.addEventListener('click', () => {
      const padding = parseFloat(getComputedStyle(gallery).paddingLeft || '0');
      gallery.scrollTo({ left: thumb.offsetLeft - gallery.offsetLeft - padding, behavior: scrollBehavior() });
    });
    dots.appendChild(dot);
    return dot;
  });
  gallery.insertAdjacentElement('afterend', dots);

  const sync = () => {
    // The current image is the last one whose left edge has reached the start of the strip
    const start = gallery.getBoundingClientRect().left + 24;
    let current = 0;
    thumbs.forEach((t, i) => {
      if (t.getBoundingClientRect().left <= start) current = i;
    });
    if (atEnd(gallery)) current = thumbs.length - 1;
    buttons.forEach((b, i) => b.setAttribute('aria-current', i === current ? 'true' : 'false'));
  };
  gallery.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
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
