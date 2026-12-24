import { describe, expect, it } from 'vitest';
import * as R from '../src/party/rules';
import { GUEST, THING } from '../src/party/words';
import { play } from '../tools/party-bots';

/** A room from a drawing. H is Hik, . is empty, letters are guests. */
const WHO: Record<string, R.Kind> = { n: 'plain', g: 'granny', b: 'big', s: 'skid', t: 'trumpet', w: 'twin', c: 'cat', d: 'baby', p: 'prof', q: 'waiter', o: 'social', i: 'giggler' };
function draw(rows: string[], things: R.Thing[] = []): { n: R.Night; r: R.Room } {
  const w = rows[0]!.length, h = rows.length, n: R.Night = { room: 1, list: [], things, mult0: 0 }, r: R.Room = { w, h, hik: 0, at: new Array<number>(w * h).fill(-1), guests: [], swipes: 9, beat: 0, score: 0, goal: 9999, served: 0 };
  rows.join('').split('').forEach((ch, cell) => { if (ch === 'H') r.hik = cell; else if (WHO[ch]) { n.list.push(R.named(WHO[ch])); r.at[cell] = r.guests.length; r.guests.push({ name: n.list.length - 1, kind: WHO[ch], hits: 0, cell, pops: 0 }); } }); return { n, r };
}
const pops = (e: R.Ev[]): number => e.filter((x) => x.t === 'pop').length;

describe('hiccup party', () => {
  it('Hik runs until he bumps, and that is one hiccup', () => { const { n, r } = draw(['H..n']); R.swipe(n, r, 0); expect(r.hik).toBe(2); expect(r.guests[0]!.hits).toBe(1); });
  it('two hiccups and a neighbour goes, shoving the one beside him', () => { const { n, r } = draw(['Hnn.']); R.swipe(n, r, 0); expect(pops(R.swipe(n, r, 0))).toBe(1); expect(r.guests[1]).toMatchObject({ cell: 3, hits: 1 }); expect(r.score).toBe(1); });
  it('the third swipe is his own', () => { const { n, r } = draw(['...', 'nH.', '...', '...', '...']); R.swipe(n, r, 2); expect(R.swipe(n, r, 0).some((e) => e.t === 'hik')).toBe(false); expect(R.swipe(n, r, 2).some((e) => e.t === 'hik')).toBe(true); });
  it('each one in a chain is worth more, and an empty room doubles it', () => { const { n, r } = draw(['Hggg']); R.swipe(n, r, 0); expect(r.score).toBe((2 + 4 + 6) * 2); });
  it('a cat never leaves, and nobody shoves Big Bo', () => { const { n, r } = draw(['Hcb.']); for (let i = 0; i < 6; i++) R.swipe(n, r, 0); expect(r.guests[0]!.cell).toBeGreaterThanOrEqual(0); expect([2, -1]).toContain(r.guests[1]!.cell); });
  it('a trumpet is heard across the room', () => { const { n, r } = draw(['Ht...n']); R.swipe(n, r, 0); R.swipe(n, r, 0); expect(r.guests[1]!.hits).toBe(1); });
  it('the same seed is the same night', () => { expect(play(5, 'human').n).toEqual(play(5, 'human').n); });
  it('never two in one square, never a chain that does not end', () => {
    for (let s = 1; s < 400; s++) { const x = R.rng(s), n = R.newNight(); for (let k = 0; k < s % 26; k++) R.take(n, R.offers(n, x)[Math.floor(x() * 3)]!); const r = R.openRoom(n, x);
      while (!R.won(r) && !R.lost(r)) { const d = Math.floor(x() * 4) as R.Dir; if (!R.canGo(r, d)) continue; expect(pops(R.swipe(n, r, d))).toBeLessThan(200); const seen = new Set([r.hik]); r.guests.forEach((g, i) => { if (g.cell < 0) return; expect(seen.has(g.cell)).toBe(false); seen.add(g.cell); expect(r.at[g.cell]).toBe(i); }); expect(r.at.filter((q) => q >= 0).length).toBe(seen.size - 1); } }
  });
  it('thinking beats greed, and greed beats mashing', () => { const far = (k: 'mash' | 'greedy' | 'human'): number => { let t = 0; for (let i = 0; i < 80; i++) t += play(i * 11 + 3, k).room; return t / 80; }; const a = far('mash'), b = far('greedy'), c = far('human'); expect(b).toBeGreaterThan(a + 1.5); expect(c).toBeGreaterThan(b + 1.5); });
  it('everybody has a name and a line', () => { for (const k of R.KINDS) expect(GUEST[k][1].length).toBeGreaterThan(9); for (const t of R.THINGS) expect(THING[t][1].length).toBeGreaterThan(9); });
});
