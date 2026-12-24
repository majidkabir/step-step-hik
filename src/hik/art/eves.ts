// What kind of evening it is: the things in the sky, along the wall, in the windows and on the pavement that only belong to tonight. The colours are in eve-colours.ts.
import type { GameView } from '../contract';
import type { Eve } from './eve-colours';
import type { Cam } from './ground';
import { powerOf } from './hik';
import { isBig } from './juice';
import { drawText, script } from './lettering';
import { circle, clamp, type Ctx, hash, lerp, type Pen, poly, S, type Shape, smooth, spline } from './pen';
import { gridPattern, INK, isBiro, type Look, missed, moonShape, PAL, type Palette } from './places';

const PAR = 0.5; // how fast the near houses go by
export const HATC = ['#ffd400', '#ff5fa2', '#12a5a0', '#7a4be0', '#ff7a00', '#2742e8'];
/** 1 → 0 through the light of one hic in the power cut. Bigger is brighter and longer. When he has fallen the power comes back. Of course it does. */
export function lightOf(v: GameView): number {
  const h = v.hik; if (h.fall) return smooth((h.fall.t - 0.5) / 0.06) * (h.fall.t < 0.8 && Math.floor(h.fall.t * 20) % 3 === 0 ? 0.3 : 1); const z = h.sinceHic, long = 0.5 + 0.5 * powerOf(h) + (isBig(h) ? 0.3 : 0); return z > long ? 0 : (0.5 + 0.5 * powerOf(h)) * (1 - smooth((z - long * 0.35) / (long * 0.65)));
}

