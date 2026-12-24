// What she would like: her slip, the red pencil that crosses it out, and the six things she wants fetched.
import type { FetchId, GameView, PickupView } from '../contract';
import { type Cam, sentences } from './ground';
import { drawText, fromRight, layout, script } from './lettering';
import { circle, clamp, type Ctx, lerp, moved, type Pen, poly, S, seg, smooth, spline } from './pen';
import { BIRO, INK, isBiro, type Look, PAL, RED } from './places';
import { HC } from './hik';

const F = (p: Pen, s: string, col: string, w: number, x = 0, y = 0, r = 0, k = 1): void => p.shape(moved(S(s), x, y, r, k), col, w), L = (p: Pen, s: string, w: number, col?: string, x = 0, y = 0, r = 0, k = 1): void => p.line(moved(S(s), x, y, r, k), w, col);
export const FETCH: FetchId[] = ['milk', 'postcard', 'bread', 'pate', 'pencil', 'bulb'];
/** About 34 cm high, so that it can be seen what it is. Origin: its middle. */
export function drawFetched(p: Pen, id: FetchId, x: number, y: number, w: number, r = 0, k = 1): void {
  const c = p.ctx; c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k);
  switch (id) {
    case 'milk': F(p, '-11,17! -11,-7! -7,-17! 8,-17! 12,-7! 11,17! z', '#fff', w); L(p, '-11,-7 12,-7', w * 0.8); L(p, '-7,-17 -7,-22 8,-22 8,-17', w); p.fill(moved(S('-7,-1 -1,-3 2,3 -3,8 -8,5 z'), 0, 0), p.mono || INK); p.fill(circle(6, 11, 3.6, 3), p.mono || INK); L(p, '-9,14 10,14', w * 1.2, '#35b6ff'); break; // a carton with spots
    case 'postcard': F(p, '-19,-13! 19,-13! 19,13! -19,13! z', '#fff', w); p.fill(poly([-16, -10, 16, -10, 16, 10, -16, 10]), p.mono ? p.paper : '#1d1757'); for (const [a, s] of [[-10, 0.34], [0, 0.48], [10, 0.28]] as const) { F(p, '-18,0! -5,-36 5,-36 18,0! z', HC.hat, w * 0.5, a, 9, 0, s); } p.fill(circle(9, -6, 1.6), '#fff'); break; // the whole family
    case 'bread': F(p, '-20,9 -23,0 -18,-10 0,-14 18,-10 23,0 20,9 z', '#d9954e', w); for (const a of [-11, 0, 11]) L(p, '-3,-7 3,3', w, '#8a5a26', a, -2); break;
    case 'pate': F(p, '-20,-4! 20,-4! 16,13! -16,13! z', '#cfd6de', w); F(p, '-17,-4 -10,-12 6,-13 17,-4! z', '#a8644e', w); L(p, '-9,-9 -3,-10', w * 0.8, '#d99a72'); L(p, '-15,4 15,4', w * 0.7); L(p, '10,-12 13,-22 17,-24', w, '#2f8f4e'); break; // in its tin
    case 'pencil': c.rotate(-0.7); F(p, '-20,-4.6! 14,-4.6! 14,4.6! -20,4.6! z', RED, w); F(p, '14,-4.6! 26,0! 14,4.6! z', '#f3d9b0', w); p.fill(poly([21, -1.8, 26, 0, 21, 1.8]), RED); F(p, '-26,-4.6! -20,-4.6! -20,4.6! -26,4.6! z', '#fff', w * 0.8); break;
    default: p.shape(spline([[-6, 8, 1], [-13, -3], [-9, -16], [0, -20], [9, -16], [13, -3], [6, 8, 1]], true), '#fff6b8', w); L(p, '-4,6 -3,-5 0,-1 3,-5 4,6', w * 0.7); F(p, '-6,8! 6,8! 5,18! -5,18! z', '#b9c0cc', w * 0.9); L(p, '-6,12 6,13', w * 0.7);
  }
  c.restore();
}
/** Where it stands. Low: somebody's window. High: a shelf that nobody can explain. Origin: the middle of the thing. */
export function fetchPlace(p: Pen, o: PickupView, id: FetchId, lw: number, look: Look, t: number): void {
  const k = o.taken, P = PAL[look], c = p.ctx, g = o.y * 100 - 97, high = o.y > 2.7, w = lw * 0.7, B = (q: number[], col: string): void => p.shape(poly(q), p.mono ? p.paper : col, w, p.mono || P.line); c.save(); c.beginPath(); c.rect(-150, -500, 300, 500 + g); c.clip(); c.translate(0, k * k * 300);
  if (p.halo <= 0) {
    if (id === 'bread') { B([-86, g + 260, -86, -76, 88, -78, 86, g + 260], P.wall[2]!); B([-98, -74, -80, -118, 82, -120, 100, -76], P.roof[1]!); B([-62, 22, -62, -52, 64, -54, 64, 22], '#ffe9a8'); for (let i = 0; i < 6; i++) p.fill(poly([-98 + i * 33, -74, -82 + i * 33, -74, -82 + i * 33, -56, -90 + i * 33, -50, -98 + i * 33, -56]), i % 2 ? '#fff' : P.roof[0]!); for (const a of [-40, 44]) F(p, '-15,7 -17,0 -13,-7 0,-10 13,-7 17,0 15,7 z', '#d9954e', w, a, 12); } // the good baker
    else if (high) { B([-30, g + 260, -34, 40, 38, 38, 34, g + 260], P.wall[1]!); B([-46, 42, 2, -8, 50, 40], P.roof[0]!); for (const y of [110, 180]) B([-14, y, -14, y - 34, 16, y - 35, 16, y], '#ffe9a8'); B([-6, 22, -6, -4, 6, -4, 6, 22], P.wall[2]!); } // it is somebody's chimney
    else { B([-56, g + 260, -58, -70, 57, -72, 56, g + 260], P.wall[(o.key % 3) + 1]!); B([-70, -68, -4, -132, 69, -70], P.roof[o.key % 3]!); B([-36, 16, -36, -54, 36, -56, 36, 15], '#ffe9a8'); }
  }
  F(p, high ? '-34,18! 34,17! 32,25! -32,26! z' : '-44,17! 44,15! 42,25! -42,26! z', '#fff', lw); if (high) { L(p, '-22,26 -8,40', lw); L(p, '22,25 8,40', lw); }
  c.restore(); if (k > 0 && k < 1) c.globalAlpha = 1 - k; drawFetched(p, id, 0, high ? -2 : -1 + (t ? 0 : 0), lw * 0.95, 0, 1.12); c.globalAlpha = 1;
  if (p.halo <= 0 && !k && Math.sin(t * 2.4) > -0.4) for (const a of [-2.3, -1.57, -0.84]) p.line({ closed: false, p: [Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a) * 39, Math.sin(a) * 39, Math.cos(a) * 45, Math.sin(a) * 45] }, lw * 0.9, look === 3 ? '#fff8ea' : p.mono || INK); // this one is on the list
}

