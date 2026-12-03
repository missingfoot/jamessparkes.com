// The working table in the "Tables, perfected" post: one engine, any data. A TableConfig (table-demo-data.ts) says
// what the rows are, which columns and filters they have, how a card shows them and what you can do to them;
// mountTable() does the rest: search, nested filters with chips, dates, the View menu (layout, frozen columns,
// columns, density), sorting, selection with bulk actions, row menus, saved views, export and paging.
// The markup it fills in is TableDemo.astro; the styles are styles/parts/table-demo.css.

import { isPhone, menuIn, menuOut, reducedMotion } from './ui';

export type Value = string | number;
export type Row = { id: number } & Record<string, Value>;

export type Column = {
  key: string;
  label: string;
  type?: 'text' | 'badge' | 'date';
  /** A value shown as a dash, like "Unassigned" or an unrated 0 */
  empty?: Value;
  /** How to show the value, like "12 h" or stars */
  format?: (v: Value) => string;
};

export type Filter = { key: string; label: string; options: string[]; dots?: boolean };

export type Action = {
  id: string;
  label: string;
  icon: keyof typeof icon;
  /** Choices that open in a submenu, like who to assign to */
  options?: string[];
  /** Takes the rows away, like Archive (shown last, under a line) */
  removes?: boolean;
  /** Changes the rows (not needed for removes) */
  apply?: (rows: Row[], option?: string) => void;
  /** The past tense for the confirmation, like "assigned to Team Beta" */
  done: (option?: string) => string;
  /** Greyed out in a row's menu when it would do nothing */
  disabled?: (r: Row) => boolean;
};

export type Sort = { key: string; dir: 1 | -1 };
export type ViewPreset = { name: string; filters?: Record<string, string[]>; sort?: Sort | Sort[] };

export type TableConfig = {
  /** One and many, like ["referral", "referrals"] */
  noun: [string, string];
  /** The main column: it holds the checkbox and avatar, is always shown, and names the row */
  title: string;
  /** Initials on a circle (people) or a rounded square (things), or a picture: portrait cover art or a landscape photo */
  avatar: 'circle' | 'square' | 'cover' | 'photo';
  /** The letters on an avatar, if not the title's initials */
  initials?: (r: Row) => string;
  /** The picture for each row, when avatar is 'cover' or 'photo' */
  image?: (r: Row) => string;
  /** How the table starts: rows, cards, or rows when wide and cards when narrow (the default) */
  layout?: 'auto' | 'rows' | 'cards';
  rows: Row[];
  columns: Column[];
  filters: Filter[];
  /** The date column, if there is one, filtered with presets or a custom range up to `today` */
  date?: { key: string; label: string; today: number; earliest: number };
  /** Badge and dot colours by value: blue, green, yellow, orange, red, purple or grey */
  tone: Record<string, string>;
  /** Sort orders for columns that aren't alphabetical, like urgency */
  rank?: Record<string, Record<string, number>>;
  /** Which columns the search box looks in */
  search: string[];
  sort: Sort;
  views: ViewPreset[];
  /** A card's second line and badges, and what goes top right (the date, unless this says otherwise) */
  card: { sub: (r: Row) => string; badges: (r: Row) => string[]; corner?: (r: Row) => string };
  actions: Action[];
};

type Dates = { preset: string; from: string; to: string };
/** A filter on one column: is or is not any of some values, or contains or doesn't contain some text */
type Op = 'is' | 'not' | 'has' | 'lacks';
type Cond = { op: Op; values: string[]; text: string };
type State = {
  q: string;
  filters: Record<string, Cond>;
  dates: Dates;
  sort: Sort[];   // sorted by the first, then the next for ties, and so on
  hidden: string[];
  density: 'comfortable' | 'compact';
  frozen: string[];   // frozen columns move to the front, in the order they were frozen, and stay put when scrolling sideways
  layout: 'auto' | 'rows' | 'cards';
  order: string[];   // the columns' order, changed with Move left and Move right
  widths: Record<string, number>;   // columns dragged to a width
};

const day = 86400000;
const pageSize = 25;
const esc = (s: Value) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
// One formatter, made once: building a new one for every cell is slow
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fmt = (t: number) => dayMonth.format(t);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const parse = (s: string) => (s ? Date.parse(`${s}T00:00:00Z`) : NaN);
const copy = <T,>(s: T): T => JSON.parse(JSON.stringify(s));