// ---------- the sky of that page. Returns true when nothing else has to be drawn ----------
export function* eveSky(x: Ctx, p: Pen, P: Palette, eve: Eve, w: number, y0: number, y1: number): Generator<undefined, boolean> {
  const field = poly([-20, y0 - 60, w + 20, y0 - 60, w + 20, y1 + 14, -20, y1 + 14]), H = y1 - y0, wash = (gap: number, a: number, k: number): void => { p.begin(7); p.fill(field, P.sky); x.globalAlpha = k; p.scrib(field, P.skyMark, 7, gap, a, 40); x.globalAlpha = 1; };
  switch (eve) {
    case 'moon': { // where it used to hang there is only a dashed line now
      wash(22, 0.5, 0.6); yield; for (let i = 0; i < 60; i++) { const a = hash(i, 1) * w, b = lerp(y0, y1, hash(i, 2) * 0.8), r = 1 + hash(i, 3) * 2.4; p.begin(i); p.line({ closed: false, p: [a - r, b, a, b, a + r, b] }, 1.4, '#fff3c4'); p.line({ closed: false, p: [a, b - r, a, b, a, b + r] }, 1.4, '#fff3c4'); }
      x.strokeStyle = '#fff3c4'; x.lineWidth = 2; x.setLineDash([6, 6]); x.beginPath(); x.arc(w * 0.27, y0 + H * 0.2, 25, 0, 7); x.stroke(); x.setLineDash([]); return true;
    }
    case 'hush': {
      wash(30, 1.5, 0.5); yield; for (let i = 0; i < 26; i++) { p.begin(i); p.fill(circle(hash(i, 1) * w, lerp(y0, y1, hash(i, 2) * 0.7), 1.2 + hash(i, 3) * 1.4), '#cdb9ea'); }
      const X = w * 0.7, Y = y0 + H * 0.3; p.begin(4); p.shape(moonShape(X, Y, 34), '#f3e2a8', 2.6, '#1b1036', -3, 3); p.shape(spline([[X - 12, Y - 32, 1], [X + 8, Y - 62], [X + 44, Y - 50], [X + 52, Y - 20], [X + 40, Y - 28], [X + 24, Y - 24, 1]], true), '#b79aec', 2.6, '#1b1036'); p.shape(circle(X + 50, Y - 16, 6), '#fff', 2.2, '#1b1036'); p.line(S(`${X + 14},${Y - 4} ${X + 19},${Y} ${X + 25},${Y - 5}`), 2.4, '#1b1036'); return true; // the moon has gone to bed as well
    }
    case 'birthday': wash(24, 1.12, 0.5); yield; for (let i = 0; i < 80; i++) { p.begin(i); x.globalAlpha = 0.85; p.fill(circle(((i % 8) + 0.5 * (Math.floor(i / 8) % 2) + 0.2) * (w / 8), y0 + 12 + Math.floor(i / 8) * (H / 9), 6 + 3 * hash(i, 4)), i % 3 ? '#fff' : '#ffe14d'); } x.globalAlpha = 1; return true;
    case 'family': // striped flannel, up to the ceiling
      p.begin(7); p.fill(field, P.sky); yield; for (let i = 0; i * 26 < w + 60; i++) { p.begin(i); x.globalAlpha = 0.75; p.line({ closed: false, p: [i * 26 - 10, y0 - 50, i * 26 - 6 + 4 * hash(i, 1), lerp(y0, y1, 0.5), i * 26 - 12, y1 + 16] }, i % 2 ? 9 : 3.4, i % 2 ? '#8fb2dc' : '#d9776a', 1); } x.globalAlpha = 1; return true;
    case 'laundry': wash(26, 0.35, 0.45); yield; for (let i = 0; i < 9; i++) { const r = 14 + 26 * hash(i, 3), a = hash(i, 1) * w, b = lerp(y0, y1, hash(i, 2)); x.fillStyle = '#fff'; x.globalAlpha = 0.6; for (let j = 0; j < 4; j++) { p.begin(i * 5 + j); p.fill(circle(a + (j - 1.5) * r * 0.8, b + (j % 2) * 5, r, r * 0.62), '#fff'); } } x.globalAlpha = 1; return true;
    case 'ducks': wash(24, 0.2, 0.5); yield; for (let i = 0; i < 11; i++) { p.begin(i); const a = hash(i, 1) * w, b = lerp(y0 + 20, y1, i / 11); p.line(spline([[a - 34, b], [a - 17, b - 8], [a, b], [a + 17, b - 8], [a + 34, b]], false), 3.4, '#ffffff', 0.6); } return true; // the sky is a pond. Nobody told them
    case 'digging': wash(24, 1.12, 0.5); yield; for (const [q, k] of [[0.18, 1], [0.8, 0.8]] as const) { x.save(); x.translate(w * q, y0 + H * 0.52); x.scale(k * w / 390, k * w / 390); digger(p, P.line); x.restore(); } return true;
    case 'bed': { // he began with the sky, up on the left. Then the line gets very long
      x.save(); p.begin(3); const q: number[] = []; for (let i = 0; i < 15; i++) q.push(i % 2 ? 18 + i * 9 : 4 + i * 3, y0 + (i % 2 ? 6 : 34 + i * 7)); q.push(w * 0.42, y0 + 170, w * 0.36, y0 + 230, w * 0.44, y0 + H * 0.62, w * 0.4, y0 + H * 0.8, w * 0.47, y1); x.globalAlpha = 0.9; p.line(spline(Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2], q[i * 2 + 1]]), false), 5, '#ffbb18', 0.9); x.globalAlpha = 1; x.restore(); yield;
      p.begin(5); p.line(moonShape(w * 0.74, y0 + H * 0.3, 27), 2, '#8a90a0'); p.line({ closed: false, p: [w * 0.1, y0 + H * 0.36, w * 0.5, y0 + H * 0.352, w * 0.95, y0 + H * 0.36] }, 1.2, '#b6bbc7'); return true;
    }
    case 'glasses': { // printed twice, for somebody else's eyes
      for (const [dx, col] of [[-6, '#19b5c9'], [6, '#ff5fa2']] as const) { x.globalAlpha = 0.34; x.fillStyle = col; for (let j = 0; j < 40; j++) for (let i = 0; i < 28; i++) { const Y = y0 + j * (H / 38), r = 4.6 * (1 - j / 46); x.beginPath(); x.arc((i + (j % 2) / 2) * (w / 27) + dx * 0.5, Y, r, 0, 7); x.fill(); } yield; x.globalAlpha = 0.9; p.begin(6); p.line(circle(w * 0.7 + dx, y0 + H * 0.3, 38), 5, col); p.line(circle(w * 0.7 + dx - 12, y0 + H * 0.3 - 4, 4), 5, col); p.line(circle(w * 0.7 + dx + 13, y0 + H * 0.3 - 4, 4), 5, col); }
      x.globalAlpha = 1; return true;
    }
    case 'hurry': p.begin(7); p.fill(field, P.sky); yield; for (let i = 0; i < 34; i++) { const Y = lerp(y0, y1, hash(i, 1)), a = hash(i, 2) * w * 0.8 - 40, l = 60 + hash(i, 3) * 200; p.begin(i); p.line({ closed: false, p: [a, Y, a + l * 0.5, Y - 1.5, a + l, Y] }, 2 + 5 * hash(i, 4), i % 4 ? P.skyMark : '#ffe14d', 0.2); } return true; // no time for a sky
    case 'glasswater': wash(24, 1.4, 0.5); yield; for (let i = 0; i < 26; i++) { const a = hash(i, 1) * w, b = lerp(y0, y1, hash(i, 2)), r = 5 + 6 * hash(i, 3); p.begin(i); x.globalAlpha = 0.7; p.fill(spline([[a, b - r * 1.7, 1], [a + r, b], [a, b + r * 0.9], [a - r, b]], true), i % 3 ? '#8fd4ff' : '#fff'); } x.globalAlpha = 1; return true;
    case 'snow': wash(24, 1.12, 0.45); yield; missed(x, w * 0.72, y0 + H * 0.4, w * 0.2, 60, 1.12, 5); x.fillStyle = gridPattern(x, 13, 1); x.fill(); p.begin(4); p.shape(moonShape(w * 0.72, y0 + H * 0.4, 25), '#fff7d6', 2.6, P.line, -3, 3); return true;
    default: return false;
  }
}
function digger(p: Pen, ink: string): void { // an excavator, seen by somebody who loves them
  const w = p.ink; p.ink = ink; p.begin(2); p.shape(S('-60,30! 50,30! 58,42 50,54! -60,54! -68,42 z'), '#6d5a48', 3); p.shape(poly([-50, -4, 40, -4, 44, 28, -52, 28]), '#ff9a1f', 3); p.shape(poly([2, -40, 36, -40, 40, -4, 0, -4]), '#fff8df', 3);
  p.tube({ closed: false, p: [-40, 0, -90, -60, -128, -22] }, 11, '#ff9a1f', 3); p.shape(S('-142,-24! -112,-26! -106,2 -122,18 -146,8 z'), '#6d5a48', 3); for (const k of [-40, -8, 26]) p.shape(circle(k, 42, 7), '#fff', 2); p.line(S('12,-26 17,-22 22,-27'), 2.4); p.ink = w;
}

