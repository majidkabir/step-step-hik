import { beforeAll, describe, expect, it } from 'vitest';
import { LINES, SLIPS, type T, UI } from '../src/content/story';
import { FALLBACK, GLYPHS } from '../src/hik/art/glyphs';
import { fresh, read } from '../src/app/saves';
let fa: typeof import('../src/hik/art/persian'); beforeAll(async () => { fa = await import('../src/hik/art/persian'); });
const all: [string, T][] = [...Object.entries(LINES), ...Object.entries(UI), ...SLIPS.flatMap((c, i) => c.map((s, j): [string, T] => [`slip ${i + 1}.${j + 1}`, s.t]))];
describe('words', () => {
  it('are there in all three languages', () => { for (const [k, t] of all) for (const s of t) expect(s.trim(), k).not.toBe(''); });
  it('use only letters that he can write', () => { for (const [k, t] of all) { if (k === 'a11y') continue; for (const s of t.slice(0, 2)) for (const c of s.replace(/\{\w+\}/g, '')) if (!/\s/.test(c)) expect(GLYPHS[c] ?? GLYPHS[FALLBACK[c] ?? ''], `${k}: "${c}"`).toBeDefined(); for (const c of t[2].replace(/\{\w+\}/g, '')) if (!/\s/.test(c) && c !== '\u200c') expect(fa.isPersian(c) || c in fa.SIGNS || c in GLYPHS || FALLBACK[c] !== undefined, `${k}: "${c}" ${c.codePointAt(0)!.toString(16)}`).toBe(true); } });
  it('fill in the same numbers', () => { for (const [k, t] of all) { const v = (s: string): string => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join(); expect(v(t[1]), k).toBe(v(t[0])); expect(v(t[2]), k).toBe(v(t[0])); } });
  it('nobody shouts except the cones, and she, once', () => { for (const [k, t] of all) if (t[0].includes('!')) expect(['slip 3.2', 'slip 5.1', 'slip 6.6']).toContain(k); });
});
describe('the save', () => {
  it('reads what it wrote', () => { const s = fresh(); s.solved['1.1'] = 2; s.items = ['cup']; s.at = [2, 3]; s.lang = 'fa'; expect(read(JSON.stringify(s))).toEqual(s); });
  it('survives nonsense', () => { for (const t of [null, '', '{', '[]', '7', '{"v":2}', '{"v":1,"solved":[1],"items":{},"at":["a"],"lang":"xx"}']) { const s = read(t); expect(s.at).toEqual([0, 0]); expect(s.sound).toBe(true); expect(s.lang).toBeUndefined(); } });
});
