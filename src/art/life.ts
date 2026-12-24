// Everything that moves without being asked: neighbours who watch, grass, birds, dust, scraps. And the page itself, when it is turned.
import { houseBody, restPose } from '../hik/art/house';
import { canvas, circle, clamp, type Ctx, hash, lerp, Pen, poly, smooth } from '../hik/art/pen';
import { gridPattern } from '../hik/art/places';
import { envOf } from './things';
import { type Hue, INK } from './look';

/** Goes to 1, a little too far, and comes back. */
export const spring = (t: number, d: number): number => { const k = clamp(t / d); return k >= 1 ? 1 : 1 - Math.pow(2, -8 * k) * Math.cos(k * 9.2); };
/** A knock that dies away. */
export const ripple = (t: number, a: number): number => (t <= 0 || t > 0.8 ? 0 : a * Math.exp(-6.5 * t) * Math.sin(t * 21));

export interface Eye { x: number; y: number; r: number; seed: number }
export interface Outside { w: number; h: number; H: number; low: number; s: number; chapter: number; hue: Hue; eyes: Eye[]; time: number; calm: boolean; at: [number, number]; loud: number } // at: what they look at. loud: seconds since a hiccup
const PASS = 27, WALK = 5.2;
/** The street behind the board. She passes by now and then, behind the wall, and only the neighbours notice. */
export function outside(ctx: Ctx, o: Outside): void {
  const { w, H, s, hue, time, calm } = o, p = new Pen(ctx); p.amp = 0; let look = o.at; const q = (time + 9) % PASS, passing = o.chapter < 3 && !calm && q < WALK;
  if (passing) { const k = q / WALK, x = lerp(w + 50, -60, k), hop = Math.abs(Math.sin(k * Math.PI * 9)), z = s * 0.7, wall = H + 5 - 97 * s; look = [x, wall - 40]; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, wall); ctx.clip(); ctx.translate(x, wall + 105 * z - hop * 13); ctx.scale(z, z); ctx.rotate(-0.04 * Math.cos(k * Math.PI * 9)); ctx.translate(-190, 0); const r = restPose(); r.lookX = -1; r.lookY = 0.1; r.lid = 0; r.squash = 0.05 - 0.1 * hop; p.begin(3 + Math.floor(time * 6)); p.amp = 1.4; houseBody(p, r, { ...envOf(hue, clamp(1.5 / z, 4, 10), time, 0, false), night: 1 }); ctx.restore(); p.amp = 0; }
  for (const e of o.eyes) { // they blink, and when it is loud they stare
    const t = calm ? 9 : (time * (0.8 + 0.4 * hash(e.seed, 1)) + hash(e.seed, 2) * 7) % (3.2 + 3 * hash(e.seed, 3)), shut = o.loud < 0.5 ? 0 : t < 0.14 ? 1 : 0, r = e.r * (o.loud < 0.5 && !calm ? 1.22 : 1), dx = look[0] - e.x, dy = look[1] - e.y, d = Math.hypot(dx, dy) || 1;
    if (shut) { ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(e.x - r * 0.8, e.y); ctx.lineTo(e.x + r * 0.8, e.y); ctx.stroke(); continue; }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(e.x + (dx / d) * r * 0.42, e.y + (dy / d) * r * 0.42, r * 0.48, 0, 7); ctx.fill();
  }
  ctx.save(); ctx.lineCap = 'round';
  if (hue.dark) { for (let i = 0; i < 16; i++) { const a = calm ? 0.6 : 0.5 + 0.5 * Math.sin(time * (0.9 + hash(i, 5)) + i * 2), x = hash(i, 51) * w, y = lerp(o.eyes.length ? 10 : 14, H * 0.62, hash(i, 52)), r = 1.2 + 2.6 * a; ctx.globalAlpha = a; ctx.strokeStyle = i % 3 ? '#fff' : '#ffb340'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (!hue.biro && !hue.dark) { // grass leans in the wind, and away from a hiccup
    ctx.strokeStyle = hue.look === 2 ? '#f0609a' : hue.look === 5 ? '#7fb08a' : hue.late ? '#d9924a' : '#4f9a2e'; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i < 26; i++) { const x = hash(i, 31) * w, y = lerp(H + 20, o.low - 10, hash(i, 32)), gust = calm ? 0 : 1.6 * Math.sin(time * 1.6 - x * 0.018) + (o.loud < 0.9 ? 5 * Math.exp(-o.loud * 4) * Math.sin(o.loud * 16) * Math.sign(x - o.at[0]) : 0); for (const d of [-4, 0, 4]) { ctx.moveTo(x + d, y); ctx.quadraticCurveTo(x + d * 1.3 + gust * 0.4, y - 5, x + d * 2 + gust, y - 9); } } ctx.stroke();
  }
  if (!calm && (o.chapter === 0 || o.chapter > 3)) for (const n of [0, 1, 2]) { const c = 23 + o.chapter, k = ((time + n * 0.55 + 4) % c) / 9; if (k > 1) continue; const x = lerp(-20, w + 20, k), y = H * (0.36 + 0.07 * n) + Math.sin(k * 9 + n) * 7, f = Math.sin(time * 13 + n * 2) * 4.5; ctx.strokeStyle = hue.edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 7, y - 2 - f); ctx.quadraticCurveTo(x - 3, y - 3, x, y); ctx.quadraticCurveTo(x + 3, y - 3, x + 7, y - 2 - f); ctx.stroke(); } // three birds, going to work
  if (!calm && o.chapter === 3) { const k = ((time + 5) % 21) / 6.5; if (k < 1) { const x = lerp(-30, w + 30, k), y = H * 0.55 + Math.sin(k * 7) * 22; ctx.translate(x, y); ctx.rotate(Math.cos(k * 7) * 0.3); p.shape(poly([-17, -8, 19, 1, -15, 9, -9, 1]), '#fff', 1.6, hue.ink); p.line(poly([-9, 1, 19, 1], false), 1.2, hue.ink); } } // somebody has folded a page
  ctx.restore();
}
/** Little clouds where he left the stone, or came down on it. */
export function dust(ctx: Ctx, x: number, y: number, t: number, big: number, hue: Hue): void {
  const k = t / (0.3 + 0.16 * big); if (k <= 0 || k >= 1) return; const p = new Pen(ctx), e = 1 - (1 - k) ** 3; p.amp = 0; ctx.save(); ctx.globalAlpha = 1 - k * k; const ink = hue.biro ? hue.ink : hue.dark ? '#0f0b38' : INK;
  for (let i = 0; i < (big < 0.5 ? 2 : 6); i++) { const side = i % 2 ? 1 : -1, d = (10 + 7 * Math.floor(i / 2)) * (0.6 + big) * (0.45 + e), r = (5 - Math.floor(i / 2)) * (0.55 + 0.45 * big) * (1 - 0.6 * k); if (r > 0.6) p.shape(circle(x + side * d, y - Math.floor(i / 2) * 3.5 * big - e * 5, r * 1.15, r), '#fff', 1.4, ink); } ctx.restore();
}
/** Scraps of the page out of a door that is glad. */
export function scraps(ctx: Ctx, x: number, y: number, t: number, n = 18): void {
  if (t <= 0 || t > 1.25) return; const cols = ['#fff', '#ffe14d', '#ff8ab3', '#7d95ff', '#ff7a00', '#2fc987']; ctx.save(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (hash(i, 61) - 0.5) * 2.3, v = 130 + 150 * hash(i, 62), px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 260 * t * t, z = 4 + 4 * hash(i, 63); ctx.save(); ctx.globalAlpha = clamp((1.25 - t) * 3); ctx.translate(px, py); ctx.rotate(t * (4 + 9 * hash(i, 64)) * (i % 2 ? 1 : -1)); ctx.scale(1, Math.cos(t * (9 + 6 * hash(i, 65)))); ctx.fillStyle = cols[i % 6]!; ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.rect(-z, -z * 0.7, z * 2, z * 1.4); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.restore();
}
/** Short lines behind him while he flies. */
export function whoosh(ctx: Ctx, from: [number, number], to: [number, number], a: number, ink: string): void {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy); if (d < 6 || a <= 0) return; const nx = -dy / d, ny = dx / d; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = ink; ctx.lineCap = 'round'; for (const [o, l, lw] of [[-11, 0.75, 2.2], [0, 1, 2.8], [11, 0.6, 2.2]] as const) { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(from[0] + nx * o + dx * (1 - l), from[1] + ny * o + dy * (1 - l)); ctx.lineTo(from[0] + nx * o + dx * 0.72, from[1] + ny * o + dy * 0.72); ctx.stroke(); } ctx.restore();
}

