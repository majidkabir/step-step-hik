// What stands on a page, seen a little from above. Local units are centimetres, y down, origin in the middle of the square.
import type { ObstacleView } from '../hik/contract';
import { HC } from '../hik/art/hik';
import { drawText } from '../hik/art/lettering';
import { circle, clamp, hash, moved, type Pen, poly, S, spline } from '../hik/art/pen';
import { drawObstacle, type Env } from '../hik/art/things';
import { BUTTER, type Hue, INK, RED } from './look';

export const F = (p: Pen, s: string, col: string, w: number, x = 0, y = 0, r = 0, k = 1): void => p.shape(moved(S(s), x, y, r, k), col, w);
export const L = (p: Pen, s: string, w: number, col?: string, x = 0, y = 0, r = 0, k = 1): void => p.line(moved(S(s), x, y, r, k), w, col);
export const envOf = (h: Hue, lw: number, t: number, step: number, calm: boolean): Env => ({ lw, t, step, calm, night: 1, hikDx: 0, tr: (k) => k, ink: h.biro ? h.ink : INK, biro: h.biro, pal: h.pal });

/** One paving stone. a, b: half its size. Laid by hand, so none is quite square. */
export function stone(p: Pen, h: Hue, a: number, b: number, seed: number, odd: boolean, lw: number, kind: 'stone' | 'pencil' | 'lid'): void {
  const j = (i: number): number => (hash(seed, i) - 0.5) * 7, q = [[-a + j(1), -b + j(2)], [a + j(3), -b + j(4)], [a + j(5), b + j(6)], [-a + j(7), b + j(8)]] as const;
  const top = spline([[q[0][0] + 7, q[0][1]], [0, -b + j(9) * 0.5], [q[1][0] - 7, q[1][1]], [q[1][0], q[1][1] + 8], [a + j(10) * 0.5, 0], [q[2][0], q[2][1] - 8], [q[2][0] - 8, q[2][1]], [0, b + j(11) * 0.5], [q[3][0] + 8, q[3][1]], [q[3][0], q[3][1] - 8], [-a + j(12) * 0.5, 0], [q[0][0], q[0][1] + 8]], true), D = 13;
  if (kind === 'pencil') { // not inked yet. It will not be there for long
    p.ctx.globalAlpha = h.dark ? 0.22 : 0.55; p.fill(top, '#ffffff'); p.ctx.globalAlpha = 1; const c = h.dark ? '#b9aef0' : h.biro ? '#7d8496' : '#7b7f8c';
    for (const [dx, dy] of [[0, 0], [2.4, -1.8]]) p.line(moved(top, dx!, dy!), lw * 0.62, c, 0.3); p.scrib(moved(top, 0, 0, 0, 0.82), c, lw * 0.42, 15, -0.85, 9); return;
  }
  const sideP = moved(top, 0, D); p.fill(sideP, h.side); p.line(sideP, lw * 0.9, h.edge);
  p.fill(poly([q[3][0], 0, q[2][0], 0, q[2][0], q[2][1] + D - 5, q[3][0], q[3][1] + D - 5]), h.side);
  if (kind === 'lid') { // a bin, right way up, in the hole. It does not mind
    p.shape(top, '#12a5a0', lw); p.line(moved(top, 0, 0, 0, 0.8), lw * 0.7, '#0b6f76'); for (const x of [-15, 15]) { p.shape(circle(x, -6, 9), '#fff', lw * 0.7, p.ink, 0, 0); p.fill(circle(x, -10, 3.6), INK); } L(p, '-9,15 0,19 10,14', lw * 0.9); return;
  }
  p.shape(top, odd ? h.stone2 : h.stone, lw, h.edge);
  if (h.biro) { if (odd) p.scrib(moved(top, 0, 0, 0, 0.86), '#b7c8f3', lw * 0.5, 13, -0.8, 8); } else { p.ctx.globalAlpha = 0.5; p.scrib(moved(top, 0, 0, 0, 0.8), odd ? h.stone : h.stone2, lw * 1.7, 21, -0.95 + j(13) * 0.03, 16); p.ctx.globalAlpha = 1; }
  const n = Math.floor(hash(seed, 20) * 4); if (n) { const x = -a + 14 + hash(seed, 21) * (a * 1.3), y = -b + 12 + hash(seed, 22) * b; p.line({ closed: false, p: [x, y, x + 6, y + 4, x + 9, y + 11, x + 15, y + 13] }, lw * 0.55, h.side); }
  if (hash(seed, 23) < 0.2) { const x = a * 0.5 * (hash(seed, 24) - 0.5), y = b * 0.55; for (const d of [-4, 0, 4]) p.line({ closed: false, p: [x + d, y, x + d * 1.4, y - 6, x + d * 2.2, y - 10] }, lw * 0.6, h.biro ? h.ink : h.hedge); }
}
/** Tall. Nobody goes over it, not even he. */
export function hedge(p: Pen, h: Hue, a: number, seed: number, lw: number, t: number): void {
  const e = lw;
  if (h.look === 3) { // roadworks. A stack of barriers with a lamp on it
    F(p, '-44,30! 44,30! 44,40! -44,40! z', '#0f0b38', e); for (const y of [-68, -34, 0]) { F(p, `-46,${y}! 46,${y - 3}! 46,${y + 26}! -46,${y + 28}! z`, '#fff', e, 0, 0); for (const x of [-34, -4, 26]) p.fill(poly([x, y + 1, x + 14, y, x + 3, y + 26, x - 11, y + 27]), h.hedge); p.line(poly([-46, y, 46, y - 3, 46, y + 26, -46, y + 28]), e, INK); }
    const on = Math.floor(t * 1.3 + seed) % 2 === 0; p.shape(circle(0, -82, 12, 11), on ? '#ffb400' : '#fff3cf', e); if (on) for (let i = 0; i < 5; i++) { const q = -2.7 + i * 0.58; p.line({ closed: false, p: [Math.cos(q) * 18, -82 + Math.sin(q) * 17, Math.cos(q) * 23, -82 + Math.sin(q) * 22, Math.cos(q) * 28, -82 + Math.sin(q) * 27] }, e * 0.9, '#ffb400'); } return;
  }
  const j = (i: number): number => (hash(seed, i) - 0.5) * 9, body = spline([[-a - 3, 36, 1], [-a - 7 + j(1), 4], [-a - 2, -34 + j(2)], [-a + 16, -58 + j(3)], [-12, -66 + j(4)], [14, -60 + j(5)], [a - 14, -62 + j(6)], [a + 4, -36 + j(7)], [a + 7 + j(8), 2], [a + 3, 36, 1]], true);
  if (h.biro) { p.fill(body, '#fff'); p.line(body, e * 0.8); p.amp = 2.6; for (const k of [0, 1, 2]) { const q: number[][] = []; for (let i = 0; i < 26; i++) q.push([(hash(seed, i, k) - 0.5) * a * 1.9, -58 + hash(seed, i, k + 5) * 88]); p.line(spline(q, false), e * 0.55); } p.amp = 0.5; return; } // the pen would not write, so he tried it here
  p.shape(body, h.hedge, e * 1.1, h.look === 5 ? h.hedgeD : INK); p.ctx.globalAlpha = 0.55; p.scrib(moved(body, 0, 4, 0, 0.88), h.hedgeD, e * 1.5, 17, -1.05, 12); p.ctx.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { const x = (hash(seed, i, 7) - 0.5) * a * 1.5, y = -44 + hash(seed, i, 8) * 62; L(p, '-7,3 -2,-4 3,2 8,-3', e * 0.75, h.look === 5 ? h.hedgeD : INK, x, y); }
  const k = hash(seed, 40); if (k < 0.34) for (const d of [-9, 9]) L(p, '-6,-1 0,3 6,-1', e, INK, d + 4, -22); else if (k > 0.72) for (let i = 0; i < 4; i++) p.shape(circle((hash(seed, i, 9) - 0.5) * a * 1.5, -42 + hash(seed, i, 10) * 44, 5.5), ['#ffd400', '#fff', '#ff8ab3', '#ff7a00'][i]!, e * 0.6);
}
/** A ring that wants somebody in it. */
export function ring(p: Pen, a: number, b: number, lw: number, full: boolean): void { p.line(circle(0, 0, a * 0.68, b * 0.66), lw * (full ? 1.2 : 1.9), RED); p.amp += 1.2; p.line(circle(1, 1, a * 0.72, b * 0.62), lw * 0.8, RED); p.amp -= 1.2; }
export function cross(p: Pen, r: number, lw: number, k = 1): void { p.line({ closed: false, p: [-r, -r * 0.72, -r * 0.3, -r * 0.2, r * 0.3, r * 0.24, r * 1.02, r * 0.74] }, lw * 2, RED, 0.7, 0, clamp(k * 2)); if (k > 0.5) p.line({ closed: false, p: [r, -r * 0.78, r * 0.3, -r * 0.18, -r * 0.34, r * 0.26, -r * 1.02, r * 0.7] }, lw * 2, RED, 0.7, 0, clamp(k * 2 - 1)); }
export function glass(p: Pen, lw: number, t: number): void { F(p, '-15,-50! 15,-50! 11,2! -11,2! z', '#f4fcff', lw); p.fill(poly([-12.4, -34, 12.4, -34, 9.6, 0, -9.6, 0]), '#35b6ff'); p.line({ closed: false, p: [-12, -34 + Math.sin(t * 3), 0, -33 - Math.sin(t * 3), 12, -34 + Math.sin(t * 3)] }, lw * 0.8, '#fff'); L(p, '-9,-28 -7,-8', lw * 0.8, '#fff'); p.line(poly([-15, -50, 15, -50, 11, 2, -11, 2]), lw); }

