// The data for the tables in the "Tables, perfected" post, all made up. Each is a TableConfig for table-demo.ts:
// the same table engine, given different rows, columns, filters and actions. Add another by adding one here.

import type { Row, TableConfig } from './table-demo';
import { lots } from './table-demo-cars';

const day = 86400000;
// Formatters made once and reused: building one per cell is slow
const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const today = Date.UTC(2026, 11, 2);

// A small seeded random number generator, so the made-up data is the same on every load
function random(seed: number) {
  return {
    next: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    pick<T>(a: T[]): T { return a[Math.floor(this.next() * a.length)]; },
  };
}

// Clinic referrals, like the queue at wawa
function referrals(): TableConfig {
  const r = random(7);
  const first = ['Lauren', 'Carolyn', 'Audrey', 'Janet', 'Amber', 'Victoria', 'Karen', 'Betty', 'Erin', 'Grace', 'Zoe', 'Paisley', 'Brittany', 'Bella', 'Frances', 'Monica', 'Mia', 'Diana', 'Riley', 'Hannah', 'Layla', 'Sarah', 'Ella', 'Maya'];
  const last = ['King', 'Tanaka', 'Davis', 'Patel', 'Lopez', 'Brown', 'Henderson', 'Evans', 'Ross', 'Parker', 'Campbell', 'Thomas', 'Jones', 'Powell', 'Reed', 'Gonzalez', 'Mitchell', 'Rogers', 'Cox', 'Perez'];
  const doctors = ['Dr Kim', 'Dr Morrison', 'Dr Patel', 'Dr Thompson', 'Dr Rodriguez', 'Dr Chen'];
  const practices = ['Oak Street Medical', 'Suburban Family Practice', 'Midtown Family Medicine', 'Beaches Health Team', 'Riverside Clinic'];
  const assignees = ['Unassigned', 'Team Alpha', 'Team Beta', 'Sam Jordan', 'Alex Morgan'];
  const rows: Row[] = Array.from({ length: 64 }, (_, i) => {
    const assigned = r.next() < 0.55 ? 'Unassigned' : r.pick(assignees.slice(1));
    const status = assigned === 'Unassigned' ? (r.next() < 0.6 ? 'Unassigned' : 'Unprocessed') : r.pick(['In progress', 'Awaiting reply', 'Booked']);
    const u = r.next();
    return {
      id: i + 1,
      name: `${r.pick(first)} ${r.pick(last)}`,
      urgency: u < 0.12 ? 'Critical' : u < 0.32 ? 'High' : 'Standard',
      received: today - Math.floor(i / 2.2) * day,
      doctor: r.pick(doctors),
      practice: r.pick(practices),
      assigned,
      status,
    };
  });

  return {
    noun: ['referral', 'referrals'],
    title: 'name',
    avatar: 'circle',
    layout: 'rows',
    rows,
    columns: [
      { key: 'name', label: 'Patient' },
      { key: 'urgency', label: 'Urgency', type: 'badge' },
      { key: 'received', label: 'Received', type: 'date' },
      { key: 'status', label: 'Status', type: 'badge' },
      { key: 'practice', label: 'Referring practice' },
      { key: 'doctor', label: 'Doctor' },
      { key: 'assigned', label: 'Assigned to', empty: 'Unassigned' },
    ],
    filters: [
      { key: 'status', label: 'Status', options: ['Unassigned', 'Unprocessed', 'In progress', 'Awaiting reply', 'Booked'], dots: true },
      { key: 'urgency', label: 'Urgency', options: ['Critical', 'High', 'Standard'], dots: true },
      { key: 'practice', label: 'Referring practice', options: practices },
      { key: 'assigned', label: 'Assigned to', options: assignees },
    ],
    date: { key: 'received', label: 'Received', today, earliest: today - 40 * day },
    tone: {
      Unassigned: 'blue', Unprocessed: 'grey', 'In progress': 'yellow', 'Awaiting reply': 'orange', Booked: 'green',
      Critical: 'red', High: 'orange', Standard: 'grey',
    },
    rank: { urgency: { Critical: 0, High: 1, Standard: 2 } },
    search: ['name', 'practice', 'doctor', 'assigned'],
    sort: { key: 'received', dir: -1 },
    views: [{ name: 'Urgent', filters: { urgency: ['Critical', 'High'] } }],
    card: {
      sub: (x) => `${x.practice} · ${x.doctor}`,
      badges: (x) => [String(x.status), ...(x.urgency !== 'Standard' ? [String(x.urgency)] : [])],
    },
    actions: [
      {
        id: 'assign', label: 'Assign', icon: 'person', options: assignees,
        apply: (picked, who) => picked.forEach((x) => {
          x.assigned = who!;
          if (who === 'Unassigned') x.status = 'Unassigned';
          else if (x.status === 'Unassigned' || x.status === 'Unprocessed') x.status = 'In progress';
        }),
        done: (who) => (who === 'Unassigned' ? 'unassigned' : `assigned to ${who}`),
      },
      {
        id: 'booked', label: 'Mark booked', icon: 'done',
        apply: (picked) => picked.forEach((x) => (x.status = 'Booked')),
        done: () => 'marked as booked',
        disabled: (x) => x.status === 'Booked',
      },
      { id: 'archive', label: 'Archive', icon: 'archive', removes: true, done: () => 'archived' },
    ],
  };
}