const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const icon = {
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  x: svg('<path d="M7 7l10 10M17 7 7 17"/>'),
  right: svg('<path d="m10 6 6 6-6 6"/>'),
  left: svg('<path d="m14 6-6 6 6 6"/>'),
  up: svg('<path d="M12 19V5m-5 5 5-5 5 5"/>'),
  down: svg('<path d="M12 5v14m-5-5 5 5 5-5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  more: svg('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'),
  person: svg('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/>'),
  done: svg('<circle cx="12" cy="12" r="8"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
  archive: svg('<rect x="4" y="5" width="16" height="4" rx="1"/><path d="M6 9v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9M10 13h4"/>'),
  export: svg('<path d="M12 4v11m-4-4 4 4 4-4M5 19h14"/>'),
  undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  pencil: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/>'),
  move: svg('<path d="M4 12h14m-5-5 5 5-5 5"/>'),
  star: svg('<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6Z"/>'),
  chevron: svg('<path d="m7 10 5 5 5-5"/>'),
  filter: svg('<path d="M4 7h16M7 12h10M10 17h4"/>'),
  pin: svg('<path d="M9 4h6l-1 6 3 3H7l3-3-1-6ZM12 13v7"/>'),
  hide: svg('<path d="M3 3l18 18M10.6 6.1A9.9 9.9 0 0 1 12 6c5 0 8.5 4.5 9.5 6a17 17 0 0 1-3.2 3.6M6.4 7.6A16.6 16.6 0 0 0 2.5 12c1 1.5 4.5 6 9.5 6a9.5 9.5 0 0 0 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  width: svg('<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>'),
};
const clearX = `<button type="button" class="dt-search-x" data-dt-search-x aria-label="Clear search">${icon.x}</button>`;

/** Fills in a table and wires it up. Returns a function that stops it listening to the page, for when it's replaced */
export function mountTable(root: HTMLElement, config: TableConfig): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  const { noun, title, columns, filters: filterDefs, tone, actions: actionDefs } = config;
  const dateKey = config.date?.key ?? '';
  const today = config.date?.today ?? 0;
  let rows = config.rows;

  // Date presets, as [start, end] days, both included
  const startOfMonth = (t: number, back = 0) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1); };
  const presets: { id: string; label: string; range: () => [number, number] }[] = [
    { id: 'today', label: 'Today', range: () => [today, today] },
    { id: '7d', label: 'Last 7 days', range: () => [today - 6 * day, today] },
    { id: '30d', label: 'Last 30 days', range: () => [today - 29 * day, today] },
    { id: 'month', label: 'This month', range: () => [startOfMonth(today), today] },
    { id: 'lastmonth', label: 'Last month', range: () => [startOfMonth(today, 1), startOfMonth(today) - day] },
  ];

  const fresh = (): State => ({
    q: '',
    filters: {},
    dates: { preset: '', from: '', to: '' },
    sort: [{ ...config.sort }],
    hidden: [],
    density: 'comfortable',
    frozen: [title],
    layout: config.layout ?? 'auto',
    order: columns.map((c) => c.key),
    widths: {},
  });
  const preset = (v: ViewPreset): State => {
    const s = fresh();
    Object.entries(v.filters ?? {}).forEach(([k, values]) => (s.filters[k] = { op: 'is', values: [...values], text: '' }));
    if (v.sort) s.sort = copy(Array.isArray(v.sort) ? v.sort : [v.sort]);
    return s;
  };

  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const search = $<HTMLInputElement>('[data-dt-search]');
  const head = $('[data-dt-head]');
  const body = $('[data-dt-body]');
  const list = $('[data-dt-list]');
  const chips = $('[data-dt-chips]');
  const bulk = $('[data-dt-bulk]');
  const empty = $('[data-dt-empty]');
  const range = $('[data-dt-range]');
  const pageLabel = $('[data-dt-page-label]');
  const viewsEl = $('[data-dt-views]');
  const toast = $('[data-dt-toast]');
  const menu = $('[data-dt-menu]');
  const scroll = $('[data-dt-scroll]');
  $('[data-dt-empty-text]').textContent = `No ${noun[1]} match.`;
  $('[data-dt-search-label]').textContent = `Search ${noun[1]}`;
  root.dataset.avatar = config.avatar;

  let state = fresh();
  let page = 0;
  let pageCount = 1;
  let shownIds: number[] = [];
  const selected = new Set<number>();
  const views = [{ name: 'All', state: fresh() }, ...config.views.map((v) => ({ name: v.name, state: preset(v) }))];
  let activeView = 0;
  let naming: false | 'new' | number = false;   // naming a new view, or renaming the view at this index

  const many = (n: number) => `${n} ${n === 1 ? noun[0] : noun[1]}`;
  const byId = (id: number) => rows.find((r) => r.id === id)!;
  const nameOf = (r: Row) => String(r[title]);

  // Shown columns, frozen ones first
  const colOf = (key: string) => columns.find((c) => c.key === key)!;
  const visible = () => {
    const shown = state.order.map(colOf).filter((c) => !state.hidden.includes(c.key));
    const frozen = state.frozen.map((k) => shown.find((c) => c.key === k)).filter((c): c is Column => !!c);
    return [...frozen, ...shown.filter((c) => !state.frozen.includes(c.key))];
  };

  const badge = (v: string) => `<span class="dt-badge" data-tone="${tone[v] ?? 'grey'}">${esc(v)}</span>`;
  // Avatars: initials on a soft colour picked from the name, so the same row always gets the same colour
  const avatarTones = ['blue', 'green', 'yellow', 'orange', 'purple'];
  const avatar = (r: Row) => {
    if (config.image) return `<img class="dt-avatar" src="${esc(config.image(r))}" alt="" loading="lazy" decoding="async" width="${config.avatar === 'photo' ? 64 : 48}" height="${config.avatar === 'photo' ? 48 : 72}" />`;
    const name = nameOf(r);
    const initials = config.initials ? config.initials(r) : name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    // Coloured by the letters when they're given (so every car of one make matches), else by the name
    const key = config.initials ? initials : name;
    const t = avatarTones[[...key].reduce((n, ch) => n + ch.charCodeAt(0), 0) % avatarTones.length];
    return `<span class="dt-avatar" data-tone="${t}"${initials.length > 2 ? ' data-long' : ''} aria-hidden="true">${esc(initials)}</span>`;
  };
  const box = (r: Row) => `<input type="checkbox" class="dt-check" data-dt-select="${r.id}" aria-label="Select ${esc(nameOf(r))}"${selected.has(r.id) ? ' checked' : ''} />`;
  const rowButton = (r: Row) => `<button type="button" class="dt-more" data-dt-row="${r.id}" aria-haspopup="true" aria-expanded="false" aria-label="Actions for ${esc(nameOf(r))}">${icon.more}</button>`;
  const show = (c: Column, v: Value) => {
    if (c.empty !== undefined && v === c.empty) return '<span class="dt-dim">–</span>';
    if (c.type === 'date') return fmt(v as number);
    if (c.type === 'badge') return badge(String(v));
    return esc(c.format ? c.format(v) : v);
  };
  const cell = (r: Row, c: Column) =>
    c.key === title ? `<span class="dt-name">${box(r)}${avatar(r)}<span>${esc(nameOf(r))}</span></span>` : show(c, r[c.key]);

  function dateRange(d: Dates): [number, number] | null {
    if (d.preset === 'custom') {
      const a = parse(d.from), b = parse(d.to);
      if (isNaN(a) && isNaN(b)) return null;
      return [isNaN(a) ? -Infinity : a, isNaN(b) ? Infinity : b];
    }
    return presets.find((p) => p.id === d.preset)?.range() ?? null;
  }
  function dateLabel(d: Dates) {
    if (d.preset !== 'custom') return presets.find((p) => p.id === d.preset)?.label ?? '';
    const a = parse(d.from), b = parse(d.to);
    if (!isNaN(a) && !isNaN(b)) return `${fmt(a)} – ${fmt(b)}`;
    return !isNaN(a) ? `From ${fmt(a)}` : `Until ${fmt(b)}`;
  }
  // Filters, by column. Columns with a list of values (Filter) can be "is" or "is not" any of them; any column can be
  // "contains" or "doesn't contain" some text
  const defOf = (key: string) => filterDefs.find((f) => f.key === key);
  const labelOf = (key: string) => defOf(key)?.label ?? colOf(key)?.label ?? key;
  const condOf = (key: string): Cond => state.filters[key] ?? { op: defOf(key) ? 'is' : 'has', values: [], text: '' };
  const isOn = (c?: Cond) => !!c && (c.op === 'is' || c.op === 'not' ? c.values.length > 0 : c.text.trim() !== '');
  const activeKeys = () => {
    const keys = Object.keys(state.filters).filter((k) => isOn(state.filters[k]));
    const at = (k: string) => { const i = filterDefs.findIndex((f) => f.key === k); return i < 0 ? 100 + columns.findIndex((c) => c.key === k) : i; };
    return keys.sort((a, b) => at(a) - at(b));
  };
  const condText = (c: Cond) =>
    c.op === 'is' ? c.values.join(', ') : c.op === 'not' ? `not ${c.values.join(', ')}` : `${c.op === 'has' ? 'contains' : "doesn't contain"} “${c.text.trim()}”`;
  const opNames: Record<Op, string> = { is: 'is', not: 'is not', has: 'contains', lacks: "doesn't contain" };
  const anyFilter = () => !!dateRange(state.dates) || activeKeys().length > 0;
  // What "contains" looks in: the value as stored and as shown, like 800 and £800
  const textOf = (r: Row, key: string) => { const c = colOf(key); const v = r[key]; return `${v} ${c?.format ? c.format(v) : ''}`.toLowerCase(); };
  const matches = (r: Row, key: string, c: Cond) =>
    c.op === 'is' ? c.values.includes(String(r[key]))
    : c.op === 'not' ? !c.values.includes(String(r[key]))
    : textOf(r, key).includes(c.text.trim().toLowerCase()) === (c.op === 'has');

  function results() {
    const q = state.q.trim().toLowerCase();
    const dr = dateRange(state.dates);
    const conds = activeKeys().map((k) => [k, state.filters[k]] as const);
    const out = rows.filter((r) => {
      if (q && !config.search.map((k) => r[k]).join(' ').toLowerCase().includes(q)) return false;
      if (dr && dateKey && ((r[dateKey] as number) < dr[0] || (r[dateKey] as number) > dr[1])) return false;
      return conds.every(([k, c]) => matches(r, k, c));
    });
    // Each sort level breaks the ties of the one before
    const levels = state.sort.map(({ key, dir }) => {
      const rank = config.rank?.[key];
      return { dir, val: (r: Row) => (rank ? rank[String(r[key])] ?? 99 : r[key]) };
    });
    return out.sort((a, b) => {
      for (const { dir, val } of levels) {
        const x = val(a), y = val(b);
        if (x !== y) return (x < y ? -1 : 1) * dir;
      }
      return dateKey ? (b[dateKey] as number) - (a[dateKey] as number) : a.id - b.id;
    });
  }

  // Cards on a narrow table, rows on a wide one, unless the visitor picks
  const layoutNow = () => (state.layout !== 'auto' ? state.layout : root.clientWidth < 560 ? 'cards' : 'rows');

  // Frozen columns: each one sticks at the combined width of the frozen columns before it
  function freezeColumns(cols: Column[]) {
    const last = cols.filter((c) => state.frozen.includes(c.key)).length - 1;
    const ths = [...head.querySelectorAll<HTMLElement>('th')];
    let left = 0;
    const offsets = cols.map((_, i) => { const o = left; left += ths[i]?.offsetWidth ?? 0; return o; });
    // The rows are freshly drawn each time, so only the frozen cells need touching
    root.querySelectorAll<HTMLTableRowElement>('.dt-table tr').forEach((tr) => {
      for (let i = 0; i <= last; i++) {
        const td = tr.children[i] as HTMLElement | undefined;
        if (!td) continue;
        td.classList.add('is-frozen');
        if (i === last) td.classList.add('is-frozen-last');
        td.style.left = `${offsets[i]}px`;
      }
    });
  }

  let shownLayout = '';
  let lastHead = '';
  // What's been changed about the columns and sort since the view was opened, for the reset button in the header's corner
  const parts = [
    { id: 'sort', label: 'Reset sort' },
    { id: 'order', label: 'Reset column order' },
    { id: 'widths', label: 'Reset column widths' },
    { id: 'hidden', label: 'Show hidden columns' },
    { id: 'frozen', label: 'Reset frozen columns' },
  ] as const;
  const changedParts = () => parts.filter((p) => JSON.stringify(state[p.id]) !== JSON.stringify(views[activeView].state[p.id]));
  // A column dragged to a width keeps it, and long values in it end in "…"
  const widthAttr = (key: string) => {
    const w = state.widths[key];
    return w ? ` class="dt-sized" style="width:${w}px;min-width:${w}px;max-width:${w}px"` : '';
  };

  function render() {
    const all = results();
    const pages = Math.max(1, Math.ceil(all.length / pageSize));
    page = Math.min(page, pages - 1);
    const shown = all.slice(page * pageSize, page * pageSize + pageSize);
    shownIds = shown.map((r) => r.id);
    const cols = visible();

    root.dataset.density = state.density;
    root.dataset.layout = state.layout;

    // Header: a select-all box with the title column, then sortable labels, then the actions column
    const onPage = shown.filter((r) => selected.has(r.id)).length;
    // Each label sorts (shift-click adds it as another sort level), ▾ opens the column's menu, and the right edge drags to resize
    const headHtml = `<tr>${cols.map((c) => {
      const at = state.sort.findIndex((x) => x.key === c.key);
      const lvl = state.sort[at];
      const all = c.key === title ? `<input type="checkbox" class="dt-check" data-dt-select-all aria-label="Select all on this page"${onPage && onPage === shown.length ? ' checked' : ''} />` : '';
      const arrow = lvl ? `${lvl.dir === 1 ? icon.up : icon.down}${state.sort.length > 1 ? `<span class="dt-sort-n">${at + 1}</span>` : ''}` : '';
      return `<th scope="col"${widthAttr(c.key)} aria-sort="${lvl ? (lvl.dir === 1 ? 'ascending' : 'descending') : 'none'}"><span class="dt-name">${all}<button type="button" data-dt-sort="${c.key}">${c.label}${arrow}</button><button type="button" class="dt-col-menu" data-dt-col-menu="${c.key}" aria-haspopup="true" aria-expanded="false" aria-label="${c.label} column options">${icon.chevron}</button></span><span class="dt-resize" data-dt-resize="${c.key}" aria-hidden="true"></span></th>`;
    }).join('')}<th class="dt-actions">${changedParts().length ? `<button type="button" class="dt-more dt-reset" data-dt-reset-menu aria-haspopup="true" aria-expanded="false" aria-label="Reset sort and columns">${icon.undo}</button>` : '<span class="visually-hidden">Actions</span>'}</th></tr>`;
    // The header only changes with sorting, columns or selection, not as you type: leave it alone when it's the same
    if (headHtml !== lastHead) { head.innerHTML = headHtml; lastHead = headHtml; }
    const selAll = head.querySelector<HTMLInputElement>('[data-dt-select-all]');
    if (selAll) selAll.indeterminate = onPage > 0 && onPage < shown.length;

    // Only the layout on show is drawn: rows or cards, not both
    shownLayout = layoutNow();
    body.innerHTML = shownLayout === 'cards' ? '' : shown.map((r) => `<tr${selected.has(r.id) ? ' class="is-selected"' : ''}>${cols.map((c) => `<td${widthAttr(c.key)}>${cell(r, c)}</td>`).join('')}<td class="dt-actions">${rowButton(r)}</td></tr>`).join('');
    list.innerHTML = shownLayout === 'rows' ? '' : shown.map((r) => `
      <li${selected.has(r.id) ? ' class="is-selected"' : ''}>
        ${box(r)}
        ${avatar(r)}
        <div class="dt-list-top"><span class="dt-list-name">${esc(nameOf(r))}</span><span class="dt-list-date">${esc(config.card.corner ? config.card.corner(r) : fmt(r[dateKey] as number))}</span></div>
        ${rowButton(r)}
        <div class="dt-list-sub">${esc(config.card.sub(r))}</div>
        <div class="dt-list-badges">${config.card.badges(r).map(badge).join('')}</div>
      </li>`).join('');
    empty.hidden = all.length > 0;
    range.textContent = all.length ? `${page * pageSize + 1}–${page * pageSize + shown.length} of ${all.length}` : '0 results';
    pageLabel.textContent = `Page ${page + 1} of ${pages}`;
    pageCount = pages;
    $<HTMLButtonElement>('[data-dt-page="prev"]').disabled = page === 0;
    $<HTMLButtonElement>('[data-dt-page="next"]').disabled = page >= pages - 1;

    // Filter chips: label | values | remove, each editable in place
    const active = activeKeys().map((k) => ({ key: k, label: labelOf(k), value: condText(state.filters[k]) }));
    if (config.date && dateRange(state.dates)) active.push({ key: dateKey, label: config.date.label, value: dateLabel(state.dates) });
    chips.hidden = active.length === 0;
    chips.innerHTML = active.map((f) => `
      <span class="dt-chip">
        <button type="button" class="dt-chip-main" data-dt-chip="${f.key}" aria-haspopup="true" aria-expanded="false"><span class="dt-chip-label">${f.label}</span><span class="dt-chip-value">${esc(f.value)}</span></button>
        <button type="button" class="dt-chip-x" data-dt-unfilter="${f.key}" aria-label="Remove ${f.label} filter">${icon.x}</button>
      </span>`).join('') + (active.length ? '<button type="button" class="dt-chip-clear" data-dt-clear>Clear all</button>' : '');

    // Bulk actions: the count and Clear on top, the actions below, when anything is selected
    bulk.hidden = selected.size === 0;
    bulk.innerHTML = selected.size ? `
      <div class="dt-bulk-head">
        <span class="dt-bulk-count">${selected.size} selected</span>
        <span class="dt-bulk-tools">
          ${layoutNow() === 'cards' && onPage < shown.length ? '<button type="button" class="dt-bulk-clear" data-dt-select-page>Select all</button>' : ''}
          <button type="button" class="dt-bulk-clear" data-dt-deselect>Clear</button>
        </span>
      </div>
      <div class="dt-bulk-actions">
        ${actionDefs.map((a) => `<button type="button" class="dt-bulk-btn" data-dt-bulk-do="${a.id}"${a.options ? ' aria-haspopup="true" aria-expanded="false"' : ''}>${icon[a.icon]}${a.label}</button>`).join('')}
      </div>` : '';

    // Saved views: Add view only appears once the table differs from the current view, since there's nothing new to save until then
    const dirty = JSON.stringify(state) !== JSON.stringify(views[activeView]?.state);
    const nameForm = (value = '') => `<form class="dt-view-form" data-dt-view-form><input type="text" maxlength="24" placeholder="View name" aria-label="View name" data-dt-view-name value="${esc(value)}" /><button type="submit">Save</button></form>`;
    viewsEl.innerHTML = views.map((v, i) => naming === i ? nameForm(v.name)
      : `<button type="button" class="dt-view${i === activeView ? ' is-active' : ''}" data-dt-view="${i}" aria-pressed="${i === activeView}"${i === activeView ? ' aria-haspopup="true" aria-expanded="false"' : ''}>${esc(v.name)}${i === activeView && dirty ? '<span class="dt-view-dot" title="Changed"></span>' : ''}</button>`).join('') +
      (naming === 'new' ? nameForm()
        : !dirty ? ''
        : `<button type="button" class="dt-view-add" data-dt-add-view aria-label="Add view">${icon.plus}<span class="dt-view-add-label">Add view</span></button>`);
    if (naming !== false) { const n = viewsEl.querySelector<HTMLInputElement>('[data-dt-view-name]')!; n.focus(); n.select(); }
    if (shownLayout === 'rows') freezeColumns(cols);
  }

  // A short message at the bottom of the table
  let toastTimer = 0;
  function say(msg: string) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-on'), 2600);
  }

  // Doing an action to some rows, from a row's menu or the selection bar
  function act(a: Action, ids: number[], option?: string) {
    const who = ids.length === 1 ? nameOf(byId(ids[0])) : many(ids.length);
    if (a.removes) {
      rows = rows.filter((r) => !ids.includes(r.id));
      ids.forEach((id) => selected.delete(id));
    } else {
      a.apply?.(ids.map(byId), option);
    }
    say(`${who} ${a.done(option)}`);
    closeMenu();
    render();
  }

  // Menus: one popover, anchored under whatever opened it
  let opener: HTMLElement | null = null;
  let anim: Animation | null = null;

  // Redrawing the table replaces the button a menu opened from (a header's ▾, a chip, a row's …). Find its new copy
  // by the same data-dt-* attribute, so the menu stays put instead of jumping to the corner
  function refind(old: HTMLElement) {
    const attr = [...old.attributes].find((a) => a.name.startsWith('data-dt-'));
    return attr ? root.querySelector<HTMLElement>(`[${attr.name}="${CSS.escape(attr.value)}"]`) : null;
  }
  function place(anchor: HTMLElement) {
    if (!anchor.isConnected) {
      const again = refind(anchor);
      if (!again) { closeMenu(); return; }
      anchor = opener = again;
      again.setAttribute('aria-expanded', 'true');
    }
    const r = anchor.getBoundingClientRect();
    const b = root.getBoundingClientRect();
    // Menus in the footer open upwards, into the table
    const up = !!anchor.closest('.dt-foot');
    menu.style.top = up ? `${r.top - b.top - menu.offsetHeight - 6}px` : `${r.bottom - b.top + 6}px`;
    const alignRight = anchor.matches('.dt-more, .dt-btn-export');
    const left = alignRight ? r.right - b.left - menu.offsetWidth : r.left - b.left;
    menu.style.left = `${Math.max(8, Math.min(left, b.width - menu.offsetWidth - 8))}px`;
    menu.style.transformOrigin = `${up ? 'bottom' : 'top'} ${alignRight ? 'right' : 'left'}`;
  }

  function openMenu(anchor: HTMLElement) {
    if (opener && opener !== anchor) opener.setAttribute('aria-expanded', 'false');
    const wasOpen = !menu.hidden;
    anim?.cancel();
    menu.hidden = false;
    opener = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    if (!wasOpen && !reducedMotion()) anim = menuIn(menu);
  }

  function closeMenu() {
    current = null;
    if (menu.hidden || !opener) return;   // already hidden, or already fading out
    opener.setAttribute('aria-expanded', 'false');
    opener = null;
    if (reducedMotion()) { menu.hidden = true; return; }
    // Only hide if this is still the latest animation: a menu opened while this one was fading out must stay open
    const out = (anim = menuOut(menu, () => { if (anim === out) menu.hidden = true; }));
  }

  // The menus' contents
  const optionRow = (f: Filter, o: string) => {
    const on = condOf(f.key).values.includes(o);
    return `<button type="button" class="dt-opt${on ? ' is-on' : ''}" data-dt-toggle="${f.key}" data-value="${esc(o)}" aria-pressed="${on}">
      ${f.dots ? `<span class="dt-dot" data-tone="${tone[o] ?? 'grey'}"></span>` : ''}<span>${esc(o)}</span>${on ? icon.check : ''}</button>`;
  };
  const back = (label: string) => `<button type="button" class="dt-opt dt-back" data-dt-back>${icon.left}<span>${label}</span></button>`;
  const removeRow = (key: string) => `<div class="dt-menu-rule"></div><button type="button" class="dt-opt" data-dt-unfilter="${key}">${icon.x}<span>Remove filter</span></button>`;
  const searchBox = (attr: string, label: string, q: string) => `<div class="dt-menu-search"><input type="search" placeholder="${label}" aria-label="${label}" ${attr} value="${esc(q)}" autocomplete="off" />${clearX}</div>`;

  function filtersRoot(q = '') {
    const term = q.trim().toLowerCase();
    const cats = [...filterDefs.map((f) => ({ key: f.key, label: f.label, n: isOn(state.filters[f.key]) ? (condOf(f.key).op === 'is' || condOf(f.key).op === 'not' ? condOf(f.key).values.length : 1) : 0 })), ...(config.date ? [{ key: dateKey, label: config.date.label, n: dateRange(state.dates) ? 1 : 0 }] : [])]
      .filter((c) => !term || c.label.toLowerCase().includes(term));
    const opts = term ? filterDefs.flatMap((f) => f.options.filter((o) => o.toLowerCase().includes(term)).map((o) => ({ f, o }))) : [];
    return `${searchBox('data-dt-filter-search', 'Search filters', q)}
      <div class="dt-menu-list" data-dt-filter-list>
        ${cats.map((c) => `<button type="button" class="dt-opt" data-dt-cat="${c.key}"><span>${c.label}</span>${c.n ? `<span class="dt-count">${c.n}</span>` : ''}${icon.right}</button>`).join('')}
        ${opts.length ? `<p class="dt-menu-heading">Values</p>${opts.map(({ f, o }) => optionRow(f, o)).join('')}` : ''}
        ${!cats.length && !opts.length ? '<p class="dt-menu-none">No matching filters</p>' : ''}
      </div>
      ${anyFilter() ? `<div class="dt-menu-rule"></div><button type="button" class="dt-opt" data-dt-remove-filters>${icon.x}<span>Remove all filters</span></button>` : ''}`;
  }

  // Each filter's values can be searched too
  const subList = (f: Filter, q: string) => {
    const term = q.trim().toLowerCase();
    const opts = f.options.filter((o) => !term || o.toLowerCase().includes(term));
    return `<div class="dt-menu-list" data-dt-sub-list>${opts.map((o) => optionRow(f, o)).join('') || '<p class="dt-menu-none">No matches</p>'}</div>`;
  };
  // One column's filter: the condition, then the values to tick or the text to look for
  function filterSub(key: string, fromChip: boolean, q = '') {
    const f = defOf(key);
    const label = labelOf(key);
    const c = condOf(key);
    const ops: Op[] = f ? ['is', 'not', 'has', 'lacks'] : ['has', 'lacks'];
    const picking = c.op === 'is' || c.op === 'not';
    return `${fromChip ? `<p class="dt-menu-heading">${esc(label)}</p>` : back(esc(label))}
      <div class="dt-cond"><select data-dt-op="${key}" aria-label="${esc(label)} condition">${ops.map((o) => `<option value="${o}"${o === c.op ? ' selected' : ''}>${opNames[o]}</option>`).join('')}</select></div>
      ${picking && f ? `${searchBox('data-dt-sub-search', `Search ${f.label.toLowerCase()}`, q)}${subList(f, q)}` : ''}
      ${!picking ? `<div class="dt-menu-search"><input type="search" placeholder="Type some text" aria-label="${esc(label)} ${opNames[c.op]}" data-dt-text="${key}" value="${esc(c.text)}" autocomplete="off" />${clearX}</div>` : ''}
      ${isOn(state.filters[key]) ? removeRow(key) : ''}`;
  }

  // Date fields have no placeholder of their own (and iPhones show them blank), so an empty one gets a "Pick a date" overlay
  const dateField = (name: string, label: string, value: string) => `<label><span>${label}</span><span class="dt-date-field">
      <input type="date" name="${name}" min="${iso(config.date!.earliest)}" max="${iso(today)}" value="${value}"${value ? '' : ' data-empty'} />
      <span class="dt-date-ph" aria-hidden="true">Pick a date</span></span></label>`;

  function dateSub(fromChip: boolean, _fromColumn = false) {
    const d = state.dates;
    const custom = d.preset === 'custom';
    const dr = dateRange(d);
    const label = config.date!.label;
    return `${fromChip ? `<p class="dt-menu-heading">${label}</p>` : back(label)}
      <div class="dt-menu-list">
        ${presets.map((p) => {
          const on = d.preset === p.id;
          return `<button type="button" class="dt-opt${on ? ' is-on' : ''}" data-dt-preset="${p.id}" aria-pressed="${on}"><span>${p.label}</span>${on ? icon.check : ''}</button>`;
        }).join('')}
      </div>
      <div class="dt-menu-rule"></div>
      <p class="dt-menu-heading">Custom range</p>
      <form class="dt-dates" data-dt-dates>
        ${dateField('from', 'From', custom ? d.from : dr ? iso(dr[0]) : '')}
        ${dateField('to', 'To', custom ? d.to : dr ? iso(dr[1]) : '')}
        <button type="submit">Apply</button>
      </form>
      ${dr ? removeRow(dateKey) : ''}`;
  }

  function viewMenu() {
    return `<p class="dt-menu-heading">Layout</p>
      <div class="dt-seg" role="group" aria-label="Layout">
        ${(['rows', 'cards'] as const).map((l) => `<button type="button" data-dt-layout="${l}" aria-pressed="${layoutNow() === l}">${l === 'rows' ? 'Rows' : 'Cards'}</button>`).join('')}
      </div>
      <button type="button" class="dt-opt" data-dt-sort-menu><span>Sort</span><span class="dt-opt-note">${esc(state.sort.map((x) => `${colOf(x.key).label} ${x.dir === 1 ? '↑' : '↓'}`).join(', '))}</span>${icon.right}</button>
      <button type="button" class="dt-opt" data-dt-freeze-menu><span>Freeze columns</span><span class="dt-opt-note">${state.frozen.length || 'None'}</span>${icon.right}</button>
      <div class="dt-menu-rule"></div>
      <p class="dt-menu-heading">Columns</p>
      <div class="dt-menu-list">${columns.map((c) => {
        const on = !state.hidden.includes(c.key);
        return c.key === title
          ? `<button type="button" class="dt-opt" disabled><span>${c.label}</span><span class="dt-opt-note">Always shown</span></button>`
          : `<button type="button" class="dt-opt${on ? ' is-on' : ''}" data-dt-col="${c.key}" aria-pressed="${on}"><span>${c.label}</span>${on ? icon.check : ''}</button>`;
      }).join('')}</div>
      <div class="dt-menu-rule"></div>
      <p class="dt-menu-heading">Density</p>
      <div class="dt-seg" role="group" aria-label="Density">
        ${(['comfortable', 'compact'] as const).map((d) => `<button type="button" data-dt-density="${d}" aria-pressed="${state.density === d}">${d === 'comfortable' ? 'Comfortable' : 'Compact'}</button>`).join('')}
      </div>`;
  }

  // Sort: one or more levels, each a column and a direction; later levels break ties in earlier ones.
  // Saved with the view, and where a header's third click goes back to
  function sortMenu() {
    const rest = columns.filter((c) => !state.sort.some((x) => x.key === c.key));
    return `${back('Sort')}
      <div class="dt-sort-levels">${state.sort.map((x, i) => `
        <div class="dt-sort-level">
          <span class="dt-sort-n">${i + 1}</span>
          <span class="dt-sort-name">${i ? 'then ' : ''}${esc(colOf(x.key).label)}</span>
          <button type="button" class="dt-sort-dir" data-dt-sort-flip="${i}" aria-label="${x.dir === 1 ? 'Ascending' : 'Descending'}, switch direction">${x.dir === 1 ? icon.up : icon.down}${x.dir === 1 ? 'Asc' : 'Desc'}</button>
          <button type="button" class="dt-sort-x" data-dt-sort-remove="${i}" aria-label="Remove ${esc(colOf(x.key).label)} from sort"${state.sort.length === 1 ? ' disabled' : ''}>${icon.x}</button>
        </div>`).join('')}</div>
      ${rest.length ? `<div class="dt-menu-rule"></div><p class="dt-menu-heading">Then by</p>
      <div class="dt-menu-list">${rest.map((c) => `<button type="button" class="dt-opt" data-dt-sort-add="${c.key}">${icon.plus}<span>${c.label}</span></button>`).join('')}</div>` : ''}`;
  }

  // A column's own menu, from ▾ in its header: sort, filter, move, freeze, width and hide
  const groupOf = (key: string) => {
    const shown = visible().map((c) => c.key);
    const frozen = state.frozen.includes(key);
    return shown.filter((k) => state.frozen.includes(k) === frozen);
  };
  function columnMenu(key: string) {
    const c = colOf(key);
    const at = state.sort.findIndex((x) => x.key === key);
    const only = state.sort.length === 1 && at === 0;
    const group = groupOf(key);
    const pos = group.indexOf(key);
    const frozen = state.frozen.includes(key);
    const isDate = key === dateKey && !!config.date;
    const filtered = isDate ? !!dateRange(state.dates) : isOn(state.filters[key]);
    const item = (attr: string, ic: string, label: string, extra = '') => `<button type="button" class="dt-opt" ${attr}>${ic}<span>${label}</span>${extra}</button>`;
    return `<p class="dt-menu-heading">${esc(c.label)}</p>
      ${item('data-dt-col-sort="1"', icon.up, 'Sort ascending', only && state.sort[0].dir === 1 ? icon.check : '')}
      ${item('data-dt-col-sort="-1"', icon.down, 'Sort descending', only && state.sort[0].dir === -1 ? icon.check : '')}
      ${at < 0 ? item('data-dt-col-sort-add', icon.plus, 'Add to sort') : state.sort.length > 1 ? item('data-dt-col-sort-remove', icon.x, 'Remove from sort') : ''}
      <div class="dt-menu-rule"></div>
      ${item('data-dt-col-filter', icon.filter, 'Filter', `${filtered ? '<span class="dt-count">1</span>' : ''}${icon.right}`)}
      <div class="dt-menu-rule"></div>
      ${item(`data-dt-col-move="-1"${pos <= 0 ? ' disabled' : ''}`, icon.left, 'Move left')}
      ${item(`data-dt-col-move="1"${pos >= group.length - 1 ? ' disabled' : ''}`, icon.right, 'Move right')}
      ${item('data-dt-col-freeze', icon.pin, frozen ? 'Unfreeze column' : 'Freeze column')}
      ${state.widths[key] ? item('data-dt-col-width', icon.width, 'Reset width') : ''}
      ${key !== title ? `<div class="dt-menu-rule"></div>${item('data-dt-col-hide', icon.hide, 'Hide column')}` : ''}`;
  }

  // Freeze columns: tick any column and it moves to the front and stays put
  function freezeMenu() {
    return `${back('Freeze columns')}
      <div class="dt-menu-list">${columns.filter((c) => !state.hidden.includes(c.key)).map((c) => {
        const on = state.frozen.includes(c.key);
        return `<button type="button" class="dt-opt${on ? ' is-on' : ''}" data-dt-freeze="${c.key}" aria-pressed="${on}"><span>${c.label}</span>${on ? icon.check : ''}</button>`;
      }).join('')}</div>`;
  }

  // An action's choices, like who to assign to
  function choicesMenu(a: Action, fromRow?: number) {
    return `${fromRow !== undefined ? back(a.label) : `<p class="dt-menu-heading">${a.label}</p>`}
      <div class="dt-menu-list">${a.options!.map((o) => `<button type="button" class="dt-opt" data-dt-choose="${esc(o)}"><span>${esc(o)}</span></button>`).join('')}</div>`;
  }

  // A row's own menu: the same actions as the selection bar, with anything that takes the row away last
  function rowMenu(id: number) {
    const r = byId(id);
    const item = (a: Action) => `<button type="button" class="dt-opt" data-dt-do="${a.id}"${a.disabled?.(r) ? ' disabled' : ''}>${icon[a.icon]}<span>${a.label}</span>${a.options ? icon.right : ''}</button>`;
    const keep = actionDefs.filter((a) => !a.removes), go = actionDefs.filter((a) => a.removes);
    return `<p class="dt-menu-heading">${esc(nameOf(r))}</p>${keep.map(item).join('')}${go.length ? `<div class="dt-menu-rule"></div>${go.map(item).join('')}` : ''}`;
  }

  // The menu for the view you're on. All is the default, so it can't be renamed, deleted or overwritten,
  // only reset; it has no menu at all until something's changed
  function viewOptions() {
    const dirty = JSON.stringify(state) !== JSON.stringify(views[activeView].state);
    const fixed = activeView === 0;
    const items = [
      dirty && !fixed ? `<button type="button" class="dt-opt" data-dt-view-save>${icon.check}<span>Save changes</span></button>` : '',
      dirty ? `<button type="button" class="dt-opt" data-dt-view-discard>${icon.undo}<span>Discard changes</span></button>` : '',
      !fixed ? `<button type="button" class="dt-opt" data-dt-view-rename>${icon.pencil}<span>Rename</span></button>` : '',
      !fixed ? `<div class="dt-menu-rule"></div><button type="button" class="dt-opt" data-dt-view-delete>${icon.trash}<span>Delete view</span></button>` : '',
    ].join('');
    return items ? `<p class="dt-menu-heading">${esc(views[activeView].name)}</p>${items}` : '';
  }

  // Reset: put the sort and columns back to how the view has them, one part at a time or all at once
  function resetMenu() {
    const changed = changedParts();
    return `<p class="dt-menu-heading">Back to ${esc(views[activeView].name)}</p>
      ${changed.map((p) => `<button type="button" class="dt-opt" data-dt-reset="${p.id}">${icon.undo}<span>${p.label}</span></button>`).join('')}
      ${changed.length > 1 ? `<div class="dt-menu-rule"></div><button type="button" class="dt-opt" data-dt-reset="all">${icon.undo}<span>Reset all</span></button>` : ''}`;
  }

  // Pages: jump straight to any page
  function pagesMenu() {
    return `<p class="dt-menu-heading">Go to page</p>
      <div class="dt-menu-list">${Array.from({ length: pageCount }, (_, i) => `<button type="button" class="dt-opt${i === page ? ' is-on' : ''}" data-dt-goto="${i}" aria-current="${i === page}"><span>Page ${i + 1}</span>${i === page ? icon.check : ''}</button>`).join('')}</div>`;
  }

  // Export: everything, what the current filters show, or just the selected rows
  function exportMenu() {
    const inView = results().length;
    const item = (label: string, n: number) => `<button type="button" class="dt-opt" data-dt-export data-count="${n}">${icon.export}<span>${label}</span><span class="dt-opt-note">${n}</span></button>`;
    return `<p class="dt-menu-heading">Export as CSV</p>
      ${selected.size ? item('Selected rows', selected.size) : ''}${item('Current view', inView)}${item(`All ${noun[1]}`, rows.length)}`;
  }

  // Which menu is open, so it can be redrawn in place after a change
  type Menu =
    | { kind: 'filters'; q: string }
    | { kind: 'sub'; key: string; chip: boolean; q?: string; fromColumn?: boolean }
    | { kind: 'dates'; chip: boolean; fromColumn?: boolean }
    | { kind: 'column'; key: string }
    | { kind: 'view' }
    | { kind: 'freeze' }
    | { kind: 'sort' }
    | { kind: 'row'; id: number }
    | { kind: 'choices'; action: string; ids: number[]; fromRow?: number }
    | { kind: 'export' }
    | { kind: 'pages' }
    | { kind: 'reset' }
    | { kind: 'viewopts' };
  let current: Menu | null = null;
  const actionById = (id: string) => actionDefs.find((a) => a.id === id)!;

  let drawn = '';   // which menu was last drawn, so redrawing the same one can keep its lists' scroll positions
  function draw() {
    if (!current) return;
    const c = current;
    const which = c.kind + ('key' in c ? `:${c.key}` : '');
    const scrolled = which === drawn && !menu.hidden ? [...menu.querySelectorAll<HTMLElement>('.dt-menu-list')].map((l) => l.scrollTop) : [];
    drawn = which;
    menu.innerHTML =
      c.kind === 'filters' ? filtersRoot(c.q)
      : c.kind === 'sub' ? filterSub(c.key, c.chip, c.q)
      : c.kind === 'dates' ? dateSub(c.chip, c.fromColumn)
      : c.kind === 'view' ? viewMenu()
      : c.kind === 'freeze' ? freezeMenu()
      : c.kind === 'sort' ? sortMenu()
      : c.kind === 'column' ? columnMenu(c.key)
      : c.kind === 'row' ? rowMenu(c.id)
      : c.kind === 'choices' ? choicesMenu(actionById(c.action), c.fromRow)
      : c.kind === 'export' ? exportMenu()
      : c.kind === 'pages' ? pagesMenu()
      : c.kind === 'reset' ? resetMenu()
      : viewOptions();
    // Ticking a value redraws the menu; keep each list where it was rather than jumping back to the top
    menu.querySelectorAll<HTMLElement>('.dt-menu-list').forEach((l, i) => { if (scrolled[i]) l.scrollTop = scrolled[i]; });
    if (opener) place(opener);
  }
  function open(anchor: HTMLElement, next: Menu, keyboard = false) {
    if (opener === anchor && !menu.hidden) { closeMenu(); return; }
    current = next;
    openMenu(anchor);
    draw();
    if (next.kind === 'filters' || next.kind === 'sub') focusSearch();
    else if (keyboard) focusable()[0]?.focus();
  }
  // Put the cursor in a menu's search box on desktop only: on a phone it would pop up the keyboard and shift the page
  function focusSearch() {
    if (isPhone()) return;
    menu.querySelector<HTMLInputElement>('[data-dt-filter-search], [data-dt-sub-search], [data-dt-text]')?.focus();
  }
  // After a change re-renders the page, point the open menu back at its (new) anchor
  function reanchor(selector: string) {
    const a = root.querySelector<HTMLElement>(selector);
    if (!a || !current) { closeMenu(); return; }
    opener = a;
    a.setAttribute('aria-expanded', 'true');
    draw();
  }

  const focusable = () => [...menu.querySelectorAll<HTMLElement>('button:not(:disabled), input')];
  const change = (fn: () => void) => { fn(); page = 0; render(); draw(); };
  const clearFilters = () => {
    state.dates = { preset: '', from: '', to: '' };
    state.filters = {};
  };
  const switchTo = (next: State) => {
    state = copy(next);
    search.value = state.q;
    page = 0;
    closeMenu();
    render();
  };

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const hit = (s: string) => t.closest<HTMLElement>(s);
    const keyboard = (e as MouseEvent).detail === 0;
    let el: HTMLElement | null;

    // Search boxes
    if ((el = hit('[data-dt-search-x]'))) {
      // Clear a search box: empty it and let the input handler update the table or menu
      const input = el.parentElement!.querySelector<HTMLInputElement>('input')!;
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      if (!isPhone()) input.focus();
      e.preventDefault();

    // The bar's menus
    } else if ((el = hit('[data-dt-open]'))) {
      const kind = el.dataset.dtOpen;
      open(el, kind === 'filters' ? { kind: 'filters', q: '' } : kind === 'export' ? { kind: 'export' } : { kind: 'view' }, keyboard);

    // Filters
    } else if ((el = hit('[data-dt-cat]'))) {
      const key = el.dataset.dtCat!;
      current = key === dateKey ? { kind: 'dates', chip: false } : { kind: 'sub', key, chip: false };
      draw();
      if (keyboard) focusable()[1]?.focus();
      else if (current.kind === 'sub') focusSearch();
    } else if (hit('[data-dt-back]')) {
      current = current?.kind === 'choices' && current.fromRow !== undefined ? { kind: 'row', id: current.fromRow }
        : current?.kind === 'freeze' || current?.kind === 'sort' ? { kind: 'view' }
        : current?.kind === 'sub' && current.fromColumn ? { kind: 'column', key: current.key }
        : current?.kind === 'dates' && current.fromColumn ? { kind: 'column', key: dateKey }
        : { kind: 'filters', q: '' };
      draw();
    } else if ((el = hit('[data-dt-toggle]'))) {
      const key = el.dataset.dtToggle!;
      const v = el.dataset.value!;
      change(() => {
        const c = condOf(key);
        const op = c.op === 'not' ? 'not' : 'is';
        state.filters[key] = { op, text: '', values: c.values.includes(v) ? c.values.filter((x) => x !== v) : [...c.values, v] };
      });
      if (current?.kind === 'sub' && current.chip) reanchor(`[data-dt-chip="${key}"]`);
    } else if ((el = hit('[data-dt-preset]'))) {
      const id = el.dataset.dtPreset!;
      change(() => { state.dates = { preset: state.dates.preset === id ? '' : id, from: '', to: '' }; });
      if (current?.kind === 'dates' && current.chip) reanchor(`[data-dt-chip="${dateKey}"]`);
    } else if ((el = hit('[data-dt-chip]'))) {
      const key = el.dataset.dtChip!;
      open(el, key === dateKey ? { kind: 'dates', chip: true } : { kind: 'sub', key, chip: true }, keyboard);
    } else if ((el = hit('[data-dt-unfilter]'))) {
      const key = el.dataset.dtUnfilter!;
      const inMenu = menu.contains(el);
      change(() => {
        if (key === dateKey && config.date) state.dates = { preset: '', from: '', to: '' };
        else delete state.filters[key];
      });
      if (inMenu || current?.kind === 'sub' || current?.kind === 'dates') closeMenu();
    } else if (hit('[data-dt-remove-filters]')) {
      // Every filter, but not the search: that has its own clear button
      change(clearFilters);
      closeMenu();
    } else if (hit('[data-dt-clear]')) {
      change(() => { state.q = ''; search.value = ''; clearFilters(); });
      closeMenu();

    // Sorting by a header: one way, the other way, then back to the view's own sort.
    // Shift-click adds the column as another sort level instead (and flips, then removes, one already there)
    } else if ((el = hit('[data-dt-sort]'))) {
      const key = el.dataset.dtSort!;
      const base = views[activeView].state.sort;
      const firstDir = base[0]?.key === key ? base[0].dir : 1;
      const at = state.sort.findIndex((x) => x.key === key);
      change(() => {
        if ((e as MouseEvent).shiftKey) {
          if (at < 0) state.sort = [...state.sort, { key, dir: 1 }];
          else if (state.sort[at].dir === 1) state.sort[at].dir = -1;
          else if (state.sort.length > 1) state.sort.splice(at, 1);
          else state.sort[at].dir = 1;
        } else {
          const only = state.sort.length === 1 && at === 0;
          state.sort = !only ? [{ key, dir: firstDir }]
            : state.sort[0].dir === firstDir ? [{ key, dir: (-firstDir) as 1 | -1 }]
            : copy(base);
        }
      });

    // Reset sort and columns, from the header's corner
    } else if ((el = hit('[data-dt-reset-menu]'))) {
      open(el, { kind: 'reset' }, keyboard);
    } else if ((el = hit('[data-dt-reset]'))) {
      const id = el.dataset.dtReset!;
      const saved = views[activeView].state;
      closeMenu();
      change(() => {
        for (const p of parts) if (id === 'all' || id === p.id) (state as Record<string, unknown>)[p.id] = copy(saved[p.id]);
      });

    // A column's menu
    } else if ((el = hit('[data-dt-col-menu]'))) {
      open(el, { kind: 'column', key: el.dataset.dtColMenu! }, keyboard);
    } else if ((el = hit('[data-dt-col-sort]')) && current?.kind === 'column') {
      const { key } = current;
      change(() => { state.sort = [{ key, dir: Number(el!.dataset.dtColSort) as 1 | -1 }]; });
      reanchor(`[data-dt-col-menu="${key}"]`);
    } else if (hit('[data-dt-col-sort-add]') && current?.kind === 'column') {
      const { key } = current;
      change(() => { state.sort = [...state.sort, { key, dir: 1 }]; });
      reanchor(`[data-dt-col-menu="${key}"]`);
    } else if (hit('[data-dt-col-sort-remove]') && current?.kind === 'column') {
      const { key } = current;
      change(() => { state.sort = state.sort.filter((x) => x.key !== key); });
      reanchor(`[data-dt-col-menu="${key}"]`);
    } else if (hit('[data-dt-col-filter]') && current?.kind === 'column') {
      const { key } = current;
      current = key === dateKey && config.date ? { kind: 'dates', chip: false, fromColumn: true } : { kind: 'sub', key, chip: false, fromColumn: true };
      draw();
      if (current.kind === 'sub') focusSearch();
    } else if ((el = hit('[data-dt-col-move]')) && current?.kind === 'column') {
      // Swap with the next shown column in the same group (frozen or not)
      const { key } = current;
      const group = groupOf(key);
      const other = group[group.indexOf(key) + Number(el.dataset.dtColMove)];
      if (other) {
        change(() => {
          const list = state.frozen.includes(key) ? state.frozen : state.order;
          const a = list.indexOf(key), b = list.indexOf(other);
          [list[a], list[b]] = [list[b], list[a]];
        });
        reanchor(`[data-dt-col-menu="${key}"]`);
      }
    } else if (hit('[data-dt-col-freeze]') && current?.kind === 'column') {
      // Freezing moves the column somewhere else entirely, so close the menu rather than have it jump after it
      const { key } = current;
      closeMenu();
      change(() => { state.frozen = state.frozen.includes(key) ? state.frozen.filter((k) => k !== key) : [...state.frozen, key]; });
    } else if (hit('[data-dt-col-width]') && current?.kind === 'column') {
      const { key } = current;
      change(() => { delete state.widths[key]; });
      reanchor(`[data-dt-col-menu="${key}"]`);
    } else if (hit('[data-dt-col-hide]') && current?.kind === 'column') {
      const { key } = current;
      closeMenu();
      change(() => { state.hidden = [...state.hidden, key]; });

    // View
    } else if ((el = hit('[data-dt-col]'))) {
      const key = el.dataset.dtCol!;
      change(() => { state.hidden = state.hidden.includes(key) ? state.hidden.filter((k) => k !== key) : [...state.hidden, key]; });
    } else if ((el = hit('[data-dt-layout]'))) {
      change(() => { state.layout = el!.dataset.dtLayout as State['layout']; });
    } else if ((el = hit('[data-dt-density]'))) {
      change(() => { state.density = el!.dataset.dtDensity as State['density']; });
    } else if (hit('[data-dt-freeze-menu]')) {
      current = { kind: 'freeze' };
      draw();
    } else if (hit('[data-dt-sort-menu]')) {
      current = { kind: 'sort' };
      draw();
    } else if ((el = hit('[data-dt-sort-flip]'))) {
      const i = Number(el.dataset.dtSortFlip);
      change(() => { state.sort[i].dir = (-state.sort[i].dir) as 1 | -1; });
    } else if ((el = hit('[data-dt-sort-remove]'))) {
      const i = Number(el.dataset.dtSortRemove);
      change(() => { state.sort.splice(i, 1); });
    } else if ((el = hit('[data-dt-sort-add]'))) {
      const key = el.dataset.dtSortAdd!;
      change(() => { state.sort = [...state.sort, { key, dir: 1 }]; });
    } else if ((el = hit('[data-dt-freeze]'))) {
      const key = el.dataset.dtFreeze!;
      change(() => { state.frozen = state.frozen.includes(key) ? state.frozen.filter((k) => k !== key) : [...state.frozen, key]; });

    // Paging
    } else if ((el = hit('[data-dt-page-label]'))) {
      open(el, { kind: 'pages' }, keyboard);
    } else if ((el = hit('[data-dt-goto]'))) {
      page = Number(el.dataset.dtGoto);
      closeMenu();
      render();
      scroll.scrollTop = 0;
    } else if ((el = hit('[data-dt-page]'))) {
      page += el.dataset.dtPage === 'next' ? 1 : -1;
      render();
      scroll.scrollTop = 0;

    // Actions, from a row's menu or the selection bar
    } else if ((el = hit('[data-dt-row]'))) {
      open(el, { kind: 'row', id: Number(el.dataset.dtRow) }, keyboard);
    } else if ((el = hit('[data-dt-do]')) && current?.kind === 'row') {
      const a = actionById(el.dataset.dtDo!);
      if (a.options) { current = { kind: 'choices', action: a.id, ids: [current.id], fromRow: current.id }; draw(); }
      else act(a, [current.id]);
    } else if ((el = hit('[data-dt-bulk-do]'))) {
      const a = actionById(el.dataset.dtBulkDo!);
      if (a.options) open(el, { kind: 'choices', action: a.id, ids: [...selected] }, keyboard);
      else act(a, [...selected]);
    } else if ((el = hit('[data-dt-choose]')) && current?.kind === 'choices') {
      act(actionById(current.action), current.ids, el.dataset.dtChoose);
    } else if ((el = hit('[data-dt-export]'))) {
      const n = Number(el.dataset.count);
      say(`Exported ${many(n)} (in a real table, a CSV)`);
      closeMenu();

    // Selection
    } else if (hit('[data-dt-select-page]')) {
      // Cards have no header checkbox, so the selection bar offers it: everything on this page
      shownIds.forEach((id) => selected.add(id));
      render();
    } else if (hit('[data-dt-deselect]')) {
      selected.clear();
      render();

    // Saved views
    } else if ((el = hit('[data-dt-view]')) && Number(el.dataset.dtView) === activeView) {
      // The view you're on: a menu to save or discard changes, rename or delete it
      if (viewOptions()) open(el, { kind: 'viewopts' }, keyboard);
    } else if (hit('[data-dt-view-save]')) {
      views[activeView].state = copy(state);
      say(`${views[activeView].name} saved`);
      closeMenu();
      render();
    } else if (hit('[data-dt-view-discard]')) {
      switchTo(views[activeView].state);
    } else if (hit('[data-dt-view-rename]')) {
      closeMenu();
      naming = activeView;
      render();
    } else if (hit('[data-dt-view-delete]')) {
      const gone = views.splice(activeView, 1)[0];
      activeView = 0;
      say(`${gone.name} deleted`);
      switchTo(views[0].state);
    } else if ((el = hit('[data-dt-view]'))) {
      activeView = Number(el.dataset.dtView);
      switchTo(views[activeView].state);
    } else if (hit('[data-dt-add-view]')) {
      naming = 'new';
      render();
    }
  });

  // Selecting rows: one at a time, or everything on the page
  root.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    // A filter's condition: is, is not, contains, doesn't contain
    if (t.matches('[data-dt-op]')) {
      const key = t.dataset.dtOp!;
      const c = condOf(key);
      change(() => { state.filters[key] = { ...c, op: t.value as Op }; });
      if (current?.kind === 'sub' && current.chip) reanchor(`[data-dt-chip="${key}"]`);
      focusSearch();
      return;
    }
    if (t.matches('[data-dt-select]')) {
      const id = Number(t.dataset.dtSelect);
      if (t.checked) selected.add(id); else selected.delete(id);
      render();
    } else if (t.matches('[data-dt-select-all]')) {
      shownIds.forEach((id) => (t.checked ? selected.add(id) : selected.delete(id)));
      render();
    }
  });

  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    if (form.matches('[data-dt-dates]')) {
      const data = new FormData(form);
      const from = String(data.get('from') || ''), to = String(data.get('to') || '');
      if (!from && !to) return;
      const [a, b] = from && to && from > to ? [to, from] : [from, to];
      change(() => { state.dates = { preset: 'custom', from: a, to: b }; });
      closeMenu();
      return;
    }
    const name = root.querySelector<HTMLInputElement>('[data-dt-view-name]')?.value.trim();
    const was = naming;
    naming = false;
    if (name && was === 'new') {
      views.push({ name, state: copy(state) });
      activeView = views.length - 1;
    } else if (name && typeof was === 'number') {
      views[was].name = name;
    }
    render();
  });

  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t === search) { state.q = t.value; page = 0; render(); }
    if (t.matches('.dt-dates input')) t.toggleAttribute('data-empty', !t.value);
    // Menu searches redraw just their list, so the box keeps focus
    const swap = (selector: string, html: string) => {
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      menu.querySelector(selector)!.replaceWith(tmp.querySelector(selector)!);
    };
    if (t.matches('[data-dt-filter-search]') && current?.kind === 'filters') {
      current.q = t.value;
      swap('[data-dt-filter-list]', filtersRoot(t.value));
    }
    if (t.matches('[data-dt-sub-search]') && current?.kind === 'sub') {
      current.q = t.value;
      swap('[data-dt-sub-list]', subList(filterDefs.find((d) => d.key === (current as { key: string }).key)!, t.value));
    }
    // "Contains" text filters the table as you type; the menu stays as it is so the box keeps focus
    if (t.matches('[data-dt-text]')) {
      const key = t.dataset.dtText!;
      const c = condOf(key);
      state.filters[key] = { ...c, text: t.value };
      page = 0;
      render();
      if (opener && !menu.hidden) place(opener);
    }
  });

  // Resizing: drag a header's right edge; double-click it to go back to the automatic width
  root.addEventListener('pointerdown', (e) => {
    const handle = (e.target as HTMLElement).closest<HTMLElement>('[data-dt-resize]');
    if (!handle) return;
    e.preventDefault();
    const key = handle.dataset.dtResize!;
    const th = handle.closest('th')!;
    const index = th.cellIndex;
    const startX = e.clientX, startW = th.offsetWidth;
    let w = startW;
    handle.setPointerCapture(e.pointerId);
    root.classList.add('is-resizing');
    const size = (el: HTMLElement) => { el.style.width = el.style.minWidth = el.style.maxWidth = `${w}px`; el.classList.add('dt-sized'); };
    const move = (ev: PointerEvent) => {
      w = Math.max(56, Math.round(startW + ev.clientX - startX));
      root.querySelectorAll<HTMLTableRowElement>('.dt-table tr').forEach((tr) => { const td = tr.children[index] as HTMLElement | undefined; if (td) size(td); });
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      root.classList.remove('is-resizing');
      if (w !== startW) { state.widths[key] = w; render(); }
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end, { once: true });
    handle.addEventListener('pointercancel', end, { once: true });
  });
  root.addEventListener('dblclick', (e) => {
    const handle = (e.target as HTMLElement).closest<HTMLElement>('[data-dt-resize]');
    if (!handle) return;
    delete state.widths[handle.dataset.dtResize!];
    render();
  });

  // Arrow keys move through a menu's items
  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if ((e.target as HTMLElement).matches('input[type="date"]')) return;
    const items = focusable();
    const i = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    items[e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length]?.focus();
  });

  // Tapping outside closes a menu (or cancels naming a view), but only a tap: a press that moves, like scrolling
  // the page or the table, leaves it open. (On phones, tapping Save doesn't focus it, so this can't use focus.)
  let press: { x: number; y: number; target: Node } | null = null;
  document.addEventListener('pointerdown', (e) => { press = { x: e.clientX, y: e.clientY, target: e.target as Node }; }, { signal });
  document.addEventListener('pointercancel', () => { press = null; }, { signal });
  document.addEventListener('pointerup', (e) => {
    const p = press;
    press = null;
    if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) return;
    const form = root.querySelector('[data-dt-view-form]');
    if (naming !== false && form && !form.contains(p.target)) { naming = false; render(); }
    if (!menu.hidden && !menu.contains(p.target) && !(opener && opener.contains(p.target))) closeMenu();
  }, { signal });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    // Browsers empty a search box on Escape; in a menu, Escape should only close it, keeping a "contains" filter's text
    if (menu.contains(e.target as Node) && (e.target as HTMLElement).matches('input[type="search"]')) e.preventDefault();
    if (!menu.hidden) { const o = opener; closeMenu(); o?.focus(); }
    else if (naming !== false) { naming = false; render(); }
  }, { signal });
  // Scrolling the table keeps an open menu attached to whatever opened it
  scroll.addEventListener('scroll', () => { if (!menu.hidden && opener && scroll.contains(opener)) place(opener); }, { passive: true });
  window.addEventListener('resize', () => {
    // Crossing the narrow width switches an automatic layout between rows and cards
    if (layoutNow() !== shownLayout) render();
    else if (shownLayout === 'rows') freezeColumns(visible());
    if (!menu.hidden && opener) place(opener);
  }, { signal });

  render();
  return () => stop.abort();
}