/** The way out of a page. open: 0..1. lit: is the light above it on. */
export function door(p: Pen, h: Hue, chapter: number, open: number, lit: boolean, lw: number, t: number, calm: boolean, last = 0): void {
  const warm = BUTTER, bob = calm ? 0 : Math.sin(t * 2.4) * 0.6; void last;
  const leaf = (x: number, y: number, w: number, ht: number, col: string): void => { // hinged on the right
    p.shape(poly([x, y, x + w, y, x + w, y - ht, x, y - ht]), open > 0.03 ? warm : col, lw); if (open < 0.03) { p.shape(circle(x + 9, y - ht * 0.42, 4), '#ffd400', lw * 0.7); return; } const k = Math.cos(open * 1.9), ed = x + w - w * k; p.shape(poly([x + w, y, x + w, y - ht, ed, y - ht - 5 * (1 - k), ed, y + 8 * (1 - k)]), col, lw);
  };
  const lamp = (x: number, y: number): void => { L(p, '0,0 0,-7 7,-9', lw, undefined, x - 7, y); F(p, '-10,10! -7,-4! 7,-4! 10,10! z', lit ? '#fff3a0' : '#7c8296', lw * 0.9, x - 7, y + 4); if (lit) for (let i = 0; i < 4; i++) { const a = 0.55 + i * 0.68; p.line({ closed: false, p: [x - 7 + Math.cos(a) * 17, y + 10 + Math.sin(a) * 15 + bob, x - 7 + Math.cos(a) * 21, y + 10 + Math.sin(a) * 19 + bob, x - 7 + Math.cos(a) * 26, y + 10 + Math.sin(a) * 24 + bob] }, lw * 0.9, h.biro ? '#ff9d00' : '#ff9d00'); } };
  if (chapter === 0) { // a garden gate with a roof on it
    F(p, '-46,24! -34,24! -34,-96! -46,-96! z', '#a8673a', lw); F(p, '46,24! 34,24! 34,-96! 46,-96! z', '#a8673a', lw); leaf(-34, 22, 68, 88, '#0a8f57'); if (open < 0.03) { for (const x of [-12, 11]) L(p, `${x},18 ${x + 1},-62`, lw * 0.7, '#066b40'); }
    F(p, '-60,-90! -30,-122 0,-130 30,-122 60,-90! z', '#ee4327', lw * 1.1); for (const x of [-32, -6, 20]) L(p, '0,-4 7,3 14,-4', lw * 0.8, '#8a2a16', x, -102); lamp(44, -78); return;
  }
  if (chapter === 1) { // somebody else's number seven. It looks the other way
    const col = ['#5b86f5', '#cdb6ff', '#ffb547'][last % 3]!; F(p, '-48,24! 48,24! 46,-74! -46,-76! z', col, lw * 1.1); p.ctx.globalAlpha = 0.25; p.scrib(poly([-42, 18, 42, 18, 41, -70, -41, -70]), '#fff', lw * 1.6, 16, -1, 12); p.ctx.globalAlpha = 1; F(p, '-60,-70! -8,-118 8,-118 60,-68! z', '#ffd000', lw * 1.1); leaf(-20, 23, 38, 62, '#e8447f');
    for (const x of [-27, 27]) { p.shape(circle(x, -56, 11, 10), '#fff', lw * 0.8, p.ink, 0, 0); p.fill(circle(x + (open > 0.1 ? 0 : 5), -57 + (open > 0.1 ? 4 : -2), 4), INK); } drawText(p.ctx, '7', 32, -10, 26, { weight: 0.16, align: 'center', color: INK, seed: 2, drunk: 0 }); lamp(-34, -30); return;
  }
  if (chapter === 2) { // the men's hut, with bunting
    F(p, '-46,24! 46,24! 46,-78! -46,-78! z', '#ffb340', lw * 1.1); for (const x of [-40, -20, 24, 40]) L(p, `${x},20 ${x},-74`, lw * 0.6, '#c46a00'); F(p, '-54,-76! 54,-80! 50,-94! -50,-92! z', '#fff', lw); leaf(-17, 23, 38, 76, '#3b2fa4'); L(p, '-52,-98 -20,-88 20,-90 52,-100', lw * 0.8, '#fff8ea'); ['#ff5b8f', '#58c9bb', '#ffd400', '#ff6a10'].forEach((c, i) => F(p, '-7,0! 7,0! 0,14! z', c, lw * 0.6, -36 + i * 24, -92 + (i % 3 ? 2 : 0))); lamp(44, -52); return;
  }
  if (chapter === 3) { // drawn in one go. It is only a door because he says so
    p.shape(poly([-30, 24, 30, 24, 31, -88, -29, -90]), '#fff', lw * 0.8, h.ink); p.line(poly([-34, 26, 34, 25, 35, -92, -33, -94]), lw * 0.55, h.ink); leaf(-24, 22, 48, 104, '#fff'); drawText(p.ctx, '7', 0, -52, 30, { weight: 0.09, align: 'center', color: h.ink, seed: 3 }); if (lit) { p.ctx.globalAlpha = 0.5; p.scrib(circle(0, -104, 14, 10), '#ffd400', lw * 1.2, 5, 0.4, 3); p.ctx.globalAlpha = 1; } L(p, '-8,-98 -6,-110 6,-110 8,-98', lw * 0.7, h.ink); return;
  }
  // number seven, or rather the place where it was: two bushes, a mat, and nothing in between
  if (chapter === 5) { p.ctx.globalAlpha = 0.9; F(p, '-50,18! 50,18! 46,34! -46,34! z', '#d9b27a', lw); p.ctx.globalAlpha = 1; for (const d of [-1, 1]) p.shape(spline([[d * 30, 14, 1], [d * 28, -18], [d * 42, -32], [d * 58, -20], [d * 60, 14, 1]], true), '#1f7f86', lw); F(p, '-24,20! 24,20! 26,34! -26,34! z', '#b9773c', lw * 0.9); for (let i = 0; i < 6; i++) L(p, '0,0 0,8', lw * 0.6, '#7a4526', -18 + i * 7, 23); if (lit) for (const x of [-34, -12, 10, 32]) L(p, '0,0 0,-8 0,-15', lw, RED, x, -4 + Math.abs(x) * -0.1 + bob); drawText(p.ctx, '7', 0, 12, 30, { weight: 0.14, align: 'center', color: RED, seed: 2 }); }
}