// A game library, like a Steam wishlist and played list
function games(): TableConfig {
  const r = random(11);
  const titles: [string, string][] = [
    ['BeamNG.drive', 'Driving'], ['Portal 2', 'Puzzle'], ['Half-Life 2', 'Shooter'], ['Kerbal Space Program', 'Simulation'],
    ['Outer Wilds', 'Adventure'], ['Factorio', 'Strategy'], ['Satisfactory', 'Simulation'], ['Teardown', 'Sandbox'],
    ['Hades', 'Action'], ['Celeste', 'Platformer'], ['Hollow Knight', 'Platformer'], ['Stardew Valley', 'Simulation'],
    ['Disco Elysium', 'RPG'], ['Elden Ring', 'RPG'], ["Baldur's Gate 3", 'RPG'], ['Cyberpunk 2077', 'RPG'],
    ['Return of the Obra Dinn', 'Puzzle'], ['Inscryption', 'Puzzle'], ['Subnautica', 'Adventure'], ['Euro Truck Simulator 2', 'Driving'],
    ['Forza Horizon 5', 'Driving'], ['Mini Motorways', 'Strategy'], ['Cities: Skylines', 'Strategy'], ['Frostpunk', 'Strategy'],
    ['Into the Breach', 'Strategy'], ['Slay the Spire', 'Strategy'], ['Dead Cells', 'Action'], ['Rocket League', 'Driving'],
    ['It Takes Two', 'Adventure'], ['Untitled Goose Game', 'Puzzle'], ['Death Stranding', 'Adventure'], ['Red Dead Redemption 2', 'Adventure'],
    ['Half-Life: Alyx', 'Shooter'], ['Titanfall 2', 'Shooter'], ['DOOM Eternal', 'Shooter'], ['Tunic', 'Adventure'],
    ['The Witness', 'Puzzle'], ['Firewatch', 'Adventure'], ['Snowrunner', 'Driving'], ['Trackmania', 'Driving'],
    ['Poly Bridge 2', 'Puzzle'], ['Townscaper', 'Sandbox'], ['Planet Coaster', 'Simulation'], ['Microsoft Flight Simulator', 'Simulation'],
    ['RV There Yet?', 'Driving'], ['Lethal Company', 'Action'], ['Valheim', 'Sandbox'], ['Deep Rock Galactic', 'Shooter'],
  ];
  const rows: Row[] = titles.map(([title, genre], i) => {
    // BeamNG.drive comes first: the one I'm playing, added most recently and played the most
    if (i === 0) return { id: 1, title, status: 'Playing', genre, platform: 'PC', installed: 'Installed', rating: 5, hours: 640, added: today };
    const n = r.next();
    const status = n < 0.3 ? 'Wishlist' : n < 0.42 ? 'Playing' : 'Played';
    const owned = status !== 'Wishlist';
    return {
      id: i + 1,
      title,
      status,
      genre,
      platform: owned ? r.pick(['PC', 'PC', 'Steam Deck']) : 'Not owned',
      installed: !owned ? 'Not owned' : status === 'Playing' || r.next() < 0.35 ? 'Installed' : 'Not installed',
      rating: status === 'Played' ? Math.max(2, Math.min(5, Math.round(2.6 + r.next() * 2.6))) : 0,
      hours: owned ? Math.round(status === 'Playing' ? 2 + r.next() * 30 : 6 + r.next() * 120) : 0,
      added: today - (1 + Math.floor(r.next() * 300)) * day,
    };
  });

  return {
    noun: ['game', 'games'],
    title: 'title',
    // Each game's vertical cover art from Steam, shrunk and kept on this site (public/images/games)
    avatar: 'cover',
    image: (x) => `/images/games/${String(x.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`,
    rows,
    columns: [
      { key: 'title', label: 'Game' },
      { key: 'status', label: 'List', type: 'badge' },
      { key: 'rating', label: 'Rating', empty: 0, format: (v) => '★'.repeat(Number(v)) },
      { key: 'genre', label: 'Genre' },
      { key: 'hours', label: 'Hours', empty: 0, format: (v) => `${v} h` },
      { key: 'added', label: 'Added', type: 'date' },
      { key: 'installed', label: 'Installed', empty: 'Not owned', format: (v) => (v === 'Installed' ? 'Yes' : 'No') },
      { key: 'platform', label: 'Platform', empty: 'Not owned' },
    ],
    filters: [
      { key: 'status', label: 'List', options: ['Wishlist', 'Playing', 'Played'], dots: true },
      { key: 'genre', label: 'Genre', options: [...new Set(titles.map(([, g]) => g))].sort() },
      { key: 'installed', label: 'Installed', options: ['Installed', 'Not installed'] },
      { key: 'platform', label: 'Platform', options: ['PC', 'Steam Deck'] },
    ],
    date: { key: 'added', label: 'Added', today, earliest: today - 365 * day },
    tone: { Wishlist: 'blue', Playing: 'yellow', Played: 'green' },
    rank: { status: { Playing: 0, Wishlist: 1, Played: 2 } },
    search: ['title', 'genre'],
    sort: { key: 'added', dir: -1 },
    views: [
      { name: 'Wishlist', filters: { status: ['Wishlist'] } },
      { name: 'Favourites', filters: { status: ['Played'] }, sort: { key: 'rating', dir: -1 } },
    ],
    card: {
      sub: (x) => [x.genre, x.hours ? `${x.hours} h played` : '', x.installed === 'Installed' ? 'Installed' : '', x.rating ? '★'.repeat(Number(x.rating)) : ''].filter(Boolean).join(' · '),
      badges: (x) => [String(x.status)],
    },
    actions: [
      {
        id: 'move', label: 'Move to', icon: 'move', options: ['Wishlist', 'Playing', 'Played'],
        apply: (picked, list) => picked.forEach((x) => {
          // Buying a wishlist game puts it in the library, on PC and not installed yet
          if (x.status === 'Wishlist' && list !== 'Wishlist') Object.assign(x, { platform: 'PC', installed: 'Not installed' });
          x.status = list!;
        }),
        done: (list) => `moved to ${list}`,
      },
      {
        id: 'rate', label: 'Rate', icon: 'star', options: ['★★★★★', '★★★★', '★★★', '★★', '★'],
        apply: (picked, stars) => picked.forEach((x) => (x.rating = stars!.length)),
        done: (stars) => `rated ${stars}`,
        disabled: (x) => x.status === 'Wishlist',
      },
      { id: 'remove', label: 'Remove', icon: 'trash', removes: true, done: () => 'removed' },
    ],
  };
}

// A real car auction: the lots in Anglia Car Auctions' sale on 2 December 2026 (table-demo-cars.ts)
function cars(): TableConfig {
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

export const tables: Record<string, () => TableConfig> = { referrals, games, cars };
