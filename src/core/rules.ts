// The whole game in one file. No screen, no clock, no chance: the same moves always give the same page.
//
// Two steps and a hiccup. A step goes one square. A hiccup throws him two, over whatever is in between.
// A door only lets him in on a step. That is all he ever has to work out.

export type Dir = 0 | 1 | 2 | 3; // up, right, down, left
export const DIRS: readonly Dir[] = [0, 1, 2, 3];
export const DX = [0, 1, 0, -1] as const, DY = [-1, 0, 1, 0] as const;

/** What a square is made of, and who stands on it. Several at a time. 0 is a hole in the paving. */
export const FLOOR = 1, HEDGE = 2, DOOR = 4, RING = 8, RUB = 16, WATER = 32, ITEM = 64, BIN = 128, CONE = 256, HOUSE = 512, LID = 1024;
const BODY = BIN | CONE | HOUSE;

/** One page. `hers`: she is the one with the hiccups, and she has to come down on the place, not walk onto it. */
export interface Level { id: string; w: number; h: number; cells: Uint16Array; start: number; rings: number[]; hers: boolean }
export interface State { p: number; n: 0 | 1 | 2; g: Uint16Array; won: boolean; item: boolean }

/** What happened in a move, for the drawing and the sound. */
export interface Moved {
  kind: 'step' | 'hic'; dir: Dir; from: number; to: number;
  via: number[];                                   // bins that threw him on
  pushed?: { from: number; to: number; fell: boolean };
  cones: [number, number][];                       // every cone, from and to; the same if it could not
  house?: [number, number];
  drank?: boolean; item?: boolean; rubbed?: number; won?: boolean; opened?: boolean; shut?: boolean;
}
/** Why nothing happened. */
export type Refusal = 'edge' | 'hedge' | 'gap' | 'blocked' | 'locked' | 'roof';

const CODE: Record<string, number> = {
  ' ': 0, '.': FLOOR, 'S': FLOOR, 's': FLOOR | RUB, '#': HEDGE, 'D': FLOOR | DOOR, 'b': FLOOR | BIN, 'B': FLOOR | RING | BIN, 'c': FLOOR | CONE, 'C': FLOOR | RING | CONE,
  'o': FLOOR | RING, 'w': FLOOR | WATER, '~': FLOOR | RUB, 'i': FLOOR | ITEM, 'I': FLOOR | RUB | ITEM, 'h': FLOOR | HOUSE, 'q': FLOOR | RING | ITEM,
};
/** Rows of letters. A ring of nothing is laid round it, so that a bin can be pushed off any edge. */
export function parse(id: string, rows: readonly string[], hers = false): Level {
  const w = Math.max(...rows.map((r) => r.length)) + 2, h = rows.length + 2, cells = new Uint16Array(w * h), rings: number[] = []; let start = -1;
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const i = (y + 1) * w + x + 1, c = CODE[ch]; if (c === undefined) throw new Error(`${id}: what is "${ch}"?`);
    cells[i] = c; if (ch === 'S' || ch === 's') start = i; if (c & RING) rings.push(i);
  }));
  if (start < 0) throw new Error(`${id}: he is not on it`);
  return { id, w, h, cells, start, rings, hers };
}
export const begin = (l: Level): State => ({ p: l.start, n: 0, g: l.cells.slice(), won: false, item: false });
export const isOpen = (l: Level, g: Uint16Array): boolean => { for (const r of l.rings) if (!(g[r]! & (BIN | CONE))) return false; return true; };

/** The square `k` further on, or -1 beyond the edge of the page. */
export function ahead(l: Level, p: number, d: Dir, k = 1): number {
  const x = (p % l.w) + DX[d]! * k, y = Math.floor(p / l.w) + DY[d]! * k; return x < 0 || y < 0 || x >= l.w || y >= l.h ? -1 : y * l.w + x;
}

