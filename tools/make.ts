// Looks for pages worth solving. Random paving, then thousands of small changes, keeping what makes it a better puzzle.
//   node tools/run.mjs tools/make.ts <recipe> <seconds> <seed> [out.jsonl]
import { appendFileSync } from 'node:fs';
import { begin, BIN, blank, CONE, type Dir, HEDGE, type Level, move, parse } from '../src/core/rules';
import { solve } from '../src/core/solve';

interface Recipe { w: [number, number]; h: [number, number]; put: Record<string, [number, number]>; floor: number; hers?: boolean; min: number; max: number; need: string[] }
const R: Record<string, Recipe> = {
  street: { w: [4, 6], h: [4, 6], floor: 0.6, put: { '#': [0, 6] }, min: 7, max: 17, need: [] },
  bins: { w: [4, 6], h: [4, 7], floor: 0.62, put: { b: [1, 3], o: [0, 2], '#': [0, 4] }, min: 9, max: 24, need: ['push'] },
  water: { w: [4, 6], h: [4, 7], floor: 0.6, put: { w: [1, 2], b: [0, 2], o: [0, 1], '#': [0, 4] }, min: 9, max: 24, need: ['drink'] },
  cones: { w: [4, 6], h: [4, 7], floor: 0.68, put: { c: [1, 3], o: [1, 3], '#': [0, 4] }, min: 9, max: 26, need: ['cone'] },
  party: { w: [5, 6], h: [5, 7], floor: 0.68, put: { c: [1, 2], b: [1, 2], o: [1, 3], w: [0, 1], '#': [0, 4] }, min: 10, max: 28, need: ['cone', 'push'] },
  rub: { w: [4, 6], h: [4, 7], floor: 0.35, put: { '~': [4, 14], b: [0, 1], w: [0, 1], '#': [0, 3] }, min: 9, max: 22, need: ['rub'] },
  rubmore: { w: [5, 6], h: [5, 7], floor: 0.3, put: { '~': [8, 18], c: [0, 2], b: [0, 1], o: [0, 1], w: [0, 1] }, min: 10, max: 26, need: ['rub'] },
  house: { w: [4, 6], h: [4, 7], floor: 0.68, put: { h: [1, 1], '#': [0, 6] }, min: 8, max: 24, need: ['house'] },
  housemore: { w: [5, 6], h: [5, 7], floor: 0.64, put: { h: [1, 1], '#': [0, 4], c: [0, 1], b: [0, 2], w: [0, 1], '~': [0, 6] }, min: 10, max: 28, need: ['house'] },
  hers: { w: [4, 6], h: [4, 7], floor: 0.62, put: { b: [0, 2], c: [0, 2], w: [0, 1], '~': [0, 6], o: [0, 1], '#': [0, 4] }, min: 9, max: 26, need: [], hers: true },
};
const [name = 'street', secs = '20', seed0 = '1', file] = process.argv.slice(2), rec = R[name]!; if (!rec) throw new Error('no such recipe');
let s = Number(seed0) * 7919 + 13; const rnd = (): number => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a: number, b: number): number => a + Math.floor(rnd() * (b - a + 1)), pick = <T>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;
type G = string[][];
const text = (g: G): string[] => g.map((r) => r.join(''));
const count = (g: G, c: string): number => g.reduce((n, r) => n + r.filter((k) => k === c).length, 0);
function fresh(): G {
  const w = int(...rec.w), h = int(...rec.h), g: G = Array.from({ length: h }, () => Array.from({ length: w }, () => (rnd() < rec.floor ? '.' : ' ')));
  const put = (c: string): void => { for (let i = 0; i < 40; i++) { const y = int(0, h - 1), x = int(0, w - 1); if (g[y]![x] === '.' || g[y]![x] === ' ') { g[y]![x] = c; return; } } };
  put('S'); if (!rec.put['h']) put('D'); for (const [c, [a, b]] of Object.entries(rec.put)) for (let n = int(a, b); n > 0; n--) put(c); return g;
}
export interface Score { v: number; L: number; hics: number; away: number; states: number; ways: number; moves: Dir[] }
const legal = (g: G): boolean => { for (const [c, [a, b]] of Object.entries(rec.put)) { const n = count(g, c); if (n < a || n > b) return false; } const o = count(g, 'o'); return o <= count(g, 'b') + count(g, 'c'); };
function rate(g: G): Score | null {
  if (!legal(g)) return null; const l: Level = parse('?', text(g), rec.hers), f = solve(l, begin(l), false, 6000); if (!f.moves) return null; const m = f.moves; if (m.length < 4) return null;
  let st = begin(l), hics = 0, away = 0, push = 0, coneMoves = 0, drink = 0, rub = 0, house = 0, via = 0, over = 0, again = 0, bends = 0; const been = new Set<number>([st.p]); let goal = l.cells.findIndex((c) => (c & 4) || (c & 512)); const dist = (p: number): number => Math.abs((p % l.w) - (goal % l.w)) + Math.abs(Math.floor(p / l.w) - Math.floor(goal / l.w));
  let last = -1, wiggle = 0; for (const d of m) { const e = blank(), t = move(l, st, d, e); if (typeof t === 'string') return null; if (e.house) goal = e.house[1]; if (dist(t.p) > dist(st.p)) away++; if (e.kind === 'hic') { hics++; const mid = Math.round((e.from + e.to) / 2); if (!(st.g[mid]! & 1) || st.g[mid]! & (BIN | CONE | 512 | 4)) over++; } via += e.via.length; if (e.pushed) push += e.pushed.fell ? 1.5 : 1; coneMoves += e.cones.filter(([a, b]) => a !== b).length ? 1 : 0; if (e.drank) drink++; if (e.rubbed !== undefined) rub++; if (e.house && e.house[0] !== e.house[1]) house++; if (been.has(t.p)) again++; been.add(t.p); if (last >= 0 && last !== d) bends++; if (last >= 0 && (last ^ d) === 2) wiggle++; last = d; st = t; }
  const has: Record<string, number> = { push, cone: coneMoves, drink, rub, house }; for (const n of rec.need) if (!has[n]) return null;
  const floor = l.cells.reduce((n, c) => n + (c & 1), 0), hedge = l.cells.reduce((n, c) => n + (c & HEDGE ? 1 : 0), 0);
  const v = Math.min(m.length, rec.max) + away * 1.3 + over * 1.2 + push * 1.6 + via * 2.5 + Math.min(coneMoves, 6) * 0.5 + drink * 2.5 + again * 0.5 + bends * 0.25 + Math.min(house, 5) * 0.6 + Math.min(11, Math.log2(f.states)) - Math.log2(f.ways) * 1.6 - floor * 0.22 - hedge * 0.5 - Math.max(0, wiggle - 2) * 0.9 - Math.max(0, m.length - rec.max) * 3;
  return { v, L: m.length, hics, away, states: f.states, ways: f.ways, moves: m };
}
const pal = ['.', '.', '.', ' ', ' ', ...Object.keys(rec.put)];
function change(g: G): G {
  const q = g.map((r) => r.slice()), h = q.length, w = q[0]!.length, one = (): [number, number] => [int(0, h - 1), int(0, w - 1)];
  for (let n = rnd() < 0.6 ? 1 : 2; n > 0; n--) { const [y, x] = one(); if (rnd() < 0.35) { const [b, a] = one(), t = q[y]![x]!; q[y]![x] = q[b]![a]!; q[b]![a] = t; } else if (!'SDh'.includes(q[y]![x]!)) { const c = pick(pal); q[y]![x] = c === 'h' ? '.' : c; } }
  return q;
}
function tidy(g: G, sc: Score): [G, Score] { // leave out whatever nobody needs
  let best = g, b = sc; for (let turn = 0; turn < 2; turn++) for (let y = 0; y < best.length; y++) for (let x = 0; x < best[0]!.length; x++) { const c = best[y]![x]!; if (c === ' ' || 'SDh'.includes(c)) continue; for (const r of c === '.' ? [' '] : [' ', '.']) { const q = best.map((k) => k.slice()); q[y]![x] = r; const n = rate(q); if (n && n.L >= b.L && n.v > b.v) { best = q; b = n; break; } } }
  return [best, b];
}
const crop = (g: G): string[] => { let t = text(g); while (t.length && !t[0]!.trim()) t = t.slice(1); while (t.length && !t.at(-1)!.trim()) t = t.slice(0, -1); const lo = Math.min(...t.filter((r) => r.trim()).map((r) => r.search(/\S/))); return t.map((r) => r.slice(lo).trimEnd()); };
const end = Date.now() + Number(secs) * 1000, found = new Map<string, { rows: string[]; sc: Score }>();
while (Date.now() < end) {
  let g = fresh(), sc = rate(g); for (let i = 0; i < 250 && !sc; i++) { g = i % 40 ? change(g) : fresh(); sc = rate(g); } if (!sc) continue;
  let heat = 1.5, still = 0; let top = g, topS = sc; const target = rnd() < 0.5 ? 1e9 : int(rec.min, rec.max); // half of them stop at a length of their own, or everything would be long
  for (let i = 0; i < 1000 && still < 260 && Date.now() < end; i++) { const q = change(g), n = rate(q); heat *= 0.997; if (n && n.L <= target && (n.v >= sc.v || rnd() < Math.exp((n.v - sc.v) / heat))) { g = q; sc = n; if (n.v > topS.v) { top = q; topS = n; still = 0; } } still++; }
  [top, topS] = tidy(top, topS); if (topS.L < rec.min || topS.v < topS.L * 0.8) continue; const rows = crop(top); found.set(rows.join('/'), { rows, sc: topS });
}
const all = [...found.values()].sort((a, b) => b.sc.v - a.sc.v);
for (const f of all) { if (file) appendFileSync(file, JSON.stringify({ rows: f.rows, v: +f.sc.v.toFixed(1), L: f.sc.L, hics: f.sc.hics, away: f.sc.away, states: f.sc.states, ways: f.sc.ways, moves: f.sc.moves.map((d) => 'URDL'[d]).join(''), recipe: name }) + '\n'); }
console.log(name, seed0, all.length, all.slice(0, 3).map((f) => `\nv${f.sc.v.toFixed(1)} L${f.sc.L} states${f.sc.states} ways${f.sc.ways} ${f.sc.moves.map((d) => 'URDL'[d]).join('')}\n${f.rows.join('\n')}`).join('\n'));
