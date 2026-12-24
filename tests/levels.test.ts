import { describe, expect, it } from 'vitest';
import { DROPPED } from '../src/art/things';
import { CHAPTERS } from '../src/content/levels';
import { SLIPS } from '../src/content/story';
import { begin, move, parse } from '../src/core/rules';
import { solve } from '../src/core/solve';
const LAST = '5.10';
describe('every page', () => {
  it('there is something written after each', () => { CHAPTERS.forEach((c, i) => expect(SLIPS[i]!.length).toBeGreaterThanOrEqual(i === 4 ? c.length - 1 : c.length)); });
  CHAPTERS.forEach((pages, c) => pages.forEach((pg, i) => { const id = `${c + 1}.${i + 1}`;
    it(`${id} can be done${pg.item ? ', and with what she dropped' : ''}`, () => {
      const l = parse(id, pg.rows, c === 5), f = solve(l); if (id === LAST) { expect(f.moves).toBeUndefined(); return; } expect(f.moves).toBeDefined(); let s = begin(l); for (const d of f.moves!) { const t = move(l, s, d); expect(typeof t).not.toBe('string'); s = t as typeof s; } expect(s.won).toBe(true);
      if (pg.item) { const g = solve(l, begin(l), true); expect(g.moves).toBeDefined(); expect(g.moves!.length).toBeGreaterThan(f.moves!.length); }
      expect(Math.max(...pg.rows.map((r) => r.length))).toBeLessThanOrEqual(7); expect(pg.rows.length).toBeLessThanOrEqual(8);
    }); }));
  it('each thing is dropped exactly once', () => { const all = CHAPTERS.flat().map((p) => p.item).filter(Boolean); expect(new Set(all).size).toBe(all.length); expect(all.length).toBe(DROPPED.length); });
  it('no page comes twice', () => { const all = CHAPTERS.flat().map((p) => p.rows.join('/')); expect(new Set(all).size).toBe(all.length); });
});
