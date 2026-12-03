import type { Row, TableConfig } from '../table-demo';
import { day, random, today } from './shared';

// A game library, like a Steam wishlist and played list
export default function games(): TableConfig {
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
