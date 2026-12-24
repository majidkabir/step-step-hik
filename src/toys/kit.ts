// What the three small games share: Hik, letters, bits that fly about, and noise.
import { drawHik } from '../hik/art/hik';
import { drawText, measureText } from '../hik/art/lettering';
import { clamp, type Ctx, hash, Pen, poly, circle } from '../hik/art/pen';
import { pose } from '../art/scenes';
import { shout, shoutWidth } from '../art/shout';
import type { Sound } from '../audio/index';
export const INK = '#17131f', RED = '#e8112d', BUTTER = '#ffe36b';
export interface Env { w: number; h: number; dpr: number; top: number; bottom: number; time: number; calm: boolean; best: number; sound: Sound; motor(ms: number): void }
export interface Toy { over: string; score: number; start(e: Env): void; tick(dt: number): void; down(x: number, y: number): void; move(x: number, y: number): void; up(x: number, y: number): void; draw(c: Ctx): void }
export const SCALE = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90], NOISES = ['plain', 'squeak', 'cork', 'whistle', 'croak', 'yodel', 'sneeze', 'double', 'horse', 'hollow'];
export const text = (c: Ctx, t: string, x: number, y: number, size: number, o: Parameters<typeof drawText>[5] = {}): void => { drawText(c, t, x, y, size, { align: 'center', weight: 0.15, color: INK, seed: t.length, ...o }); };
export const fit = (t: string, size: number, room: number): number => { const m = measureText(t, size, { weight: 0.17 }).width; return m > room ? (size * room) / m : size; };
export const shadow = (c: Ctx, x: number, y: number, r: number, a = 0.22): void => { c.save(); c.globalAlpha *= a; c.fillStyle = '#3a1c40'; c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, 0, 7); c.fill(); c.restore(); };
export function hik(e: Env, c: Ctx, x: number, y: number, size: number, more: Parameters<typeof pose>[2] = {}): void { const step = e.calm ? 0 : Math.floor(e.time * 7) % 6, k = size / 100, lw = clamp(2.2 / k, 2.6, 4.6), q = pose({ ctx: c, w: e.w, h: e.h, dpr: e.dpr, top: e.top, bottom: e.bottom, calm: e.calm, step, ended: false }, {}, { noMug: true, ...more }); c.save(); c.translate(x, y); c.scale(k, k); const p = new Pen(c); p.halo = 1.6 / k; p.amp = 0; p.begin(9); drawHik(p, q, lw); p.halo = 0; p.amp = e.calm ? 0 : 0.7; p.begin(9 + step); drawHik(p, q, lw); c.restore(); }
interface Bit { k: 'puff' | 'word' | 'hik' | 'scrap'; x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; text: string; col: string }
/** Dust, words and scraps of paper. */
export class Bits {
  list: Bit[] = [];
  private add(b: Partial<Bit> & { k: Bit['k']; x: number; y: number }): void { this.list.push({ vx: 0, vy: 0, t: 0, life: 0.5, size: 10, text: '', col: '#fff', ...b }); if (this.list.length > 160) this.list.shift(); }
  puff(x: number, y: number, n = 7, v = 120): void { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + Math.random(); this.add({ k: 'puff', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4, size: 5 + Math.random() * 6 }); } }
  scraps(x: number, y: number, n = 14, v = 260): void { const cols = ['#fff', '#ffe14d', '#ff8ab3', '#7d95ff', '#ff7a00', '#2fc987']; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.add({ k: 'scrap', x, y, vx: Math.cos(a) * v * Math.random(), vy: Math.sin(a) * v - 120, life: 0.9, size: 4 + Math.random() * 4, col: cols[i % 6]! }); } }
  word(t: string, x: number, y: number, size = 22, col = INK): void { this.add({ k: 'word', x, y, vy: -46, text: t, size, col, life: 0.95 }); }
  hik(x: number, y: number, size = 40, col = RED): void { this.add({ k: 'hik', x, y, size, col, life: 0.55 }); }
  tick(dt: number): void { for (const b of this.list) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.k === 'puff') { b.vx *= 0.92; b.vy *= 0.92; } if (b.k === 'scrap') b.vy += 700 * dt; } this.list = this.list.filter((b) => b.t < b.life); }
  draw(c: Ctx, w: number, dy = 0): void { for (const b of this.list) { const f = clamp((b.life - b.t) * 6), y = b.y + dy; c.save(); c.globalAlpha = f; if (b.k === 'puff') { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.arc(b.x, y, b.size * (1 - 0.6 * (b.t / b.life)), 0, 7); c.fill(); c.stroke(); } else if (b.k === 'scrap') { c.translate(b.x, y); c.rotate(b.t * 9 + b.size); c.scale(1, Math.cos(b.t * 12 + b.size)); c.fillStyle = b.col; c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.rect(-b.size, -b.size * 0.7, b.size * 2, b.size * 1.4); c.fill(); c.stroke(); } else if (b.k === 'word') { const z = b.size * (b.t < 0.1 ? 0.6 + b.t * 4 : 1), W = measureText(b.text, z, { weight: 0.17 }).width / 2 + 8; text(c, b.text, clamp(b.x, W, w - W), y, z, { weight: 0.17, color: b.col, halo: '#fff', rim: 34 }); } else { const W = shoutWidth(b.size); c.translate(clamp(b.x, W / 2 + 4, w - W / 2 - 4), y); c.rotate((hash(b.size, 3) - 0.5) * 0.3); shout(c, -W / 2, 0, b.size, b.col, '#fff', 3.4, b.t); } c.restore(); } }
}
export const say = (e: Env, seed: number, gain = 0.4, rate = 1): void => e.sound.play(`hic:${NOISES[Math.floor(hash(seed, 7) * NOISES.length)]}`, gain, 0, rate * (0.95 + hash(seed, 2) * 0.2));
export const note = (e: Env, n: number, gain = 0.32): void => e.sound.play(`inst:reed:${SCALE[Math.min(SCALE.length - 1, Math.max(0, n))]}`, gain);
export const panel = (p: Pen, x: number, y: number, w: number, h: number, col: string, lw = 2.8): void => p.shape(poly([x, y, x + w, y - 1, x + w - 1, y + h, x + 1, y + h]), col, lw);
export { circle, poly };
