// The tables in the "Tables, perfected" post. Each dataset is a TableConfig for table-demo.ts, in its own file in
// table-data/, loaded only when its tab is first shown. Add another by adding a file there and a line here.

import type { TableConfig } from './table-demo';

export const tables: Record<string, () => Promise<TableConfig>> = {
  referrals: async () => (await import('./table-data/referrals')).default(),
  games: async () => (await import('./table-data/games')).default(),
  cars: async () => (await import('./table-data/cars')).default(),
};
