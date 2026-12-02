// Shared helpers for the site's scripts: the phone breakpoint and motion settings,
// kept in step with the CSS (styles/tokens.css and the 767px breakpoint in styles/parts/).

export const phoneQuery = window.matchMedia('(max-width: 767px)');
const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Phone layout: the width where the CSS switches to the phone design. */
export const isPhone = () => phoneQuery.matches;

/** The visitor asked for less motion (Reduce Motion): change things in place, don't animate them. */
export const reducedMotion = () => reduceQuery.matches;

/** For scrollTo / scrollIntoView: smooth, unless the visitor asked for less motion. */
export const scrollBehavior = (): ScrollBehavior => (reduceQuery.matches ? 'auto' : 'smooth');

const fallback = {
  snappy: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  gentle: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  exit: 'cubic-bezier(0.4, 0, 0.6, 1)',
} as const;

/** The easing curves from tokens.css (--ease-snappy, --ease-gentle, --ease-exit), so scripted and CSS animations match.
 *  snappy: buttons and labels; gentle: things fading or unrolling in; exit: things leaving. */
export function ease(name: keyof typeof fallback): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--ease-${name}`).trim() || fallback[name];
}

/** Calls fn when the media query starts or stops matching (older Safari only has addListener). */
export function onChange(query: MediaQueryList, fn: () => void) {
  if (query.addEventListener) query.addEventListener('change', fn);
  else query.addListener(fn);
}

/** Dropdown menus (Links, chapters, side projects filter, Ask): grow and fade in from the corner they hang
 *  from (set with transform-origin in the CSS), and shrink slightly as they fade out. */
export function menuIn(el: HTMLElement): Animation {
  return el.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: ease('snappy') });
}
export function menuOut(el: HTMLElement, done: () => void): Animation {
  const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.97)' }], { duration: 140, easing: ease('exit'), fill: 'forwards' });
  a.onfinish = () => { done(); a.cancel(); };
  return a;
}
