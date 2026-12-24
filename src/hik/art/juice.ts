// What happens when he comes down on a thing and it throws him on: the hit, the scraps, the red number, and the cones that come along.
import type { GameView, HikView } from '../contract';
import type { Cam } from './ground';
import { type Pose, drawHat } from './hik';
import { circle, clamp, type Ctx, hash, lerp, moved, type Pen, poly, S, seg, spline } from './pen';
import { BIRO, INK, isBiro, type Look, PAPER, RED } from './places';
import { drawText } from './lettering';

/** The lid he left last. t: seconds ago. */
export interface Ride { n: number; t: number; y: number }
export function rideOf(v: GameView): Ride | undefined {
  let r: Ride | undefined; for (const q of v.lids ?? []) if (!r || q.t < r.t) r = q;
  return r && v.hik.mode !== 'fall' && v.hik.mode !== 'visit' && r.t < 1.25 ? r : undefined;
}
/** Is he on his way up or down from the biggest there is? Read back from how fast he left the ground: 3 m and more. */
export const isBig = (h: HikView): boolean => h.mode === 'air' && !h.spin && (h.vy + 24 * h.sinceHic) ** 2 / 48 > 3;
/** The whole page jumps a little: on a big one, and from the third lid on. */
export function punch(v: GameView, r: Ride | undefined): number {
  const h = v.hik, z = h.sinceHic; if (isBig(h) && z < 0.4) return 0.022 * Math.exp(-z * 9) * Math.cos(z * 26);
  return r && r.n > 2 && r.t < 0.3 ? 0.0035 * Math.min(r.n, 6) * Math.exp(-r.t * 12) : 0;
}

/** 0 → 1 → 0 while a thing is pressed flat, and what it does afterwards. u: 0..1 through it. */
export const pressed = (u: number): number => (u < 0.1 ? 1 : 1 - seg(u, 0.1, 0.22));
export const ringing = (u: number): number => (u < 0.18 ? 0 : Math.sin((u - 0.18) * 19) * Math.exp(-(u - 0.18) * 4.5));
/** The lid claps: wide, then less, then once more for itself. */
export const claps = (u: number): number => (u < 0.14 ? 0 : Math.abs(Math.sin(((u - 0.14) / 0.3) * Math.PI)) * Math.exp(-(u - 0.14) * 2.6));

