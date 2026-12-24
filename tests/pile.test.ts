import { beforeAll, describe, expect, it } from 'vitest';
import { Box, type Ev, H, HIK, HELPERS, MIME, SIZE, TRUMPET, W, WAITER } from '../src/pile/box';
import { fresh, read } from '../src/pile/saves';
import { FRIENDS, HELP, type T, UI } from '../src/pile/words';
import { FALLBACK, GLYPHS } from '../src/hik/art/glyphs';
import { rng, round } from '../tools/pile-bots';
let fa: typeof import('../src/hik/art/persian'); beforeAll(async () => { fa = await import('../src/hik/art/persian'); });
const run = (b: Box, s: number): Ev[] => { const all: Ev[] = []; for (let i = 0; i < s * 60; i++) { b.tick(1 / 60); all.push(...b.ev); b.ev.length = 0; } return all; };
const box = (...l: [number, number, number][]): Box => { const b = new Box(rng(3)); for (const [x, y, k] of l) b.add(x, y, k); return b; };

describe('the box', () => {
  it('two of a kind become the next one', () => { const b = box([100, 430, 0], [128, 430, 0]), e = run(b, 1); expect(b.balls.map((q) => q.k)).toEqual([1]); expect(e.find((q) => q.t === 'join')).toMatchObject({ k: 1, gain: 1, run: 1 }); expect(b.score).toBe(1); });
  it('one join that sets off another is worth more', () => { const b = box([100, 431, 0], [128, 431, 0], [114, 290, 1]); const e = run(b, 1.5).filter((q) => q.t === 'join'); expect(e.length).toBe(2); expect(b.score).toBe(1 + 3 * 2); });
  it('everybody stays inside and nobody sinks', () => { const b = new Box(rng(9)); for (let i = 0; i < 60 && !b.over; i++) { b.drop((i * 61) % W); run(b, 0.7); } for (const q of b.balls) { expect(q.y).toBeLessThan(H - q.r + 3); expect(Number.isFinite(q.x)).toBe(true); } });
  it('the air has to come out: a small hiccup leaves most of it', () => { const b = box([60, 420, 3]); b.air = 8; b.hold(0); run(b, 0.05); b.letGo(); expect(b.air).toBe(6); b.hold(0); const e = run(b, 1); b.letGo(); expect(b.air).toBe(0); e.push(...run(b, 0.1)); const p = e.filter((q) => q.t === 'hic').map((q) => q.power); expect(p.length).toBe(2); expect(p[1]).toBeGreaterThan(p[0]! + 0.3); });
  it('without air nothing happens', () => { const b = box([60, 420, 3]); b.air = 1; b.hold(0); run(b, 0.2); b.letGo(); expect(run(b, 0.1).some((q) => q.t === 'hic')).toBe(false); expect(b.air).toBe(1); });
  it('goes by itself when it is full, and when it is held too long', () => { const a = box([60, 420, 3]); a.air = a.full; expect(run(a, 1).find((q) => q.t === 'hic')).toMatchObject({ own: true, power: 1 }); const c = box([60, 420, 3]); c.air = 5; c.hold(0); expect(run(c, 2).find((q) => q.t === 'hic')).toMatchObject({ own: true }); expect(c.held).toBe(-1); });
  it('leaning throws them that way', () => { const to = (lean: number): number => { const b = box([80, 420, 3], [170, 425, 2], [250, 430, 1]); b.air = 10; b.hold(lean); run(b, 0.8); b.letGo(); run(b, 0.35); return b.balls.reduce((s, q) => s + q.x, 0) / 3; }; expect(to(1)).toBeGreaterThan(to(-1) + 60); });
  it('three out and it is over', () => { const b = box([200, 420, 4]); for (let i = 0; i < 3; i++) { b.add(-60, 100, 0); run(b, 0.1); } expect(b.over).toBe(true); expect(b.lives).toBe(0); });
  it('too high for too long and it is over', () => { const why = Array.from({ length: 5 }, (_, i) => round(i * 7 + 1, 'mash', 900).why); expect(why).toContain('full'); expect(why).not.toContain('still going'); });
  it('two Hiks: she comes, everybody goes home and the next night begins', () => { const b = box([94, 352, HIK], [250, 352, HIK], [60, 100, 3], [200, 90, 1]); const e = run(b, 6); expect(e.filter((q) => q.t === 'enters').length).toBe(2); expect(e.some((q) => q.t === 'left')).toBe(true); expect(b.night).toBe(2); expect(b.balls).toEqual([]); expect(b.busy).toBe(false); expect(b.full).toBe(9); });
  it('the three who help', () => {
    const m = box([100, 390, 4]); m.add(100, 300, MIME); run(m, 1); expect(m.balls.map((q) => q.k)).toEqual([5]);
    const w = box([60, 430, 0], [140, 430, 1], [250, 400, 4]); w.add(200, 300, WAITER); const e = run(w, 2.5); expect(w.balls.map((q) => q.k)).toEqual([4]); expect(e.find((q) => q.t === 'tray')).toMatchObject({ gain: 20 });
    const t = box([60, 420, 2], [180, 420, 3]); t.add(120, 380, TRUMPET); expect(run(t, 2).some((q) => q.t === 'toot')).toBe(true); expect(t.balls.every((q) => q.k < MIME)).toBe(true);
  });
  it('can be put away and taken out again', () => { const b = new Box(rng(4)); for (let i = 0; i < 25; i++) { b.drop((i * 97) % W); run(b, 0.6); } const k = JSON.parse(JSON.stringify(b.keep())), c = Box.from(k, rng(1))!; expect(c.balls.length).toBe(b.balls.length); expect([c.score, c.air, c.next, c.after, c.night]).toEqual([b.score, b.air, b.next, b.after, b.night]); run(c, 1); expect(c.over).toBe(false); });
  it('does not open a broken one', () => { for (const q of [null, {}, 7, { balls: [[1]] }, { ...new Box().keep(), balls: [[1, 2, 99]] }]) expect(Box.from(q)).toBeUndefined(); });
  it('care gets further than luck', () => { const far = (h: 'mash' | 'care'): number => { let t = 0; for (let i = 0; i < 8; i++) t += round(i * 31 + 2, h, 600).t; return t / 8; }; expect(far('care')).toBeGreaterThan(far('mash') * 1.4); });
});
describe('its words and its save', () => {
  const all: T[] = [...FRIENDS, ...Object.values(HELP), ...Object.values(UI)];
  it('can be written in all three languages', () => { for (const t of all) { for (const s of t.slice(0, 2)) for (const c of s.replace(/\{\w+\}/g, '')) if (!/\s/.test(c) && !/[\u0600-\u06ff]/.test(c)) expect(GLYPHS[c] ?? GLYPHS[FALLBACK[c] ?? ''], `"${c}" in ${s}`).toBeDefined(); expect(t[2].trim()).not.toBe(''); const v = (s: string): string => [...s.matchAll(/\{\w+\}/g)].join(); expect(v(t[1])).toBe(v(t[0])); expect(v(t[2])).toBe(v(t[0])); } expect(FRIENDS.length).toBe(SIZE.length); for (const h of HELPERS) expect(HELP[h]).toBeDefined(); void fa; });
  it('survives nonsense', () => { for (const t of [null, '', '{', '[]', 'null', '{"best":"x","top":99,"lang":"xx"}']) { const s = read(t); expect(s.best).toBe(0); expect(s.top).toBeLessThanOrEqual(8); expect(s.lang).toBeUndefined(); } const s = fresh(); s.best = 9; s.lang = 'fa'; expect(read(JSON.stringify(s))).toEqual(s); });
});