/** One move. Gives the next state and fills `out`, or says why not. Never changes `s`. */
export function move(l: Level, s: State, d: Dir, out?: Moved): State | Refusal {
  if (s.won) return 'blocked';
  return s.n === 2 ? hic(l, s, d, out) : step(l, s, d, out);
}
function arrive(l: Level, s: State, to: number, n: 0 | 1 | 2, g: Uint16Array, out?: Moved): State {
  let item = s.item, count = n;
  if (g[s.p]! & RUB) { g[s.p] = 0; if (out) out.rubbed = s.p; }
  if (g[to]! & WATER) { g[to]! &= ~WATER; count = 0; if (out) out.drank = true; }
  if (g[to]! & ITEM) { g[to]! &= ~ITEM; item = true; if (out) out.item = true; }
  if (out && l.rings.length) { const was = isOpen(l, s.g), is = isOpen(l, g); out.opened = is && !was; out.shut = was && !is; }
  return { p: to, n: count, g, won: false, item };
}
function step(l: Level, s: State, d: Dir, out?: Moved): State | Refusal {
  const to = ahead(l, s.p, d); if (to < 0) return 'edge';
  const c = s.g[to]!; if (c & HEDGE) return 'hedge'; if (!(c & FLOOR)) return 'gap'; if (c & CONE) return 'blocked';
  if (out) { out.kind = 'step'; out.dir = d; out.from = s.p; out.to = to; }
  if (c & (HOUSE | DOOR)) { if (l.hers) return 'roof'; if (c & DOOR && !isOpen(l, s.g)) return 'locked'; if (out) out.won = true; return { p: to, n: 0, g: s.g, won: true, item: s.item }; }
  const g = s.g.slice();
  if (c & BIN) {
    const on = ahead(l, to, d); if (on < 0) return 'edge'; const o = g[on]!; if (o & (HEDGE | BODY | DOOR)) return 'blocked';
    g[to]! &= ~BIN; const fell = !(o & FLOOR); if (fell) g[on] = FLOOR | LID; else g[on]! |= BIN; if (out) out.pushed = { from: to, to: on, fell };
  }
  return arrive(l, s, to, (s.n + 1) as 1 | 2, g, out);
}
function hic(l: Level, s: State, d: Dir, out?: Moved): State | Refusal {
  let at = s.p, to = -1;
  for (;;) { // a bin throws him on
    const over = ahead(l, at, d); if (over < 0) return 'edge'; if (s.g[over]! & HEDGE) return 'hedge';
    to = ahead(l, at, d, 2); if (to < 0) return 'edge'; const c = s.g[to]!; if (c & HEDGE) return 'hedge'; if (!(c & FLOOR)) return 'gap';
    if (!(c & BIN)) break; at = to; if (out) out.via.push(to);
  }
  const g = s.g.slice();
  if (out) { out.kind = 'hic'; out.dir = d; out.from = s.p; out.to = to; }
  if (g[to]! & DOOR) { if (!l.hers) return 'roof'; if (!isOpen(l, s.g)) return 'locked'; if (out) out.won = true; return { p: to, n: 0, g: s.g, won: true, item: s.item }; }
  // everybody hears it. Cones catch it and hop the way he goes; whoever is in front goes first
  const cones: number[] = []; let house = -1; for (let i = 0; i < g.length; i++) { if (g[i]! & CONE) cones.push(i); if (g[i]! & HOUSE) house = i; }
  if (cones.length) {
    if (d === 1 || d === 2) cones.reverse();
    for (const c of cones) { const q = ahead(l, c, d); const can = q >= 0 && q !== to && (g[q]! & FLOOR) !== 0 && !(g[q]! & (HEDGE | BODY | DOOR)); if (can) { g[c]! &= ~CONE; g[q]! |= CONE; } out?.cones.push([c, can ? q : c]); }
  }
  // she runs to where he was
  if (house >= 0) { const q = ahead(l, house, ((d + 2) % 4) as Dir); const can = q >= 0 && q !== to && (g[q]! & FLOOR) !== 0 && !(g[q]! & (HEDGE | BODY | DOOR)); if (can) { g[house]! &= ~HOUSE; g[q]! |= HOUSE; } if (out) out.house = [house, can ? q : house]; }
  if (g[to]! & BODY) return g[to]! & HOUSE ? 'roof' : 'blocked';
  return arrive(l, s, to, 0, g, out);
}
export const blank = (): Moved => ({ kind: 'step', dir: 0, from: 0, to: 0, via: [], cones: [] });
export const keyOf = (s: State): string => String.fromCharCode(s.p, s.n, s.item ? 1 : 0, ...s.g);