const SCRAPS = ['#ffffff', '#ffe14d', '#ff8ab3', '#7d95ff', '#ff7a00', '#12a5a0'];
/** Behind him: the white of the hit. At one it is a knock, at three a bang, at five a firework. */
export function hit(p: Pen, x: number, y: number, r: Ride, ppm: number, lw: number, look: Look, calm: boolean): void {
  if (calm || r.t > 0.2) return; const n = Math.min(r.n, 5), ink = isBiro(look) ? BIRO : look === 3 ? '#fff8ea' : INK; p.halo = 0; p.mono = ''; p.amp = 0;
  if (r.t < 0.085) { // two pictures of a star, no more
    const pts = 7 + n, R = ppm * (0.3 + 0.06 * n) * (r.t < 0.034 ? 0.8 : 1.12), star = (k: number): number[] => { const q: number[] = []; for (let i = 0; i < pts * 2; i++) { const a = (i / pts) * Math.PI + 0.2, g = (i % 2 ? 0.5 : 1 + 0.25 * (hash(i, r.n) - 0.5)) * R * k; q.push(x + Math.cos(a) * g * 1.45, y + Math.sin(a) * g * 0.72); } return q; };
    p.begin(r.n); p.shape(poly(star(1)), n > 2 && !isBiro(look) ? '#ffe14d' : '#fff', lw * 1.1, isBiro(look) ? BIRO : INK); if (n > 2) p.fill(poly(star(0.62)), '#fff');
  }
  if (r.t < 0.045) return; const k = 1 - (1 - (r.t - 0.045) / 0.155) ** 2, m = 2 + n; // short lines, out to both sides and never over the way ahead
  for (let i = 0; i < m * 2; i++) { const side = i % 2 ? 1 : -1, a = -0.5 + (Math.floor(i / 2) / (m - 1)) * 0.95, d = ppm * (0.4 + k * (0.24 + 0.05 * n)), l = ppm * (0.1 + 0.035 * n) * (1 - k) * (0.7 + 0.6 * hash(i, 4)); if (l < 1.5) continue; const c = Math.cos(a) * side, s = Math.sin(a) * 0.8; p.line({ closed: false, p: [x + c * d, y + s * d, x + c * (d + l * 0.5), y + s * (d + l * 0.5), x + c * (d + l), y + s * (d + l)] }, lw * (1.1 + 0.12 * n), ink, 0.4); }
}
/** Scraps of the page and drops of ink. They stay where it happened, so they are always behind him. */
export function scraps(ctx: Ctx, p: Pen, lids: NonNullable<GameView['lids']>, c: Cam, gy: (x: number) => number, lookAt: (x: number) => Look, lw: number): void {
  if (c.calm) return; p.halo = 0; p.mono = ''; p.amp = 0;
  for (const q of lids) {
    if (q.t > 0.75 || q.t < 0.03) continue; const n = Math.min(q.n, 5), many = 4 + n * 2.4, look = lookAt((q.x - c.camX) * c.ppm), biro = isBiro(look), t = q.t - 0.03;
    for (let i = 0; i < many; i++) {
      const life = 0.42 + 0.3 * hash(i, q.n, 6); if (t > life) continue;
      const drop = i % 3 === 2, up = 1.6 + (2.2 + 0.35 * n) * hash(i, q.n, 1), out = lerp(-2.5, 1.1, (i + hash(i, q.n, 2)) / many), X = (q.x + (hash(i, 3) - 0.5) * 0.5 + out * t - c.camX) * c.ppm, Y = gy(q.x) - (q.y + up * t - 6.5 * t * t) * c.ppm, z = c.ppm * (0.045 + 0.05 * hash(i, q.n, 5)) * (t > life - 0.12 ? (life - t) / 0.12 : 1); if (z < 0.8) continue;
      if (drop) { const a = Math.atan2(up - 13 * t, out), ca = Math.cos(a), sa = -Math.sin(a); p.begin(i); p.fill(spline([[X - ca * z * 1.9, Y - sa * z * 1.9, 1], [X - sa * z * 0.6, Y + ca * z * 0.6], [X + ca * z * 0.75, Y + sa * z * 0.75], [X + sa * z * 0.6, Y - ca * z * 0.6]], true), biro ? BIRO : look === 3 ? '#fff8ea' : INK); continue; }
      const f = Math.cos(t * 17 + i * 2), a = i + t * (6 + 5 * hash(i, 8)); ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.scale(1, 0.35 + 0.65 * Math.abs(f)); const e = poly([-z, -z * 0.9, z * 0.8, -z, z, z * 0.8, -z * 0.7, z]); p.begin(i); p.fill(e, biro ? '#fff' : SCRAPS[n < 2 ? 0 : i % Math.min(SCRAPS.length, n + 1)]); if (i % 2 === 0 && z > 3) { ctx.strokeStyle = '#9db7ea'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-z * 0.7, 0); ctx.lineTo(z * 0.8, 0); ctx.moveTo(0, -z * 0.8); ctx.lineTo(0, z * 0.8); ctx.stroke(); } p.line(e, lw * 0.5, biro ? BIRO : INK); ctx.restore();
    }
  }
}
/** The red pencil counts, like a teacher. A lid is soon gone past the edge, so the last number waits there, behind him: from three on underlined, at five it gets a tick. Never a ring: a ring means let go here. */
export function numbers(ctx: Ctx, p: Pen, lids: NonNullable<GameView['lids']>, c: Cam, gy: (x: number) => number): void {
  const u = c.w / 390, last = Math.min(...lids.map((q) => q.t));
  for (const q of lids) {
    if (q.t > 1.2 || q.t < 0.07) continue; const old = q.t > last && last > 0.07; if (old && (q.x - c.camX) * c.ppm < 10 * u) continue; const n = Math.min(q.n, 6), size = (27 + 4.5 * n) * u, x = Math.max((q.x - c.camX) * c.ppm, old ? -99 : size * 0.3 + 7 * u), y = gy(q.x) - q.y * c.ppm - (n > 4 ? 17 : n > 2 ? 11 : 5) * u, t = q.t - 0.07, k = c.calm ? 1 : 1 + 0.5 * (1 - seg(t, 0, 0.1)); if (x < -40 || x > c.w + 40) continue;
    ctx.save(); ctx.globalAlpha = 1 - seg(q.t, 1.05, 1.2); ctx.translate(x, y); ctx.scale(k, k); drawText(ctx, String(q.n), 0, 0, size, { weight: 0.17, color: RED, halo: PAPER, align: 'center', seed: 3 + q.n, drunk: 0.8, reveal: c.calm ? 1 : clamp(t / 0.1) });
    p.halo = 0; p.mono = ''; p.amp = 0; const w = size * 0.42 * (q.n > 9 ? 1.5 : 1), more = c.calm ? 1 : seg(t, 0.1, 0.26);
    if (q.n >= 5 && more > 0) { const l = spline([[-10 * u, -size * 0.98], [-3 * u, -size * 0.84, 1], [4 * u, -size * 1.1], [14 * u, -size * 1.42]], false); p.begin(2); p.line(l, 7.5 * u, PAPER, 0.9, 0, more); p.begin(2); p.line(l, 4.4 * u, RED, 0.5, 0, more); }
    if (q.n >= 3 && more > 0) for (const d of q.n > 3 ? [0, 1] : [0]) { const l = { closed: false, p: [-w, 5 * u + d * 6 * u, 0, 4 * u + d * 6 * u, w * 1.1, 2.4 * u + d * 6 * u] }; p.begin(d); p.line(l, 5.4 * u, PAPER, 0.9, 0, more); p.begin(d); p.line(l, 3.6 * u, RED, 0.5, 0, more); }
    ctx.restore();
  }
}