/** A bin or a cone from the street, standing in the middle of its square. */
export function fromStreet(p: Pen, id: 'bin' | 'cone', o: Partial<ObstacleView>, e: Env): void {
  const w = id === 'bin' ? 70 : 50; p.ctx.save(); p.ctx.translate(-w / 2, 0); drawObstacle(p, { key: 3, id, x: 0, w: w / 100, lo: 0, hi: 1, t: e.t, act: 0, ...o }, e); p.ctx.restore();
}

// ---------- what she has dropped ----------
export const DROPPED = ['cup', 'slipper', 'clock', 'spoon', 'cushion', 'radio', 'plant', 'duck', 'teapot', 'umbrella', 'candle', 'book', 'toast', 'kettle', 'bell', 'jar', 'picture', 'rug', 'lampshade', 'sock'] as const;
export type Dropped = (typeof DROPPED)[number];
/** About 40 cm across. Origin: its foot. */
export function dropped(p: Pen, id: Dropped, w: number): void {
  switch (id) {
    case 'cup': F(p, '-14,-28! 14,-28! 11,-2 8,0 -8,0 -11,-2 z', '#fff', w); L(p, '13,-24 23,-22 21,-10 12,-8', w * 1.1); L(p, '-12,-18 0,-16 13,-18', w * 1.4, '#ff5b8f'); break;
    case 'slipper': F(p, '-22,0! -23,-9 -8,-10 2,-24 18,-22 24,0! z', '#7a4be0', w); p.shape(circle(12, -26, 6), '#fff', w * 0.8); break;
    case 'clock': L(p, '-10,0 -13,5', w * 1.3); L(p, '10,0 13,5', w * 1.3); p.shape(circle(0, -16, 17), '#ff5b4a', w); p.shape(circle(0, -16, 12), '#fff', w * 0.7); L(p, '0,-24 0,-16! 6,-13', w); p.shape(circle(-9, -35, 5), '#ffd400', w * 0.8); p.shape(circle(9, -35, 5), '#ffd400', w * 0.8); break;
    case 'spoon': L(p, '16,-2 2,-16 -8,-26', w * 2.6); L(p, '15,-3 2,-16 -8,-26', w * 1.1, '#dfe7ee'); F(p, '-6,-24 -10,-38 -20,-40 -22,-28 -14,-20 z', '#dfe7ee', w); break;
    case 'cushion': p.shape(spline([[-24, 0, 1], [-19, -16], [-24, -32, 1], [0, -28], [24, -32, 1], [19, -16], [24, 0, 1], [0, -4]], true), '#ffd400', w); p.fill(circle(0, -16, 3), INK); L(p, '-12,-22 -5,-18', w * 0.8, '#e07b00'); L(p, '12,-9 6,-13', w * 0.8, '#e07b00'); break;
    case 'radio': F(p, '-24,0! 24,0! 24,-28! -24,-28! z', '#c4683a', w); p.shape(circle(-10, -14, 9), '#ffe9a8', w * 0.8); L(p, '6,-20 19,-20', w); L(p, '6,-13 19,-13', w); L(p, '18,-28 26,-46', w); p.shape(circle(12, -6, 3), '#fff', w * 0.6); break;
    case 'plant': F(p, '-13,0! 13,0! 16,-17! -16,-17! z', '#e0662f', w); for (const [x, r] of [[-9, -0.5], [0, 0], [9, 0.5]] as const) F(p, '0,0 -8,-14 0,-32 8,-14 z', '#2f9a55', w * 0.8, x * 0.5, -16, r); break;
    case 'duck': F(p, '-22,-8 -10,-17 2,-14 2,-24 10,-33 20,-27 18,-15 14,-2 -8,0 z', '#ffd400', w); F(p, '18,-26 29,-24 19,-20 z', '#ff7a00', w * 0.8); p.fill(circle(12, -26, 2.4), INK); break;
    case 'teapot': F(p, '-17,0! -21,-13 -14,-27 14,-27 21,-13 17,0! z', '#58a6ff', w); F(p, '19,-10 32,-24 27,-27 17,-19 z', '#58a6ff', w); L(p, '-19,-21 -31,-18 -28,-6 -19,-6', w * 1.4); F(p, '-10,-27 0,-32 10,-27 z', '#fff', w * 0.8); p.shape(circle(0, -35, 3.4), '#ffd400', w * 0.7); break;
    case 'umbrella': L(p, '0,-30 0,-2 5,3 10,-2', w * 1.3); F(p, '-25,-22! -18,-39 0,-46 18,-39 25,-22! 12,-26 0,-21! -12,-26 z', '#e8447f', w); break;
    case 'candle': F(p, '-6,-4! 6,-4! 5,-26! -5,-26! z', '#fff', w * 0.9); F(p, '-16,-6 16,-6 12,0 -12,0 z', '#ffd400', w * 0.9); F(p, '0,-28 -5,-35 0,-46 5,-35 z', '#ff9d00', w * 0.8); break;
    case 'book': F(p, '-22,-2! 18,2! 20,-24! -20,-29! z', '#0a8f57', w); F(p, '-16,-25! 16,-21! 15,-14! -17,-18! z', '#ffe9a8', w * 0.6); L(p, '-21,-5 18,-1', w * 0.8, '#fff'); break;
    case 'toast': F(p, '-18,0! -18,-22 -24,-32 -10,-38 10,-38 24,-32 18,-22 18,0! z', '#c98a4a', w); F(p, '-12,-5! -12,-22 -15,-29 0,-32 15,-29 12,-22 12,-5! z', '#ffe2ae', w * 0.7); F(p, '-7,-13! 5,-15! 7,-23! -5,-22! z', '#ffd400', w * 0.6); break;
    case 'kettle': F(p, '-19,0! -16,-24 0,-30 16,-24 19,0! z', '#ff5b4a', w); L(p, '-13,-27 -8,-43 8,-43 13,-27', w * 1.4); F(p, '16,-14 30,-22 28,-26 15,-21 z', '#ff5b4a', w); L(p, '-9,-18 -7,-7', w, '#fff'); break;
    case 'bell': F(p, '-19,-6 -13,-10 -12,-26 0,-34 12,-26 13,-10 19,-6 z', '#ffd400', w); p.shape(circle(0, -2, 4.4), '#e07b00', w * 0.8); L(p, '-6,-25 -7,-14', w, '#fff'); break;
    case 'jar': F(p, '-14,0! -16,-20 -11,-28! 11,-28! 16,-20 14,0! z', '#d6f0ff', w); F(p, '-12,-28! 12,-28! 12,-36! -12,-36! z', '#e8447f', w * 0.9); p.fill(S('-12,-3 -13,-15 13,-15 12,-3 z'), '#b3122e'); F(p, '-9,-19! 9,-19! 9,-9! -9,-9! z', '#fff', w * 0.6); break;
    case 'picture': F(p, '-20,0! 20,0! 20,-42! -20,-42! z', '#d9a51d', w); p.fill(poly([-14, -6, 14, -6, 14, -36, -14, -36]), '#bfe8ff'); p.shape(circle(0, -14, 8, 8.6), HC.pink, w * 0.6); F(p, '-7,-20! 0,-34! 7,-20! z', HC.hat, w * 0.6); p.fill(circle(-3, -16, 1.6), INK); p.fill(circle(3.4, -16, 1.6), INK); break;
    case 'rug': F(p, '-26,0 -26,-14 -18,-19 20,-19 27,-10 20,0 z', '#e8447f', w); p.shape(circle(-20, -9, 8, 9), '#ffd400', w * 0.8); L(p, '-20,-13 -17,-9 -21,-6', w * 0.7); for (const x of [-4, 6, 16]) L(p, '0,-18 2,-2', w * 1.1, '#fff', x, 0); break;
    case 'lampshade': F(p, '-22,-14! -12,-38! 12,-38! 22,-14! z', '#ffb340', w); L(p, '0,-14 0,-3', w * 1.4); F(p, '-12,-3! 12,-3! 13,1! -13,1! z', '#7a4526', w * 0.8); for (const x of [-12, 0, 12]) p.fill(circle(x, -22, 3), '#fff'); break;
    default: F(p, '4,-40! 16,-38! 14,-14 20,-4 10,1 -14,0 -20,-6 -12,-14 2,-15 z', '#fff', w); L(p, '3,-34 16,-32', w * 1.4, HC.green); L(p, '3,-26 15,-25', w * 1.4, HC.green); // his. She has been keeping it
  }
}