const inkOf = (look: Look): string => (look === 4 ? '#101a50' : INK);
/** One of hers has come true: on the pavement, under the x and the o, and the red pencil goes through it. */
export function wished(ctx: Ctx, p: Pen, c: Cam, w: NonNullable<GameView['wished']>, tr: (k: string) => string, look: Look): void {
  const u = c.w / 390, size = 24 * u, o = { weight: 0.12, maxWidth: c.w * 0.76, lineHeight: 1.05, seed: 4, color: inkOf(look) }, text = sentences(tr('wish.' + w.id), size, o), W = layout(text, size, o), x = fromRight() ? c.w - 18 * u - W.width : 18 * u, y = c.ground + (c.h - c.ground) * 0.31; ctx.save(); ctx.globalAlpha = 1 - seg(w.t, 1.35, 1.6); drawText(ctx, text, x, y + size * 0.8, size, o); cross(p, W.lines.map((l) => layout(l, size, { weight: 0.12 }).width), x, y, size, c.calm ? 1 : seg(w.t, 0.5, 0.95), u, W.width, W.lh); ctx.restore();
}
function cross(p: Pen, wide: number[], x: number, y: number, size: number, k: number, u: number, box: number, lh: number): void { const rtl = fromRight(); // one stroke for each line, a little too long
  p.halo = 0; p.mono = ''; p.amp = 0; wide.forEach((W, i) => { const f = clamp(k * wide.length - i); if (f <= 0) return; const Y = y + size * 0.52 + i * lh, at = (d: number): number => (rtl ? x + box - d : x + d); p.begin(i + 3); p.line(spline([[at(-6 * u), Y + 2 * u], [at(W * 0.3), Y - 2 * u], [at(W * 0.7), Y + 2 * u], [at(W + 8 * u), Y - 3 * u]], false), 3.8 * u, RED, 0.5, 0, f); });
}
/** After a fall it hangs beside the score, for as long as he sits there. t: seconds since the fall. */
export function wishSlip(ctx: Ctx, p: Pen, c: Cam, list: NonNullable<GameView['wishes']>, t: number, tr: (k: string) => string, look: Look): void {
  const come = c.calm ? 1 : seg(t, 1.0, 1.3); if (come <= 0 || !list.length) return; const u = Math.min(c.w / 390, c.h / 700), just = list[0]!.id === 'justYou', size = (just ? 29 : 18) * u, W = (just ? 176 : 196) * u, o = { weight: just ? 0.125 : 0.115, maxWidth: W - 34 * u, lineHeight: 1.05, seed: 4, color: inkOf(look) }, old = list.filter((q) => !q.fresh), fresh = list.filter((q) => q.fresh), rows: { text: string; h: number; id: string; done?: boolean; from: number }[] = [];
  const lay = (id: string): { text: string; h: number; id: string } => { const text = tr('wish.' + id); return { text, h: layout(text, size, o).height + (just ? 0 : 9 * u), id }; }; let n = 0; for (const q of old) { rows.push({ ...lay(q.id), done: q.done, from: 0 }); if (q.done && fresh[n]) n++; } fresh.forEach((q, i) => rows.push({ ...lay(q.id), from: (old.length ? 2.3 : 1.35) + i * 0.5 })); // nothing hung there: she writes at once
  const H = rows.reduce((a, r) => a + r.h, 0) + 40 * u, x = c.w - W - 12 * u, y = Math.max(c.h * 0.12, c.ground - 2.62 * c.ppm - H), swing = c.calm ? 0 : 0.09 * Math.sin(t * 5) * Math.exp(-(t - 1) * 1.3);
  ctx.save(); ctx.translate(x + W / 2, y); ctx.rotate(-0.025 + swing); ctx.scale(lerp(0.4, 1, smooth(come)), lerp(0.4, 1, smooth(come))); ctx.translate(-W / 2, 0); p.halo = 0; p.mono = ''; p.amp = 0; p.begin(2); const s = poly([1, 2, W * 0.5, 0, W, 3, W - 2, H * 0.5, W + 1, H - 1, W * 0.55, H, 0, H - 3, 2, H * 0.5]); p.fill(moved(s, 3, 4), look === 3 ? '#0f0b38' : 'rgba(60,40,70,.28)'); p.fill(s, look === 4 ? '#fff' : '#ffe98f'); p.line(s, 1.8 * u, look === 4 ? BIRO : INK); p.shape(circle(W / 2, 1, 7.5 * u), RED, 1.8 * u);
  let at = 20 * u; for (const r of rows) { const f = r.from ? clamp((t - r.from) / 0.7) : 1; if (f > 0) drawText(ctx, r.text, 17 * u, at + size * 0.8, size, { ...o, box: W - 34 * u, reveal: c.calm ? 1 : f }); if (r.done) cross(p, layout(r.text, size, o).lines.map((l) => layout(l, size, { weight: o.weight }).width), 17 * u, at, size, c.calm ? 1 : seg(t, 1.6, 2.2), u, W - 34 * u, layout(r.text, size, o).lh); at += r.h; } ctx.restore();
}
/** From his hand to her window. t: seconds. Origin: her left wall. */
export function handedOver(p: Pen, id: FetchId, t: number, from: [number, number], lw: number): void { if (t > 6) return; const k = smooth(t / 0.45), x = lerp(from[0], 214, k), y = lerp(from[1], -98, k) - Math.sin(k * Math.PI) * 60; drawFetched(p, id, x, y, lw, (1 - k) * 4, lerp(1, 0.86, k)); }

