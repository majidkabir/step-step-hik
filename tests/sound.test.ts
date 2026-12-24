import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bake } from '../src/hik/audio/bake';
const text = readFileSync('src/audio/index.ts', 'utf8') + readFileSync('src/app/game.ts', 'utf8');
const names = new Set([...text.matchAll(/'((?:kit|hic|lid|bell|end|inst):[\w:]+)'/g)].map((m) => m[1]!).filter((n) => n !== 'kit:p'));
for (const m of text.matchAll(/const QUIET = (\[\[.*\]\]);/g)) for (const w of m[1]!.matchAll(/'(\w+)'/g)) names.add(`kit:${w[1]}`);
for (const m of text.matchAll(/const HICS = \[(.*)\];/g)) for (const w of m[1]!.matchAll(/'(\w+)'/g)) names.add(`hic:${w[1]}`);
for (const w of ['hHmm', 'mumble', 'preben', 'cones', 'hEvening']) names.add(`kit:${w}`);
describe('every sound', () => { for (const n of names) it(n, () => { const { data, sr } = bake(n); expect(data.length).toBeGreaterThan(sr * 0.01); expect(data.every(Number.isFinite)).toBe(true); expect(data.some((v) => Math.abs(v) > 0.01)).toBe(true); }); });
