import { describe, expect, it } from 'vitest';
import { begin, BIN, blank, CONE, type Dir, HOUSE, isOpen, LID, move, type Moved, parse, type State } from '../src/core/rules';
const at = (rows: string[], hers = false) => parse('t', rows, hers);
function play(rows: string[], moves: string, hers = false): { s: State; m: Moved; why?: string; l: ReturnType<typeof at> } { const l = at(rows, hers); let s = begin(l), m = blank(); for (const c of moves) { m = blank(); const t = move(l, s, 'URDL'.indexOf(c) as Dir, m); if (typeof t === 'string') return { s, m, why: t, l }; s = t; } return { s, m, l }; }
const cell = (l: { w: number }, x: number, y: number): number => (y + 1) * l.w + x + 1;

describe('two steps and a hiccup', () => {
  it('goes one, one, two', () => { const { s, l, m } = play(['S....'], 'RRR'); expect(s.p).toBe(cell(l, 4, 0)); expect(s.n).toBe(0); expect(m.kind).toBe('hic'); });
  it('goes over a hole, a bin, a cone and a closed door, but not over a hedge', () => { expect(play(['S.. .'], 'RRR').why).toBeUndefined(); expect(play(['S..#.'], 'RRR').why).toBe('hedge'); expect(play(['S..c.'], 'RRR').why).toBeUndefined(); expect(play(['S...c'], 'RRR').why).toBe('blocked'); expect(play(['S..D.'], 'RRR').why).toBeUndefined(); });
  it('never comes down in a hole', () => { expect(play(['S.. '], 'RRR').why).toBe('gap'); });
  it('a refused move costs nothing', () => { const l = at(['S.']), s = begin(l), g = s.g.slice(); expect(move(l, s, 0)).toBe('gap'); expect(s.g).toEqual(g); expect(s.n).toBe(0); });
  it('a door wants a step', () => { expect(play(['S.D'], 'RR').s.won).toBe(true); expect(play(['S...D'], 'RRR').why).toBe('roof'); });
});
describe('things', () => {
  it('a bin rolls one square, and fills a hole', () => { const a = play(['Sb..'], 'R'); expect(a.s.g[cell(a.l, 2, 0)]! & BIN).toBeTruthy(); const b = play(['Sb .'], 'R'); expect(b.m.pushed!.fell).toBe(true); expect(b.s.g[cell(b.l, 2, 0)]! & LID).toBeTruthy(); expect(play(['Sbb.'], 'R').why).toBe('blocked'); });
  it('a bin throws him on, twice if need be', () => { const a = play(['S.. b ..'], 'RRR'); expect(a.s.p).toBe(cell(a.l, 6, 0)); expect(a.m.via).toHaveLength(1); const b = play(['S.. b b ..'], 'RRR'); expect(b.m.via).toHaveLength(2); expect(b.s.p).toBe(cell(b.l, 8, 0)); });
  it('the door is shut until every ring has somebody in it', () => { const a = play(['SbD', ' o'], ''); expect(isOpen(a.l, a.s.g)).toBe(false); expect(play(['SD', 'bo'], 'R').why).toBe('locked'); const b = play(['S.', 'b', 'o', '.'], 'D'); expect(isOpen(b.l, b.s.g)).toBe(true); });
  it('water starts the count again', () => { expect(play(['S.w..'], 'RR').s.n).toBe(0); expect(play(['S.w..'], 'RRR').m.kind).toBe('step'); });
  it('every cone hops the way he goes, the one in front first', () => { const a = play(['S....', 'cc.', 'c'], 'RRR'); expect(a.s.g[cell(a.l, 1, 1)]! & CONE).toBeTruthy(); expect(a.s.g[cell(a.l, 2, 1)]! & CONE).toBeTruthy(); expect(a.s.g[cell(a.l, 0, 2)]! & CONE).toBeTruthy(); });
  it('a cone that hops away makes room for him', () => { const a = play(['S...c.'], 'RRR'); expect(a.why).toBeUndefined(); expect(a.s.p).toBe(cell(a.l, 4, 0)); });
  it('a pencil square is gone when he has left it', () => { const a = play(['S~.'], 'RR'); expect(a.s.g[cell(a.l, 1, 0)]).toBe(0); expect(a.m.rubbed).toBe(cell(a.l, 1, 0)); });
  it('she runs the other way', () => { const a = play(['S....', '  .h.'], 'RRR'); expect(a.s.g[cell(a.l, 2, 1)]! & HOUSE).toBeTruthy(); });
  it('she is home too, and he can walk in from any side', () => { expect(play(['Sh'], 'R').s.won).toBe(true); });
  it('a house comes down on its place, and only on a hiccup', () => { expect(play(['S...D'], 'RRR', true).s.won).toBe(true); expect(play(['SD'], 'R', true).why).toBe('roof'); });
});
