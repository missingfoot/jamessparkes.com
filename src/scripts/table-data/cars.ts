import type { Row, TableConfig } from '../table-demo';
import { lots } from './cars-lots';
import { monthYear, pounds } from './shared';

// A real car auction: the lots in Anglia Car Auctions' sale on 2 December 2026 (cars-lots.ts)
export default function cars(): TableConfig {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const lotOrder: Record<string, number> = {};
  const unknown = Number.MAX_SAFE_INTEGER;
  const rows: Row[] = lots.map(([lot, title, make, year, fuel, miles, gearbox, body, colour, mot, price], i) => {
    lotOrder[lot] = i;
    // Lots already sold before the sale are marked "**SOLD" in their listing title
    const sold = /\*\*sold/i.test(title);
    const car = title.replace(/\s*\*\*sold/i, '');
    const [m, y] = mot.split(' ');
    return {
      id: i + 1, lot, car, make, year, fuel, gearbox, body, colour,
      // A few lots list no mileage: shown as a dash, and sorted last rather than as the lowest
      miles: miles || unknown,
      // MOT as the month it runs out (0 if it already has), so it sorts by date
      mot: m === 'Expired' ? 0 : Date.UTC(2000 + Number(y), months.indexOf(m), 1),
      motStatus: m === 'Expired' ? 'Expired' : 'Valid',
      sale: sold ? 'Sold' : price ? 'Buy now' : 'Auction',
      price,
      watch: '',
    };
  });
  const sorted = (key: number) => [...new Set(lots.map((l) => String(l[key])))].sort();

  return {
    noun: ['car', 'cars'],
    title: 'car',
    // Each lot's first photo from the auction listing, shrunk to a thumbnail (too small to read a number plate)
    avatar: 'photo',
    image: (x) => `/images/cars/lot-${String(x.lot).toLowerCase()}.webp`,
    // The make: BMW, MG and SEAT as they are, two-word makes as initials (LR, MB), others as their first two letters
    initials: (x) => {
      const make = String(x.make);
      if (/^[A-Z]{2,4}$/.test(make)) return make;
      const words = make.split(/[\s-]/);
      return words.length > 1 ? words.map((w) => w[0]).join('') : make.slice(0, 2);
    },
    rows,
    columns: [
      { key: 'car', label: 'Car' },
      { key: 'lot', label: 'Lot' },
      { key: 'year', label: 'Year' },
      { key: 'miles', label: 'Mileage', empty: unknown, format: (v) => `${Math.round(Number(v) / 1000)}k` },
      { key: 'fuel', label: 'Fuel', type: 'badge' },
      { key: 'sale', label: 'Sale', type: 'badge' },
      { key: 'price', label: 'Buy now', empty: 0, format: (v) => pounds.format(Number(v)) },
      { key: 'gearbox', label: 'Gearbox' },
      { key: 'body', label: 'Body' },
      { key: 'colour', label: 'Colour' },
      { key: 'mot', label: 'MOT until', format: (v) => (v ? monthYear.format(Number(v)) : 'Expired') },
      { key: 'watch', label: 'Watching', type: 'badge', empty: '' },
    ],
    filters: [
      { key: 'make', label: 'Make', options: sorted(2) },
      { key: 'year', label: 'Year', options: sorted(3).reverse() },
      { key: 'fuel', label: 'Fuel', options: ['Petrol', 'Diesel', 'Hybrid', 'Electric'], dots: true },
      { key: 'gearbox', label: 'Gearbox', options: ['Manual', 'Auto'] },
      { key: 'body', label: 'Body', options: sorted(7) },
      { key: 'sale', label: 'Sale', options: ['Auction', 'Buy now', 'Sold'], dots: true },
      { key: 'motStatus', label: 'MOT', options: ['Valid', 'Expired'] },
      { key: 'watch', label: 'Watching', options: ['Watching'] },
    ],
    tone: { Petrol: 'orange', Diesel: 'grey', Hybrid: 'green', Electric: 'blue', 'Buy now': 'green', Auction: 'grey', Sold: 'red', Watching: 'purple' },
    rank: { lot: lotOrder },
    search: ['car', 'make', 'colour', 'lot'],
    sort: { key: 'lot', dir: 1 },
    views: [
      { name: 'Buy now', filters: { sale: ['Buy now'] }, sort: { key: 'price', dir: 1 } },
      { name: 'Lowest miles', sort: { key: 'miles', dir: 1 } },
    ],
    card: {
      sub: (x) => [x.year, x.miles !== unknown ? `${Math.round(Number(x.miles) / 1000)}k miles` : '', x.gearbox, x.price ? `Buy now ${pounds.format(Number(x.price))}` : ''].filter(Boolean).join(' · '),
      badges: (x) => [String(x.fuel), String(x.sale), ...(x.watch ? ['Watching'] : [])],
      corner: (x) => `Lot ${x.lot}`,
    },
    actions: [
      {
        id: 'watch', label: 'Watch', icon: 'star',
        apply: (picked) => picked.forEach((x) => (x.watch = 'Watching')),
        done: () => 'added to your watchlist',
        disabled: (x) => x.watch === 'Watching' || x.sale === 'Sold',
      },
      {
        id: 'unwatch', label: 'Stop watching', icon: 'x',
        apply: (picked) => picked.forEach((x) => (x.watch = '')),
        done: () => 'removed from your watchlist',
        disabled: (x) => x.watch !== 'Watching',
      },
      { id: 'hide', label: 'Hide', icon: 'trash', removes: true, done: () => 'hidden' },
    ],
  };
}