// ---------- behind the near roofs ----------
export function eveBehind(ctx: Ctx, p: Pen, c: Cam, v: GameView, look: Look, top: number): void {
  const eve = v.tonight ?? '', h = v.hik, u = c.w / 390, t = c.calm ? 0 : v.t; p.halo = 0; p.mono = ''; p.amp = c.calm ? 0 : 0.7;
  if (eve === 'moon') { // it has come down to look, and has caught them
    const big = isBig(h), hide = big ? smooth((h.sinceHic - 0.12) / 0.14) * (1 - smooth((h.sinceHic - 1.3) / 0.6)) : 0, z = h.sinceHic - 0.16, jump = z > 0 && z < 0.7 && !big ? Math.sin((z / 0.7) * Math.PI) * (0.25 + 0.5 * powerOf(h)) : 0, r = c.w * 0.235, X = c.w * 0.6 + Math.sin(t * 0.5) * 7, Y = lerp(top, c.ground, 0.47) - jump * r * 1.2 + hide * r * 2.1, sq = z > 0 && z < 0.09 ? 0.12 : 0;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(-0.08 + 0.12 * jump); ctx.scale(1 + sq - 0.1 * jump, 1 - sq + 0.14 * jump); p.begin(3 + c.step);
    ctx.globalAlpha = 0.16; p.fill(circle(0, 0, r * 1.28), '#fff3c4'); ctx.globalAlpha = 1; p.shape(circle(0, 0, r), '#ffe98f', 4 * u, INK); for (const [a, b, q] of [[-0.55, 0.42, 0.13], [0.62, -0.5, 0.17], [0.55, 0.55, 0.1], [-0.2, -0.7, 0.09]]) p.fill(circle(a * r, b * r, q * r, q * r * 0.8), '#f2cd5e');
    const a = Math.atan2(c.ground - h.y * c.ppm - 40 - Y, (h.x - v.camX) * c.ppm - X), o = z > 0 && z < 0.5; for (const k of [-1, 1]) { const ex = k * r * 0.34 - r * 0.12, ey = -r * 0.06, R = r * (o ? 0.27 : 0.22); p.shape(circle(ex, ey, R), '#fff', 3 * u, INK); p.fill(circle(ex + Math.cos(a) * R * 0.45, ey + Math.sin(a) * R * 0.45, R * 0.36), INK); if (!o) p.line(spline([[ex - R, ey - R * 1.15], [ex, ey - R * 1.45], [ex + R, ey - R * 1.2]], false), 3.4 * u, INK); }
    for (const k of [-1, 1]) p.fill(circle(k * r * 0.58 - r * 0.1, r * 0.3, r * 0.12, r * 0.08), '#ff9d7a');
    if (o) p.shape(circle(-r * 0.1, r * 0.42, r * 0.13, r * 0.17), '#7a2a3c', 3 * u, INK); else p.line(spline([[-r * 0.36, r * 0.36], [-r * 0.1, r * 0.5], [r * 0.16, r * 0.38]], false), 3.6 * u, INK);
    ctx.restore(); if (o && !c.calm) drawText(ctx, 'hik', X + r * 0.62, Y - r * 0.9, 30 * u, { weight: 0.17, color: '#fff3c4', seed: 4, drunk: 1.5 });
  } else if (eve === 'ducks') { // the ones who can fly have gone ahead with the luggage
    const span = c.w * 1.7, X0 = c.w * 1.2 - ((v.camX * 0.36 * c.ref + t * 26) % span), Y0 = lerp(top, c.ground, 0.3); for (let i = 0; i < 5; i++) { const s = 0.62 * u, X = X0 + Math.abs(i - 2) * 30 * u + (i === 2 ? 0 : 6), Y = Y0 + (i - 2) * 24 * u, f = c.calm ? 0.4 : Math.sin(t * 9 + i * 2); ctx.save(); ctx.translate(X, Y); ctx.scale(s, s); p.begin(i); flyingDuck(p, f, i); ctx.restore(); }
  } else if (eve === 'hush') { // out of every chimney, very quietly
    for (let i = Math.floor((v.camX * PAR - 1) / 2.6); i * 2.6 - v.camX * PAR < c.w / c.ppm + 1; i++) { const X = (i * 2.6 + hash(i, 1) - v.camX * PAR) * c.ppm, f = (t * 0.28 + hash(i, 2)) % 1; for (const k of script.lang === 'fa' ? [0, 0.5] : [0, 0.33, 0.66]) { const g = (f + k) % 1; ctx.globalAlpha = 0.75 * Math.min(1, 4 * g, 3 * (1 - g)); drawText(ctx, 'z', X + g * 24 * u, c.ground - (2.9 + 0.6 * hash(i, 3) + g * 1.3) * c.ppm, (13 + 15 * g) * u, { weight: 0.16, color: '#e6d6ff', seed: script.lang === 'fa' ? (k ? 1 : 0) : i }); } } ctx.globalAlpha = 1;
  }
}
export function flameAt(ctx: Ctx, p: Pen, x: number, y: number, w: number, k: number, t: number): void { // somebody found a candle. w < 0: on the far side it burns downwards
  if (hash(k * 5 + 3, 5) < 0.35) return; const u = Math.abs(w) / 50, s = w < 0 ? -1 : 1, Y = y + 10 * u * s, j = Math.sin(t * 11 + k * 2) * 1.6 * u; p.mono = ''; p.halo = 0; p.amp = 0; ctx.globalAlpha = 0.2; p.fill(circle(x, Y - 6 * u * s, 23 * u, 26 * u), '#ffcf5e'); ctx.globalAlpha = 1; p.fill(poly([x - 3 * u, Y, x + 3 * u, Y, x + 3 * u, Y + 14 * u * s, x - 3 * u, Y + 14 * u * s]), '#e9dcc0'); p.fill(spline([[x, Y, 1], [x - 5 * u, Y - 6 * u * s], [x + j, Y - 17 * u * s, 1], [x + 5 * u, Y - 6 * u * s]], true), '#ffd34d');
}
// ---------- in the windows ----------
/** Who is at home tonight. Returns true when the window is done. woke: seconds since a hiccup woke them, undefined while they sleep. */
export function eveWindow(ctx: Ctx, p: Pen, v: GameView, look: Look, x: number, y: number, w: number, h: number, k: number, d: number, far: boolean, still: boolean, woke?: number): boolean {
  const eve = v.tonight, P = PAL[look]; if (!eve || h < 8) return false; const W = w * 0.45, H = h * 0.44, u = w / 50, r = hash(k * 13 + 7, 5); p.begin(k); p.amp = 0; p.halo = 0; const pane = (col: string): void => { ctx.fillStyle = col; ctx.fillRect(x - W, y - H, W * 2, H * 2); }, clip = (f: () => void): void => { ctx.save(); ctx.beginPath(); ctx.rect(x - W, y - H, W * 2, H * 2); ctx.clip(); if (far) { ctx.translate(0, y * 2); ctx.scale(1, -1); } f(); ctx.restore(); };
  if (eve === 'hush') {
    if (woke === undefined) { pane('#2a1d4a'); ctx.fillStyle = r < 0.5 ? '#4b3a7a' : '#5b3f70'; ctx.fillRect(x - W, y - H, W * 0.94, H * 2); ctx.fillRect(x + W * 0.06, y - H, W * 0.94, H * 2); return true; }
    pane('#ffe36b'); clip(() => { const up = (1 - smooth(woke / 0.2)) * h * 0.6, Y = y + 3 * u + up, a = Math.min(1, woke / 0.2); p.fill(spline([[x - 18 * u, y + h * 0.6 + up], [x - 11 * u, Y + 12 * u], [x + 11 * u, Y + 12 * u], [x + 18 * u, y + h * 0.6 + up]], true), '#9b3fe0'); p.shape(circle(x, Y, 11 * u), '#e2a98c', 2.2 * u + 0.4, '#1b1036'); p.shape(spline([[x - 12 * u, Y - 4 * u, 1], [x - 4 * u, Y - 20 * u], [x + 16 * u, Y - 18 * u], [x + 12 * u, Y - 4 * u, 1]], true), r < 0.5 ? '#fff' : '#b79aec', 2 * u + 0.4, '#1b1036'); for (const q of [-4, 4]) { p.fill(circle(x + q * u, Y - u, 2.9 * u), '#fff'); p.fill(circle(x + (q - 1.2 * clamp(d / 60, -1, 1)) * u, Y - u, 1.5 * u), '#1b1036'); } p.line({ closed: false, p: [x - 4 * u, Y + 6 * u, x, Y + 5 * u, x + 4 * u, Y + 6.4 * u] }, 1.8 * u, '#1b1036'); void a; });
    if (woke < 0.5) for (const [a, b] of [[-0.8, -1], [0, -1.15], [0.8, -1]]) p.line({ closed: false, p: [x + a * W * 1.5, y + (far ? -b : b) * H * 1.25, x + a * W * 1.8, y + (far ? -b : b) * H * 1.45, x + a * W * 2, y + (far ? -b : b) * H * 1.6] }, 3 * u + 0.8, '#ffe36b', 0.6); return true;
  }
  if (far && eve !== 'ducks' && eve !== 'family') return false; const hop = still ? 0 : v.hik.sinceHic < 0.5 ? Math.sin((v.hik.sinceHic / 0.5) * Math.PI) * 9 * u : 0;
  if (eve === 'ducks') { pane('#e9fbff'); clip(() => { const Y = y + 6 * u - hop, s = 0.92 * u; ctx.translate(x, Y); ctx.scale(d > 0 ? s : -s, s); const w1 = 2.6; p.shape(S('-16,30! -12,8 4,2 20,12 24,30! z'), r < 0.5 ? '#ffd400' : '#fff', w1, P.line); p.shape(circle(-4, -4, 12), r < 0.4 ? '#0b7a4b' : r < 0.7 ? '#ffd400' : '#fff', w1, P.line); p.shape(S('-14,-4 -27,-1 -25,6 -12,4 z'), '#ff9a00', w1, P.line); p.fill(circle(-6, -7, 2.2), r < 0.4 ? '#fff' : INK); if (r > 0.75) p.line(S('-14,-14 -4,-19 8,-13'), 4, '#b5473c'); }); return true; }
  if (eve === 'family') { pane('#ffe9a8'); clip(() => { ctx.translate(x + 2 * u, y + 12 * u - hop * 0.5); ctx.scale(u * 0.86, u * 0.86); const w1 = 2.6, up = v.hik.sinceHic < 1.2, col = ['#ffd400', '#ff8ab3', '#7ec8a0', '#9db7ea'][Math.floor(r * 4)]!; p.shape(S('-26,30! -20,16 20,16 26,30! z'), col, w1, P.line); p.shape(circle(0, 2, 16), '#c98a5a', w1, P.line); if (r > 0.3) p.shape(S('-17,6 0,9 17,6 14,22 0,28 -14,22 z'), '#fff', w1, P.line); p.fill(circle(0, 4, 4.4), '#e8885a'); if (up) for (const q of [-6, 7]) { p.fill(circle(q, -3, 4), '#fff'); p.fill(circle(q - 1, -3, 1.8), INK); } else for (const q of [-6, 7]) p.line({ closed: false, p: [q - 4, -3, q, -1, q + 4, -3] }, 2.4, P.line); p.shape(S('-17,-6 0,-12 17,-6! 14,-22 28,-26 6,-32 -10,-26 z'), r < 0.5 ? '#2742e8' : '#b5473c', w1, P.line); p.fill(circle(29, -25, 4), '#fff'); }); return true; } // the whole family. They all look like that
  if (eve === 'snow') { pane('#ffe58a'); p.line({ closed: false, p: [x, y - H, x, y, x, y + H] }, 2 * u + 0.6, P.line); p.fill(spline([[x - W * 1.2, y + H * 1.12, 1], [x - W * 0.8, y + H * 0.72], [x, y + H * 0.82], [x + W * 0.8, y + H * 0.7], [x + W * 1.2, y + H * 1.12, 1]], true), '#fff'); return true; }
  if (eve === 'birthday' && r < 0.6) { pane('#fff29a'); clip(() => { const Y = y + 4 * u - hop; p.fill(spline([[x - 18 * u, y + h * 0.6], [x - 10 * u, Y + 13 * u], [x + 10 * u, Y + 13 * u], [x + 18 * u, y + h * 0.6]], true), HATC[k % 6 < 0 ? 0 : k % 6]!); p.fill(circle(x, Y, 11 * u), ['#c98a5a', '#ffb48a', '#8a5a3a'][Math.floor(r * 5)]!); p.shape(spline([[x - 9 * u, Y - 7 * u, 1], [x + 2 * u, Y - 30 * u, 1], [x + 9 * u, Y - 8 * u, 1]], true), '#ff7a00', 2 * u, P.line); for (const q of [-4, 4]) p.fill(circle(x + q * u, Y - u, 1.7 * u), INK); p.line({ closed: false, p: [x - 3 * u, Y + 6 * u, x - 14 * u, Y + 6 * u, x - (14 + 9 * (hop > 0 ? 1 : 0)) * u, Y + 6 * u] }, 3 * u, '#7a4be0'); }); return true; } // a paper trumpet, which goes off when he does
  return false;
}
function flyingDuck(p: Pen, f: number, i: number): void {
  const w = 3.6; p.shape(S('-4,24! 26,22! 28,42! -2,43! z'), i % 2 ? '#b5473c' : '#8a5a3a', w); p.line(S('6,23 10,15 16,15 19,22'), w); p.line({ closed: false, p: [12, 14, 6, 6, 2, 2] }, w);
  p.shape(S('-26,-2 -6,-14 20,-10 46,-20! 40,2 14,12 -14,10 z'), '#fff', w); p.shape(circle(-34, -8, 12), '#0b7a4b', w); p.shape(S('-44,-8 -58,-5 -56,1 -42,-1 z'), '#ff9a00', w * 0.8); p.fill(circle(-37, -11, 2.4), '#fff'); p.shape(spline([[-6, -6, 1], [6, -10 - 34 * f], [26, -14 - 40 * f], [22, -4, 1]], true), '#e9f3ff', w);
}

