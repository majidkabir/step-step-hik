/** Robots that drop friends into the box. They tell how long a round is and whether care pays, and nothing about fun. */
import { Box, H, HIK, SIZE, sizeOf, W } from '../src/pile/box';
export const rng = (seed: number) => { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export type How = 'mash' | 'match' | 'care';
/** Where would it come to rest if it went straight down? */
function lands(b: Box, x: number, r: number): { y: number; on: number } { let y = H - r, on = -1; for (const o of b.balls) { const dx = Math.abs(o.x - x), m = o.r + r; if (dx < m) { const q = o.y - Math.sqrt(m * m - dx * dx); if (q < y) { y = q; on = o.k; } } } return { y, on }; }
export function aim(b: Box, how: How, x: () => number): number {
  if (how === 'mash') return x() * W; const k = b.next, r = sizeOf(k); let best = W / 2, bv = -1e9;
  for (let i = 0; i <= 26; i++) { const X = b.clamp((W * i) / 26), l = lands(b, X, r); let v = l.y / H * 3; if (l.on === k || (k > HIK && l.on >= 0)) v += 6 + (k > HIK ? l.on : 0); else if (how === 'care') { if (l.on >= 0 && l.on < k) v -= 1.6; if (l.on === k + 1) v += 1.3; v += (k / SIZE.length) * (X / W) * 2.2; } v += x() * 0.3; if (v > bv) { bv = v; best = X; } } return best;
}
export function round(seed: number, how: How, limit = 1500, set?: (b: Box) => void) {
  const x = rng(seed), b = new Box(rng(seed + 1)); set?.(b); let t = 0, wait = 0, houses = 0, helpers = 0, joins = 0, outs = 0, hold = -1; const pace = how === 'mash' ? 0.75 : 1.1;
  while (!b.over && t < limit) { t += 1 / 60; wait -= 1 / 60; b.tick(1 / 60); for (const e of b.ev) { if (e.t === 'left') houses++; if (e.t === 'toot' || e.t === 'tray') helpers++; if (e.t === 'join') joins++; if (e.t === 'out') outs++; } b.ev.length = 0;
    if (hold > 0) { hold -= 1 / 60; if (hold <= 0) b.letGo(); continue; }
    if (wait <= 0 && b.cool <= 0 && !b.busy) { const crowded = b.balls.reduce((s, o) => Math.min(s, o.y - o.r), H) < H * 0.22; if (how === 'care' && b.air >= (crowded ? 3 : 6)) { hold = crowded ? 0.06 : 0.35; b.hold(0); wait = 0.9; continue; } b.drop(aim(b, how, x)); wait = pace * (0.8 + x() * 0.4); } }
  return { t, score: b.score, drops: b.drops, houses, helpers, joins, outs, top: b.top, why: b.over ? (b.lives <= 0 ? 'out' : 'full') : 'still going' };
}
