// Behind the box: one of Hik's five streets, and whoever happens to be walking there. They do hear him.
import { canvas, clamp, type Ctx, hash } from '../hik/art/pen';
import { buildNear, buildSky } from '../hik/art/places';
import { HUES } from '../art/look';
import { put } from '../party/people';
import type { Kind } from '../party/rules';
import { shadow } from '../toys/kit';
import type { Fx } from './fx';
/** Which street, how late, and which part of it. The first one is the evening it all began. */
const NIGHTS = [[1, true, 0], [2, false, 1], [3, false, 2], [1, false, 2], [2, false, 3], [5, false, 0]] as const;
export const groundOf = (night: number): string => ['#f7c98f', '#ffa9cb', '#2a2178', '#8ecb5f', '#ffa9cb', '#c9e3bd'][(night - 1) % NIGHTS.length]!;
export const isDark = (night: number): boolean => (night - 1) % NIGHTS.length === 2;
const PAD = 26;
export class Street {
  private now: HTMLCanvasElement | undefined; private making: Generator<undefined, HTMLCanvasElement> | undefined; private key = '';
  /** Draws a little of the picture every frame, so that nothing stands still while it is made. */
  prepare(night: number, w: number, h: number, ground: number, dpr: number, all = false): void {
    const key = `${(night - 1) % NIGHTS.length}|${Math.round(w)}|${Math.round(h)}|${dpr.toFixed(2)}`; if (key !== this.key) { this.key = key; this.making = this.make(night, w, h, ground, Math.min(dpr, 2)); }
    const end = performance.now() + (all ? 1e9 : 7); while (this.making && performance.now() < end) { const r = this.making.next(); if (r.done) { if (this.now) this.now.width = 0; this.now = r.value; this.making = undefined; } }
  }
  get ready(): boolean { return !this.making && !!this.now; }
  private *make(night: number, w: number, h: number, g: number, dpr: number): Generator<undefined, HTMLCanvasElement> {
    const [look, late, idx] = NIGHTS[(night - 1) % NIGHTS.length]!, hue = HUES.find((q) => q.look === look && q.late === late)!, W = w + PAD * 2, out = canvas(W * dpr, h * dpr), x = out.getContext('2d')!; x.scale(dpr, dpr); x.fillStyle = hue.ground; x.fillRect(0, 0, W, h);
    const sky = yield* buildSky(look, Math.ceil(W), Math.ceil(g + 8), 60, Math.ceil(g), dpr, late); x.drawImage(sky, 0, 0, W, g + 8); yield; const k = (g * 0.62) / 470, t = yield* buildNear(look, idx, late, k * dpr, (q) => q); for (let X = -hash(night, 3) * 200 * k; X < W; X += 900 * k) x.drawImage(t.c, X - t.pad * k, g - t.top * k, t.c.width / dpr, t.c.height / dpr);
    x.fillStyle = hue.stone2; x.fillRect(0, g, W, h - g); x.strokeStyle = hue.edge; x.lineWidth = 3; x.beginPath(); x.moveTo(0, g); x.lineTo(W, g + 1); x.stroke(); x.strokeStyle = hue.side; x.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const X = (i + 0.3) * (W / 8); x.beginPath(); x.moveTo(X, g + 2); x.lineTo(X - 14, h); x.stroke(); }
    x.globalAlpha = 0.2; x.fillStyle = look === 3 ? '#1b1550' : '#fff'; x.fillRect(0, 0, W, g); return out;
  }
  draw(c: Ctx, w: number, h: number, night: number, dx: number, dy: number): void { if (this.now) c.drawImage(this.now, -PAD + clamp(dx, -PAD, PAD), dy, w + PAD * 2, h); else { c.fillStyle = groundOf(night); c.fillRect(-PAD, 0, w + PAD * 2, h); } }
}
interface One { kind: Kind; seed: number; x: number; d: number; v: number; y: number; vy: number; rot: number; scared: number; t: number; said: number }
const WHO: Kind[] = ['granny', 'cat', 'trumpet', 'plain', 'waiter', 'late', 'baby', 'plain', 'prof', 'dj', 'skid', 'plain', 'photo', 'social'];
/** People on the pavement. A hiccup makes them jump, a big one turns them over. */
export class Passers {
  list: One[] = []; private next = 2.5; private n = Math.floor(Math.random() * 99);
  tick(dt: number, w: number, y: number, fx: Fx, calm: boolean): void {
    this.next -= dt; if (this.next <= 0 && this.list.length < 3) { this.next = 4 + Math.random() * 6; const d = Math.random() < 0.5 ? 1 : -1, kind = WHO[this.n % WHO.length]!; this.list.push({ kind, seed: ++this.n, x: d > 0 ? -34 : w + 34, d, v: kind === 'granny' || kind === 'prof' ? 24 : kind === 'cat' || kind === 'skid' ? 78 : 42, y: 0, vy: 0, rot: 0, scared: 0, t: 0, said: 0 }); }
    for (const o of this.list) { o.t += dt; o.scared = Math.max(0, o.scared - dt); o.x += o.d * o.v * (o.y > 0 ? 0.6 : o.scared > 0 ? 2.6 : 1) * dt; if (o.y > 0 || o.vy > 0) { o.vy -= 900 * dt; o.y += o.vy * dt; if (Math.abs(o.rot) > 0) o.rot += Math.sign(o.rot) * 11 * dt; if (o.y <= 0) { o.y = 0; o.vy = 0; o.rot = 0; fx.puffs(o.x, y, 4, 50, 4); } } if (o.kind === 'trumpet' && !calm && o.t > o.said) { o.said = o.t + 0.55; fx.add('note', o.x + o.d * 22, y - 44, { vx: o.d * 20, vy: -50, life: 1.1, col: INKS[o.seed % 3]! }); } }
    this.list = this.list.filter((o) => o.x > -60 && o.x < w + 60);
  }
  /** Somebody hiccuped. */
  hear(power: number, fx: Fx, y: number): void { for (const o of this.list) { if (power < 0.25) { o.scared = 0.3; continue; } o.vy = 150 + 220 * power; o.y = 0.1; o.scared = 0.6 + power; if (power > 0.7) o.rot = 0.01 * o.d; fx.word('!', o.x, y - 74, 26, '#e8112d', { life: 0.6 }); } }
  draw(c: Ctx, y: number, dpr: number, calm: boolean): void { for (const o of this.list) { const step = calm || o.y > 0 || o.kind === 'skid' ? 0 : Math.abs(Math.sin(o.t * (o.scared > 0 ? 19 : 9))) * 4; shadow(c, o.x, y + 1, 15); put(c, o.kind, o.seed, o.y > 0 ? 'hic' : o.scared > 0 ? 'ouch' : 'calm', calm ? 0 : Math.floor(o.t * 4) % 3, o.x, y - o.y - step, 0.56, dpr, o.d, 1, o.rot + (calm ? 0 : Math.sin(o.t * 9) * 0.06)); } }
}
const INKS = ['#ff7a00', '#e8427c', '#7a4be0'];