// ---------- in front of the roofs, behind everything that matters ----------
export function eveFront(ctx: Ctx, p: Pen, c: Cam, v: GameView, look: Look): void {
  const eve = v.tonight ?? '', h = v.hik, u = c.w / 390, t = c.calm ? 0.3 : v.t, W = c.w / c.ppm, cam = v.camX * PAR, X = (m: number): number => (m - cam) * c.ppm, Y = (m: number): number => c.ground - m * c.ppm, biro = isBiro(look), ink = biro ? '#1b36b0' : PAL[look].line; p.halo = 0; p.mono = biro ? ink : ''; p.paper = '#fff'; p.ink = ink; p.amp = c.calm ? 0 : 0.6; const lw = 2.6 * u;
  const gust = c.calm ? 0 : h.sinceHic < 0.9 ? Math.exp(-h.sinceHic * 4) * (0.4 + powerOf(h)) : 0;
  switch (eve) {
    case 'birthday': { // flags from house to house. They jump too
      const L = 2.3; for (let i = Math.floor(cam / L) - 1; i * L - cam < W + 0.5; i++) { const a = X(i * L), b = X((i + 1) * L), y0 = Y(3.3 + 0.25 * hash(i, 1)), y1 = Y(3.3 + 0.25 * hash(i + 1, 1)), sag = 26 * u - gust * 34 * u; p.begin(i); p.line(spline([[a, y0], [(a + b) / 2, (y0 + y1) / 2 + sag * 1.2], [b, y1]], false), lw * 0.8); for (let k = 0; k < 6; k++) { const f = (k + 0.5) / 6, x = lerp(a, b, f), y = lerp(y0, y1, f) + sag * 4.6 * f * (1 - f), s = 8.5 * u, r = 0.12 * Math.sin(t * 2 + i + k) + gust * (k % 2 ? 0.8 : -0.8), C = Math.cos(r), N = Math.sin(r), P = (dx: number, dy: number): [number, number] => [x + dx * C - dy * N, y + dx * N + dy * C]; p.begin(k); p.shape(poly([...P(-s, 0), ...P(s, 0), ...P(0, s * 2.1)]), HATC[(i * 6 + k + 600) % 6], lw * 0.7); } }
      break; }
    case 'laundry': { // two storeys of it, from this side of the street to the other
      for (const [row, hang, L, par] of [[1, 4.35, 3.1, 0.38], [0, 3.35, 3.4, 0.5]] as const) { const cm = v.camX * par, XX = (m: number): number => (m - cm) * c.ppm; for (let i = Math.floor(cm / L) - 1; i * L - cm < W + 0.5; i++) { const a = XX(i * L), b = XX((i + 1) * L), y = Y(hang); p.begin(i + row * 9); p.line(spline([[a, y - 6 * u], [(a + b) / 2, y + 8 * u], [b, y - 6 * u]], false), lw * 0.8); for (let k = 0; k < 4; k++) { const f = (k + 0.5) / 4; ctx.save(); ctx.translate(lerp(a, b, f), y + 14 * u * 4 * f * (1 - f) - 6 * u); ctx.scale((c.ppm / 100) * (row ? 0.8 : 1), (c.ppm / 100) * (row ? 0.8 : 1)); const sw = Math.sin(t * 1.7 + i * 2 + k) * 5 + gust * 60; p.begin(k + i * 4); garment(p, ((i * 5 + k * 3 + row) % 7 + 7) % 7, sw, HATC[((i * 4 + k * 5) % 6 + 6) % 6], lw * 100 / c.ppm * 0.9); ctx.restore(); } } }
      break; }
    case 'digging': { // tape along the wall, and helmets that look over it
      for (let i = Math.floor(cam / 2.9) - 1; i * 2.9 - cam < W + 1; i++) if (hash(i, 5) < 0.75) { const x = X(i * 2.9 + 0.8), up = v.hik.big ? 0 : 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2), duckd = h.sinceHic < 0.8 ? smooth(h.sinceHic / 0.08) * (1 - smooth((h.sinceHic - 0.5) / 0.3)) : 0; ctx.save(); ctx.beginPath(); ctx.rect(x - 60 * u, 0, 160 * u, Y(0.955)); ctx.clip(); ctx.translate(x, Y(0.95 + 0.16 * up - 0.62 * duckd)); ctx.scale(c.ppm / 100, c.ppm / 100); p.begin(i); helmet(p, lw * 100 / c.ppm, i, clamp(((h.x - v.camX) * c.ppm - x) / 80, -1, 1)); ctx.restore(); }
      const y = Y(0.87), H = 9 * u, d = ((v.camX * PAR * c.ppm) % (26 * u)); p.begin(3); ctx.fillStyle = biro ? '#fff' : '#ffd400'; ctx.fillRect(0, y, c.w, H); ctx.fillStyle = biro ? ink : '#2b2118'; ctx.beginPath(); for (let x = -d - 26 * u; x < c.w + 26 * u; x += 26 * u) { ctx.moveTo(x, y + H); ctx.lineTo(x + 9 * u, y); ctx.lineTo(x + 21 * u, y); ctx.lineTo(x + 12 * u, y + H); } ctx.fill(); p.line({ closed: false, p: [-5, y, c.w / 2, y + 1, c.w + 5, y] }, lw * 0.6); p.line({ closed: false, p: [-5, y + H, c.w / 2, y + H - 1, c.w + 5, y + H] }, lw * 0.6); break; }
    case 'bins': { // sacks along the wall, and on it, and on each other
      for (let i = Math.floor(cam / 1.5) - 1; i * 1.5 - cam < W + 1; i++) { const x = X(i * 1.5 + 0.6 * hash(i, 1)), n = 1 + Math.floor(hash(i, 2) * 3), hop = gust * 12 * u * (i % 2 ? 1 : 0.6); for (let k = n - 1; k >= 0; k--) { const r = (22 + 7 * hash(i, k)) * u, X0 = x + (k - 1) * r * 1.35, Y0 = Y(0.93) - hop - (k === 1 && n === 3 ? r * 1.1 : 0); p.begin(i * 3 + k); p.shape(spline([[X0 - r, Y0, 1], [X0 - r * 1.05, Y0 - r * 0.9], [X0 - r * 0.2, Y0 - r * 1.5, 1], [X0 + r * 0.2, Y0 - r * 1.5, 1], [X0 + r * 1.05, Y0 - r * 0.8], [X0 + r, Y0, 1]], true), ['#37505a', '#4a6a5e', '#5b5470'][(i + k + 30) % 3], lw); p.line(spline([[X0 - r * 0.5, Y0 - r * 1.85], [X0 - r * 0.1, Y0 - r * 1.5], [X0 + r * 0.45, Y0 - r * 1.9]], false), lw * 1.4); p.line({ closed: false, p: [X0 - r * 0.6, Y0 - r * 0.7, X0 - r * 0.45, Y0 - r * 1.05] }, lw, '#dfeee8'); } }
      break; }
    case 'family': break;
    case 'glasswater': { // on every wall, one after the other. They have heard about him
      for (let i = Math.floor(cam / 0.72) - 1; i * 0.72 - cam < W + 0.3; i++) { const x = X(i * 0.72 + 0.1 * hash(i, 1)), y = Y(0.955), s = 11 * u, wave = Math.sin(t * 3 + i) * 0.8 + gust * 6 * (i % 2 ? 1 : -1); p.begin(i); p.shape(poly([x - s * 0.62, y - s * 1.75, x + s * 0.62, y - s * 1.75, x + s * 0.48, y, x - s * 0.48, y]), '#f0fbff', lw * 0.8); p.fill({ closed: true, p: [x - s * 0.52, y - s * 1.15 + wave, x + s * 0.52, y - s * 1.15 - wave, x + s * 0.4, y - 2, x - s * 0.4, y - 2] }, '#35b6ff'); }
      break; }
    default: break;
  }
  p.mono = ''; p.ink = INK;
}
function garment(p: Pen, k: number, sw: number, col: string, w: number): void { // hangs from 0, 100 long at most. sw: blown to the right at the hem
  const Q = (a: [number, number, number?][]): Shape => spline(a.map(([x, y, z]) => [x + sw * (y / 90), y - Math.abs(sw) * 0.25 * (y / 90), z ?? 1]), true);
  switch (k) {
    case 0: p.shape(Q([[-38, 0], [38, 0], [40, 92], [12, 86, 0], [-14, 94, 0], [-40, 88]]), '#fff', w); p.line(Q([[-20, 4], [-20, 86]]), w * 0.7, col); p.line(Q([[18, 4], [18, 86]]), w * 0.7, col); break; // a sheet
    case 1: p.shape(Q([[-26, 0], [26, 0], [32, 74], [6, 74], [0, 28], [-6, 74], [-32, 74]]), col, w); for (const [x, y] of [[-14, 18], [12, 14], [-20, 46], [20, 48]]) p.fill(circle(x + sw * y / 90, y, 4.4), '#fff'); break; // long johns, with dots
    case 2: for (const d of [-22, 2, 26]) { p.shape(Q([[d - 7, 0], [d + 7, 0], [d + 7, 34], [d - 4, 46, 0], [d - 18, 42, 0], [d - 16, 32, 0], [d - 7, 28]]), d === 2 ? '#fff' : col, w); if (d === 2) p.line(Q([[d - 6, 10], [d + 6, 10]]), w, '#00884f'); } break; // three socks. it is always three
    case 3: p.shape(Q([[-34, 6], [-16, 0], [0, 8, 0], [16, 0], [34, 6], [46, 34], [30, 40], [24, 26], [26, 70], [-26, 70], [-24, 26], [-30, 40], [-46, 34]]), col, w); break; // a shirt
    case 4: p.shape(Q([[-22, 0], [22, 0], [44, 84], [20, 80, 0], [0, 86, 0], [-20, 80, 0], [-44, 84]]), '#ffd400', w); p.line(Q([[-30, 56], [30, 56]]), w * 1.4, '#ff5fa2'); break; // a dress, for somebody wide
    case 5: p.shape(Q([[-30, 0], [30, 0], [34, 30], [10, 34, 0], [0, 46], [-10, 34, 0], [-34, 30]]), '#fff', w); p.line(Q([[-24, 7], [24, 7]]), w, col); break; // pants. enormous
    default: p.shape(Q([[-6, 0], [6, 0], [16, 40], [22, 70], [0, 86, 0], [-22, 70], [-16, 40]]), '#ff8ab3', w); for (const x of [-7, 8]) { p.line({ closed: false, p: [x - 3 + sw * 0.6, 52, x + sw * 0.6, 55, x + 3 + sw * 0.6, 52] }, w * 0.9); } p.line({ closed: false, p: [sw * 0.75 - 5, 66, sw * 0.75, 69, sw * 0.75 + 6, 65] }, w * 0.9); break; // somebody's cousin. he was wet
  }
}
function helmet(p: Pen, w: number, i: number, look: number): void {
  p.shape(circle(0, 6, 20, 22), ['#c98a5a', '#ffb48a', '#8a5a3a'][((i % 3) + 3) % 3], w); for (const x of [-7, 8]) { p.shape(circle(x, 0, 5), '#fff', w * 0.7); p.fill(circle(x + look * 2, 0.5, 2.1), p.ink); } p.shape(circle(1, 8, 5, 4), '#e8885a', w * 0.7); p.line(S('-7,16 0,18 8,15'), w * 0.9);
  p.shape(spline([[-24, -6, 1], [-20, -28], [0, -36], [20, -28], [24, -6, 1]], true), '#ff9a1f', w); p.line(S('-29,-6 0,-9 29,-6'), w * 1.7); p.line(S('-4,-35 -5,-22 -4,-10'), w * 0.9);
}