// ---------- the street remembers. Nobody says a word about it ----------
export function remembered(p: Pen, o: { id: string; key: number; w: number; hi: number; lo: number; squash?: number; asleep?: boolean; startled?: number; act: number; word?: boolean; ghost?: number }, r: NonNullable<GameView['remembers']>, w: number): void { // origin: its front edge
  if (o.word || o.ghost !== undefined) return; const c = p.ctx, W = o.w * 100;
  if (r.mats && o.id === 'bin') { const u = o.squash ? 1 - o.squash : 1, up = u < 1 ? (u < 0.12 ? -26 : 34 * Math.sin(u * Math.PI)) : 0, y = (o.asleep ? -o.hi * 100 - 4 : -99) - up; F(p, '-33,-3! 34,-4! 38,6! -37,7! z', '#b9773c', w, o.asleep ? 66 : 34, y, up * 0.006); if (p.halo <= 0) for (let i = 0; i < 6; i++) L(p, '0,-3 1,5', w * 0.6, '#7a4526', (o.asleep ? 40 : 8) + i * 10, y); } // WELCOME, it would say, if it could spell
  if (r.preben && o.id === 'hammock') { c.save(); c.translate(-34, -176); c.rotate(-0.06); F(p, '-31,-26! 31,-27! 32,26! -30,27! z', '#fff', w); p.fill(circle(0, -24, 2.4), INK); if (p.halo <= 0) drawText(c, 'hik', 0, 11, script.lang === 'fa' ? 25 : 34, { weight: 0.15, align: 'center', color: p.mono || INK, seed: 3 }); L(p, '-24,19 0,0 24,-18', w * 1.6, p.mono || '#c4551b'); c.restore(); }
  if (r.glasses && o.id === 'lamp' && Math.abs(o.key) % 3 === 0 && !(o.startled && o.startled > 0.08)) { const k = smooth(o.act), hy = -o.lo * 100 - 27, hx = lerp(62, 30, k); c.save(); c.translate(hx, hy); c.rotate((1 - k) * 0.25); for (const x of [-13, 5]) p.fill(moved(S('-9,-6! 9,-6! 7,7 -6,8 z'), x, 2), p.mono || INK); L(p, '-24,-3 -4,-4 16,-4', w * 0.9, p.mono || INK); if (p.halo <= 0) for (const x of [-16, 2]) L(p, '0,0 3,-3', w * 0.7, '#fff', x, 1); c.restore(); } // in case somebody shouts
  if (r.cushion === o.id) { const y = o.lo > 0.05 ? -o.lo * 100 + 4 : -Math.min(o.hi * 100, 116) * 0.56 - 6, hang = o.lo > 0.05; c.save(); c.translate(hang ? W * 0.3 : -9, y); F(p, hang ? '-26,-7 -28,-13! 0,-9 28,-13! 25,0 28,12! 0,8 -28,12! -25,0 z' : '-9,-25 -14,-28! -10,0 -14,28! -3,25 8,28! 6,0 9,-27! z', '#ff8ab3', w); L(p, '-3,-3 3,3', w * 0.8); L(p, '3,-3 -3,3', w * 0.8); if (!hang) { L(p, `6,-12 ${Math.min(W, 70)},-14`, w * 0.9, '#fffaf0'); L(p, `6,12 ${Math.min(W, 70)},10`, w * 0.9, '#fffaf0'); } c.restore(); } // tied on with string. Who does that
}
/** What has changed along the wall. m: metres to px, at the speed of the near houses. */
export function changed(ctx: Ctx, p: Pen, c: Cam, v: GameView, look: Look): void {
  const r = v.remembers!, k = c.ppm / 100, cam = v.camX * 0.5, W = c.w / c.ppm, line = isBiro(look) ? BIRO : look === 3 ? '#120c3c' : PAL[look].line, each = (L0: number, off: number, f: () => void): void => { for (let i = Math.floor((cam - off - 2) / L0); i * L0 + off < cam + W + 2; i++) { ctx.save(); ctx.beginPath(); ctx.rect(-20, 0, c.w + 40, c.ground - 0.955 * c.ppm); ctx.clip(); ctx.translate((i * L0 + off - cam) * c.ppm, c.ground); ctx.scale(k, k); p.begin(i + 9); f(); ctx.restore(); } }; p.halo = 0; p.amp = 0; p.mono = isBiro(look) ? BIRO : ''; p.paper = '#fff'; p.ink = line;
  if (r.sign && look !== 3) each(23, 6, () => { p.shape(poly([-4, 0, -4, -236, 4, -236, 4, 0]), '#b9c0cc', 4); p.shape(poly([-66, -232, 66, -236, 67, -192, -65, -190]), '#2742e8', 4.4); drawText(ctx, 'Hickvej', 0, -201, 35, { weight: 0.14, align: 'center', color: p.mono || '#fff', seed: 5 }); });
  if (r.gap) each(29, 17, () => { if (!isBiro(look)) { ctx.globalAlpha = 0.45; p.scrib(poly([-26, -250, 26, -250, 62, -90, -62, -90]), '#ffe14d', 6, 13, 0.1, 6); ctx.globalAlpha = 1; } p.shape(poly([-15, -92, -13, -112, 13, -113, 15, -92]), '#2f8f8a', 4); L(p, '-7,-113 -3,-124! 1,-114 5,-128! 9,-113', 4); }); // the light is still there. The lamp post is not
  if (r.photo && look === 3) { const x = c.w * 0.76 - Math.min((v.camX * c.ref * 0.05) % (c.w * 0.6), c.w * 0.6 - ((v.camX * c.ref * 0.05) % (c.w * 0.6))), y = c.ground - 2.35 * c.ppm + 34 * (c.w / 390); ctx.save(); ctx.translate(x + 20, y); ctx.rotate(0.1); ctx.scale(k * 1.5, k * 1.5); p.ink = INK; p.begin(2); p.shape(poly([-25, -30, 25, -30, 25, 32, -25, 32]), '#fff', 3); p.fill(poly([-20, -25, 20, -25, 20, 16, -20, 16]), '#8fdcf2'); p.shape(circle(0, 9, 10, 11), HC.pink, 2.4); for (const [i, s] of [0.5, 0.42, 0.34, 0.27].entries()) F(p, '-18,3! -5,-33 5,-33 18,3! z', HC.hat, 2, 0, -1 - i * 7, 0, s); for (const e of [-3.4, 3.8]) p.fill(circle(e, 7, 1.7), INK); ctx.restore(); }
  p.mono = ''; p.ink = INK;
}