/** Turning a page: what was there is kept as a picture, and peels off towards the spine. */
export class Leaf {
  private c?: HTMLCanvasElement; t = 9; private rtl = false;
  static readonly LONG = 0.62;
  get on(): boolean { return this.t < Leaf.LONG && !!this.c; }
  take(from: HTMLCanvasElement, rtl: boolean): void { const k = Math.min(1, 900 / from.width), w = Math.round(from.width * k), h = Math.round(from.height * k); if (!this.c || this.c.width !== w || this.c.height !== h) this.c = canvas(w, h); const x = this.c.getContext('2d')!; x.drawImage(from, 0, 0, w, h); this.t = 0; this.rtl = rtl; }
  tick(dt: number): void { if (this.t < 9) this.t += dt; }
  draw(ctx: Ctx, w: number, h: number, dpr: number): void {
    if (!this.on) return; const k = smooth(this.t / Leaf.LONG), fold = w * 1.22 * (1 - k) - w * 0.04, tilt = h * 0.16 * Math.sin(Math.min(1, k * 1.25) * Math.PI), top = fold + tilt * 0.55, low = fold - tilt * 0.45, flap = Math.min(w * 0.44, (w - fold) * 0.5) + 6; ctx.save(); if (this.rtl) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    // the shadow it throws on the next page
    const g = ctx.createLinearGradient(fold, 0, fold + 60, 0); g.addColorStop(0, 'rgba(23,19,31,.34)'); g.addColorStop(1, 'rgba(23,19,31,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(top, 0); ctx.lineTo(top + 60, 0); ctx.lineTo(low + 60, h); ctx.lineTo(low, h); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(top, -9); ctx.lineTo(low, h + 9); ctx.lineTo(-9, h + 9); ctx.clip(); if (this.rtl) { ctx.translate(w, 0); ctx.scale(-1, 1); } ctx.drawImage(this.c!, 0, 0, w, h); ctx.restore();
    // the back of it: squared paper, a little see-through, and bent
    const a = top - flap * 0.86, b = low - flap * 1.1; ctx.beginPath(); ctx.moveTo(top, -4); ctx.quadraticCurveTo(top - flap * 0.4, 10, a, 16); ctx.quadraticCurveTo((a + b) / 2 - 12, h / 2, b, h - 10); ctx.quadraticCurveTo(low - flap * 0.4, h - 3, low, h + 4); ctx.closePath(); ctx.save(); ctx.shadowColor = 'rgba(23,19,31,.4)'; ctx.shadowBlur = 16 * dpr; ctx.shadowOffsetX = (this.rtl ? 6 : -6) * dpr; ctx.fillStyle = '#fdfdf8'; ctx.fill(); ctx.restore(); ctx.fillStyle = gridPattern(ctx, 13, dpr); ctx.fill();
    const f = ctx.createLinearGradient(fold - flap, 0, fold, 0); f.addColorStop(0, 'rgba(23,19,31,.02)'); f.addColorStop(0.55, 'rgba(23,19,31,.13)'); f.addColorStop(0.8, 'rgba(255,255,255,.25)'); f.addColorStop(1, 'rgba(23,19,31,.2)'); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
}
