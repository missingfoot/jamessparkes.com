// Full-screen viewer (styles/parts/lightbox.css), for tablets and desktop. On phones a picture or video is
// already full width, so tapping one does nothing: you swipe the gallery strip instead (galleries.ts).
// - Gallery images: arrows, keys, one image per wheel or trackpad gesture, and on touch screens a carousel
//   swipe (the neighbouring images slide in with your finger) or a swipe down to close.
// - Collages (.pinboard): the same viewer, showing each picture whole instead of cropped. These open on phones
//   too, because the pictures are small there. Single pictures marked .opens do the same, and all of a page's
//   make one set, so the arrows step through them in order.
// - Inline videos: open in the same overlay, playing from the start.
import { ease, isPhone, onChange, phoneQuery, reducedMotion } from './ui';

const icon = (paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const iconClose = icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
const iconLeft = icon('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>');
const iconRight = icon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');

function makeOverlay(label: string, html: string) {
  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', label);
  overlay.innerHTML = html;
  document.body.appendChild(overlay);
  return overlay;
}

// Keyboard and screen readers: opening moves focus into the viewer, Tab stays inside it,
// and closing puts focus back on whatever opened it
function dialogFocus(overlay: HTMLElement) {
  let opener: HTMLElement | null = null;
  const buttons = () => [...overlay.querySelectorAll<HTMLButtonElement>('button')].filter((b) => b.offsetParent);
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const list = buttons();
    if (!list.length) return;
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  return {
    opened() {
      opener = document.activeElement as HTMLElement | null;
      overlay.querySelector<HTMLButtonElement>('[data-lb-close]')?.focus({ preventScroll: true });
    },
    closed() {
      opener?.focus({ preventScroll: true });
      opener = null;
    },
  };
}

// Tablets and desktop: things that open the viewer can be reached and opened from the keyboard.
// On phones they don't open it, so they stay out of the tab order (unless onPhones is set).
function keyboardOpener(el: HTMLElement, label: string, open: () => void, role = 'button', onPhones = false) {
  const off = () => isPhone() && !onPhones;
  // Put back the element's own label on phones (a video's description), rather than leave it unnamed
  const own = el.getAttribute('aria-label');
  const apply = () => {
    if (off()) {
      el.removeAttribute('tabindex');
      if (role) el.removeAttribute('role');
      if (own) el.setAttribute('aria-label', own); else el.removeAttribute('aria-label');
      return;
    }
    el.tabIndex = 0;
    if (role) el.setAttribute('role', role);
    el.setAttribute('aria-label', label);
  };
  apply();
  onChange(phoneQuery, apply);
  el.addEventListener('keydown', (e) => {
    if (off() || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    open();
  });
}

videoViewer();
imageViewer();

function videoViewer() {
  const videos = [...document.querySelectorAll<HTMLVideoElement>('.project-case-study .project-inline-video video, .project-case-study .stage video')];
  if (!videos.length) return;

  const overlay = makeOverlay(
    'Video',
    '<video class="lightbox-img" loop playsinline muted></video>' +
      `<button type="button" class="lightbox-btn lightbox-close" data-lb-close aria-label="Close">${iconClose}</button>`,
  );
  const video = overlay.querySelector('video')!;
  const focus = dialogFocus(overlay);

  // Set only the width to the video's fitted width; height stays auto so the box keeps the video's
  // aspect ratio exactly (no letterbox, no stretch), which puts the rounded corners on the picture's own edges.
  const size = () => {
    const { videoWidth: vw, videoHeight: vh } = video;
    if (!vw || !vh) return;
    const scale = Math.min(window.innerWidth / vw, (window.innerHeight * 0.85) / vh, 1);
    video.style.width = `${Math.round(vw * scale)}px`;
  };
  video.addEventListener('loadedmetadata', size);
  window.addEventListener('resize', () => {
    if (overlay.classList.contains('open')) size();
  });

  const open = (el: HTMLVideoElement) => {
    const source = el.querySelector('source');
    video.style.width = '';
    video.src = source ? source.src : el.currentSrc || el.src;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    video.currentTime = 0;
    video.play().catch(() => {});
    size();
    focus.opened();
  };
  const close = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    video.pause();
    focus.closed();
  };

  videos.forEach((v) => {
    v.addEventListener('click', () => { if (!isPhone()) open(v); });
    // A <video> keeps its own role; it just becomes focusable, and Enter opens it full screen
    keyboardOpener(v, `${v.getAttribute('aria-label') ?? 'Video'}: press Enter to watch full screen`, () => open(v), '');
  });
  overlay.querySelector('[data-lb-close]')!.addEventListener('click', (e) => {
    e.stopPropagation();
    close();
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target === video) close();
  });
  document.addEventListener('keydown', (e) => {
    if (overlay.classList.contains('open') && e.key === 'Escape') close();
  });
}