// ---------- the cones that come along ----------
export const HAT_SIZE = [0.94, 0.78, 0.62];
interface Loose { x: number; y: number; vx: number; vy: number; t: number; i: number }
/** Remembers how many there were, because the view only says how many there are. */
export class Hats {
  private n = -1; private x = 0; private t = 0; private on = -9; private down = false; private loose: Loose[] = [];
  /** 0..1: how far the newest one has got on its way up to the others. */
  listen(v: GameView): number {
    const h = v.hik, n = h.hats ?? 0, down = !!h.fall; if (v.t < this.t - 0.05 || h.x < this.x - 2) { this.loose = []; this.n = n; this.on = -9; }
    if (n > this.n && this.n >= 0) this.on = v.t;
    if (n < this.n && !down && !this.down) for (let i = n; i < this.n; i++) this.loose.push({ x: h.x, y: h.y + (h.holding ? 0.95 : 1.25) + 0.15 * i, vx: h.speed * 0.86 - 0.4 * (i - n), vy: 3.6 + (i - n) * 0.8, t: v.t, i });
    this.n = n; this.x = h.x; this.t = v.t; this.down = down; this.loose = this.loose.filter((q) => v.t - q.t < 2.2 && q.x > v.camX - 3); return clamp((v.t - this.on) / 0.3);
  }
  draw(ctx: Ctx, p: Pen, c: Cam, gy: (x: number) => number, lw: number, t: number): void {
    for (const q of this.loose) { // up, over, one hop, and then it sits there and looks after him
      const s = t - q.t, g = 15, T = (q.vy + Math.sqrt(q.vy * q.vy + 2 * g * q.y)) / g, z = s - T, hop = 0.34, y = z < 0 ? q.y + q.vy * s - (g / 2) * s * s : z < hop ? 7 * z * (hop - z) : 0, x = q.x + q.vx * Math.min(s, T) + (z > 0 ? 0.5 * Math.min(z, hop) : 0), rot = c.calm ? 0 : z < 0 ? (s / T) * Math.PI * 4 : z < hop ? 0.35 * Math.sin((z / hop) * Math.PI) : 0;
      const k = (c.ppm / 100) * HAT_SIZE[q.i]; ctx.save(); ctx.translate((x - c.camX) * c.ppm, gy(x) - y * c.ppm - 5 * k); ctx.scale(k, k); ctx.translate(0, -16); ctx.rotate(rot); ctx.translate(0, 16); p.halo = 0; p.begin(4 + q.i); drawHat(p, 0, 0, 0, lw / HAT_SIZE[q.i]); hatFace(p, z < 0 ? 'o' : 'sad', lw); ctx.restore();
    }
  }
}
/** The face of a cone that is a hat. Origin: the middle of its brim. */
export function hatFace(p: Pen, mood: 'shut' | 'o' | 'open' | 'sad', lw: number): void {
  if (p.halo > 0) return; const w = lw * 0.62;
  if (mood === 'shut') { for (const x of [-5, 5]) p.line(moved(S('-3,-1 0,1.4 3,-1'), x, -12), w * 1.3); return; }
  for (const x of [-5, 5.4]) { p.shape(circle(x, -13, x < 0 ? 5.2 : 4.6), '#fff', w, p.ink, 0, 0); p.fill(circle(x + (mood === 'sad' ? 2.4 : 0.4), -12.6, 2), p.ink); }
  if (mood === 'o') p.fill(circle(0.5, -4.5, 2.6, 3), '#5c0a2c');
}
/** They stand on each other, and each of them is half a beat later than the one below. */
export function tower(o: Pose, v: HikView, calm: boolean, join: number): void {
  const n = Math.min(v.hats ?? 0, 3), s = v.stride, t = v.airT, z = v.sinceLand; o.join = join;
  o.hats = Array.from({ length: n }, (_, i): [number, number] => {
    if (v.big) return [3.5, 0.02]; const late = 0.78 * (i + 1);
    if (v.mode === 'air') { const lift = Math.sin(clamp(t * 1.05 - 0.05 * i) * Math.PI) * (3 + 3.5 * i); return [lift, clamp(-v.vy * 0.022, -0.2, 0.2) * (i + 1) * (calm ? 0.4 : 1)]; }
    if (v.mode === 'sit' || v.mode === 'asleep' || v.mode === 'fall') return [v.mode === 'fall' ? 6 : 0, 0.05];
    const at = 0.06 + 0.055 * i, gap = z < at ? 7 * (1 - z / at) + 2 : z < at + 0.16 ? Math.sin(((z - at) / 0.16) * Math.PI) * 3.5 : 0, k = v.holding ? 0.25 : 1; // on the pavement again: they come down one after the other
    return [gap + (v.holding ? 1.5 : 0), 0.05 + Math.sin(s * 0.5 - 1.2 - late) * (0.17 + 0.08 * i) * k * (calm ? 0.5 : 1)];
  });
  if (v.mode === 'sit' || v.mode === 'asleep') o.lay = 1; else if (v.mode === 'fall' && v.fall && v.fall.kind !== 'out' && v.fall.kind !== 'woken') o.lay = clamp((v.fall.t - 0.32) / 0.5);
}
