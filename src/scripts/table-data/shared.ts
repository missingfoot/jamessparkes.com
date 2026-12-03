// Shared by the tables' datasets: the demo's "today", a seeded random number generator for made-up data,
// and formatters (made once and reused: building one per cell is slow)

export const day = 86400000;
export const today = Date.UTC(2026, 11, 2);
export const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
export const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

// A small seeded random number generator, so the made-up data is the same on every load
export function random(seed: number) {
  return {
    next: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    pick<T>(a: T[]): T { return a[Math.floor(this.next() * a.length)]; },
  };
}