function imageViewer() {
  const galleries = [...document.querySelectorAll<HTMLElement>('.project-images, .pinboard')];
  const singles = [...document.querySelectorAll<HTMLElement>('.project-figure.opens img')];
  if (!galleries.length && !singles.length) return;

  type Item = { src: string; alt: string };
  // Each gallery gets its own set in the viewer, so the arrows only step through that strip
  let images: Item[] = [];
  let current = 0;

  const overlay = makeOverlay(
    'Image viewer',
    '<img class="lightbox-img" src="" alt="">' +
      '<div class="lightbox-controls">' +
      `<button type="button" class="lightbox-btn" data-lb-prev aria-label="Previous image">${iconLeft}</button>` +
      '<span class="lightbox-counter"></span>' +
      `<button type="button" class="lightbox-btn" data-lb-next aria-label="Next image">${iconRight}</button>` +
      '</div>' +
      `<button type="button" class="lightbox-btn lightbox-close" data-lb-close aria-label="Close">${iconClose}</button>`,
  );
  const img = overlay.querySelector<HTMLImageElement>('.lightbox-img')!;
  const counter = overlay.querySelector<HTMLElement>('.lightbox-counter')!;
  counter.setAttribute('aria-live', 'polite'); // screen readers hear "3 / 10" as you step through
  const focus = dialogFocus(overlay);

  const wrap = (i: number) => ((i % images.length) + images.length) % images.length;
  const show = (index: number) => {
    current = wrap(index);
    img.src = images[current].src;
    img.alt = images[current].alt;
    counter.textContent = `${current + 1} / ${images.length}`;
  };

  // Preload every image in a set as soon as its viewer opens, so swiping never shows a blank
  const preloaded = new Set<string>();
  const preload = (set: Item[]) => {
    for (const item of set) {
      if (preloaded.has(item.src)) continue;
      const im = new Image();
      im.decoding = 'async';
      im.src = item.src;
      preloaded.add(item.src);
    }
  };

  const open = (set: Item[], index: number) => {
    images = set;
    touch = null;
    resetDrag(false);
    overlay.style.backgroundColor = '';
    preload(set);
    show(index);
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    focus.opened();
  };
  const close = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    focus.closed();
  };

  const addSet = (thumbs: HTMLElement[], onPhones: boolean) => {
    const set = thumbs.map((thumb) => {
      const im = thumb instanceof HTMLImageElement ? thumb : thumb.querySelector('img')!;
      return { src: im.currentSrc || im.src, alt: im.alt };
    });
    thumbs.forEach((thumb, i) => {
      thumb.addEventListener('click', () => {
        if (isPhone() && !onPhones) return; // phones swipe the strip itself; the viewer is for tablets and desktop
        open(set, i);
      });
      keyboardOpener(thumb, `Open image ${i + 1} of ${set.length}: ${set[i].alt}`, () => open(set, i), 'button', onPhones);
    });
  };
  for (const gallery of galleries) {
    const collage = gallery.classList.contains('pinboard');
    addSet([...gallery.querySelectorAll<HTMLElement>(collage ? 'img' : '.project-thumb')], collage);
  }
  addSet(singles, true);

  const button = (name: string) => overlay.querySelector<HTMLButtonElement>(`[data-lb-${name}]`)!;
  button('prev').addEventListener('click', (e) => { e.stopPropagation(); show(current - 1); });
  button('next').addEventListener('click', (e) => { e.stopPropagation(); show(current + 1); });
  button('close').addEventListener('click', (e) => { e.stopPropagation(); close(); });

  // Touch: swipe left or right to change image (the neighbouring images slide in with your finger, like a
  // carousel), or swipe down to close.
  type Touch = { x: number; y: number; time: number; axis: 'x' | 'y' | null; dx: number; dy: number };
  let touch: Touch | null = null;
  let dragged = false;
  const GAP = 24;
  // Reduce Motion: the image still follows your finger, but swipes finish without the glide
  const glide = () => (reducedMotion() ? 'none' : `transform 0.28s ${ease('snappy')}, opacity 0.28s`);

  // The images either side, parked off screen and shown only while swiping
  const makeSide = () => {
    const el = document.createElement('img');
    el.className = 'lightbox-img lightbox-side';
    el.alt = '';
    el.setAttribute('aria-hidden', 'true');
    overlay.appendChild(el);
    return el;
  };
  const sidePrev = makeSide();
  const sideNext = makeSide();
  const all = [img, sidePrev, sideNext];

  const placeSides = () => {
    const r = img.getBoundingClientRect();
    const centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    [sidePrev, sideNext].forEach((el, k) => {
      el.src = images[wrap(current + (k === 0 ? -1 : 1))].src;
      el.style.left = `${centre.x}px`;
      el.style.top = `${centre.y}px`;
      el.style.visibility = 'visible';
    });
  };
  const hideSides = () => {
    sidePrev.style.visibility = sideNext.style.visibility = 'hidden';
  };
  const setX = (x: number, animate: boolean) => {
    const w = window.innerWidth;
    all.forEach((el) => (el.style.transition = animate ? glide() : ''));
    img.style.transform = `translateX(${x}px)`;
    sidePrev.style.transform = `translate(-50%, -50%) translateX(${x - w - GAP}px)`;
    sideNext.style.transform = `translate(-50%, -50%) translateX(${x + w + GAP}px)`;
  };
  const setDown = (y: number) => {
    img.style.transform = `translateY(${y}px) scale(${Math.max(0.85, 1 - y / 1200)})`;
    overlay.style.backgroundColor = `color-mix(in srgb, var(--bg) ${Math.round(75 * Math.max(0, 1 - y / 400))}%, transparent)`;
  };
  function resetDrag(animate: boolean) {
    img.style.transition = animate ? glide() : '';
    img.style.transform = '';
    img.style.opacity = '';
    overlay.style.backgroundColor = '';
    if (!animate) hideSides();
    else if (sidePrev.style.visibility === 'visible') {
      setX(0, true);
      setTimeout(hideSides, 300);
    }
  }

  overlay.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1 || (e.target as Element).closest('.lightbox-btn')) return;
      const t = e.touches[0];
      touch = { x: t.clientX, y: t.clientY, time: Date.now(), axis: null, dx: 0, dy: 0 };
      dragged = false;
      img.style.transition = '';
    },
    { passive: true },
  );
  overlay.addEventListener(
    'touchmove',
    (e) => {
      if (!touch) return;
      const t = e.touches[0];
      touch.dx = t.clientX - touch.x;
      touch.dy = t.clientY - touch.y;
      if (!touch.axis && Math.abs(touch.dx) + Math.abs(touch.dy) > 10) {
        touch.axis = Math.abs(touch.dx) > Math.abs(touch.dy) ? 'x' : 'y';
        if (touch.axis === 'x' && images.length > 1) placeSides();
      }
      if (!touch.axis) return;
      dragged = true;
      e.preventDefault();
      if (touch.axis === 'x' && images.length > 1) setX(touch.dx, false);
      else if (touch.axis === 'y' && touch.dy > 0) setDown(touch.dy);
    },
    { passive: false },
  );
  // iOS sometimes cancels a touch midway (it takes over the gesture): put everything back rather than leave it stuck
  overlay.addEventListener('touchcancel', () => {
    touch = null;
    resetDrag(true);
  });
  overlay.addEventListener('touchend', () => {
    if (!touch) return;
    const t = touch;
    touch = null;
    const fast = Date.now() - t.time < 250;
    if (t.axis === 'x' && images.length > 1 && (Math.abs(t.dx) > 60 || (fast && Math.abs(t.dx) > 25))) {
      // Carry on the slide: the current image goes off, the neighbour finishes sliding into the middle
      const dir = t.dx < 0 ? 1 : -1;
      setX(-dir * (window.innerWidth + GAP), true);
      setTimeout(() => {
        // Swap the real image to the one now in the middle, then put everything back without animating
        show(current + dir);
        all.forEach((el) => (el.style.transition = ''));
        img.style.transform = '';
        hideSides();
      }, 290);
    } else if (t.axis === 'y' && (t.dy > 110 || (fast && t.dy > 40))) {
      img.style.transition = glide();
      img.style.transform = `translateY(${window.innerHeight * 0.6}px) scale(0.85)`;
      img.style.opacity = '0';
      setTimeout(() => {
        close();
        resetDrag(false);
      }, 220);
    } else {
      resetDrag(true);
    }
  });

  overlay.addEventListener('click', (e) => {
    if (dragged) { dragged = false; return; } // a swipe isn't a tap
    if (e.target === overlay || e.target === img) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'Escape') close();
  });

  // Scroll wheel / trackpad: one image per gesture. A single trackpad swipe sends dozens of wheel events,
  // so step once, then ignore the rest until the gesture has stopped for a moment.
  let wheelQuietUntil = 0;
  overlay.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const now = Date.now();
      const quiet = now >= wheelQuietUntil;
      wheelQuietUntil = now + 250;
      if (!quiet || Math.max(Math.abs(e.deltaX), Math.abs(e.deltaY)) < 4) return;
      show(current + ((e.deltaY || e.deltaX) > 0 ? 1 : -1));
    },
    { passive: false },
  );
}
