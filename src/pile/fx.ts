// Everything small that flies about.
import { clamp, type Ctx, hash } from '../hik/art/pen';
import { measureText } from '../hik/art/lettering';
import { INK, RED, text } from '../toys/kit';
import { shout, shoutWidth } from '../art/shout';
import { heart } from './friends';
export type Kind = 'puff' | 'star' | 'heart' | 'note' | 'zzz' | 'drop' | 'scrap' | 'ring' | 'feather' | 'spark' | 'fly' | 'word' | 'flash' | 'hik' | 'steam';
interface P { k: Kind; x: number; y: number; vx: number; vy: number; g: number; drag: number; t: number; life: number; size: number; col: string; rot: number; vr: number; text: string; tx: number; ty: number; done?: (() => void) | undefined; seed: number }
export const PAPER = ['#ffffff', '#ffe14d', '#ff8ab3', '#7d95ff', '#ff7a00', '#2fc987'];
const TAU = Math.PI * 2, R = Math.random;
const star = (c: Ctx, r: number): void => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
export class Fx {
  list: P[] = []; private n = 0; private soon: { t: number; go: () => void }[] = [];
  add(k: Kind, x: number, y: number, o: Partial<P> = {}): void { if (this.list.length > 260) this.list.splice(0, 20); this.list.push({ k, x, y, vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: 0.6, size: 8, col: '#fff', rot: 0, vr: 0, text: '', tx: 0, ty: 0, seed: ++this.n, ...o }); }
  after(t: number, go: () => void): void { this.soon.push({ t, go }); }
  puffs(x: number, y: number, n = 7, v = 120, size = 6): void { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(); this.add('puff', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 5, life: 0.45 + R() * 0.15, size: size + R() * size }); } }
  stars(x: number, y: number, n: number, v: number, col: string, size = 8): void { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R() * 0.5; this.add('star', x, y, { vx: Math.cos(a) * v * (0.6 + R() * 0.6), vy: Math.sin(a) * v * (0.6 + R() * 0.6) - 40, g: 520, drag: 1.2, life: 0.75 + R() * 0.3, size: size * (0.6 + R() * 0.7), col: i % 3 ? col : '#fff', rot: R() * 6, vr: (R() - 0.5) * 14 }); } }
  scraps(x: number, y: number, n = 16, v = 320, up = -0.5): void { for (let i = 0; i < n; i++) { const a = R() * TAU; this.add('scrap', x, y, { vx: Math.cos(a) * v * R(), vy: (Math.sin(a) + up) * v * (0.4 + R() * 0.6), g: 620, drag: 1.1, life: 1.3 + R() * 0.7, size: 4 + R() * 4, col: PAPER[i % 6]!, rot: R() * 6, vr: 6 + R() * 8 }); } }
  /** Paper out of both corners of the box. */
  cannon(x0: number, x1: number, y: number): void { for (const [x, d] of [[x0, 1], [x1, -1]] as const) for (let i = 0; i < 16; i++) this.add('scrap', x, y, { vx: d * (60 + R() * 240), vy: -300 - R() * 420, g: 700, drag: 0.9, life: 1.6 + R() * 0.7, size: 4 + R() * 4, col: PAPER[i % 6]!, rot: R() * 6, vr: 6 + R() * 8 }); }
  ring(x: number, y: number, size: number, col = '#fff', life = 0.45): void { this.add('ring', x, y, { size, col, life }); }
  flash(x: number, y: number, size: number): void { this.add('flash', x, y, { size, life: 0.16 }); }
  hearts(x: number, y: number, n = 1): void { for (let i = 0; i < n; i++) this.add('heart', x + (R() - 0.5) * 12, y, { vx: (R() - 0.5) * 40, vy: -46 - R() * 40, life: 1 + R() * 0.4, size: 5 + R() * 4, col: i % 3 ? RED : '#ff5fa2' }); }
  firework(x: number, y: number, col = PAPER[1 + Math.floor(R() * 5)]!): void { this.flash(x, y, 30); const n = 22; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, v = i % 2 ? 250 : 165; this.add('spark', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 190, drag: 1.9, life: 0.85 + R() * 0.25, size: 3.4, col: i % 2 ? col : '#fff' }); } }
  word(t: string, x: number, y: number, size = 22, col = INK, o: Partial<P> = {}): void { this.add('word', x, y, { vy: -52, text: t, size, col, life: 1, ...o }); }
  hik(x: number, y: number, size: number, col = RED, o: Partial<P> = {}): void { this.add('hik', x, y, { size, col, life: 0.6, ...o }); }
  /** A star that knows where it is going. */
  to(x: number, y: number, tx: number, ty: number, col: string, wait = 0, done?: () => void): void { this.add('fly', x, y, { tx, ty, col, size: 8, life: 0.5, t: -wait, done, rot: R() * 6, vr: 9, vx: (R() - 0.5) * 160 }); }
  tick(dt: number): void {
    for (const s of this.soon) s.t -= dt; const now = this.soon.filter((s) => s.t <= 0); this.soon = this.soon.filter((s) => s.t > 0); for (const s of now) s.go();
    for (const p of this.list) { p.t += dt; if (p.t < 0) continue; p.rot += p.vr * dt; if (p.k === 'fly') { if (p.t >= p.life) p.done?.(); continue; } p.vy += p.g * dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; } this.list = this.list.filter((p) => p.t < p.life);
  }
  draw(c: Ctx, w: number): void {
    for (const p of this.list) { if (p.t < 0) continue; const u = p.t / p.life, fade = clamp((1 - u) * 4); c.save(); c.globalAlpha = fade; c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = c.lineJoin = 'round';
      switch (p.k) {
        case 'puff': case 'steam': c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, p.size * (p.k === 'steam' ? 0.5 + u * 1.2 : 1 - 0.65 * u), 0, TAU); c.fill(); c.stroke(); break;
        case 'star': c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; star(c, p.size * (1 - u * 0.4)); c.fill(); c.stroke(); break;
        case 'heart': c.translate(p.x + Math.sin(p.t * 7 + p.seed) * 4, p.y); c.fillStyle = p.col; heart(c, 0, 0, p.size * Math.min(1, u * 6)); c.fill(); c.stroke(); break;
        case 'note': c.translate(p.x + Math.sin(p.t * 6 + p.seed) * 5, p.y); c.rotate(Math.sin(p.t * 5 + p.seed) * 0.3); c.fillStyle = p.col; c.beginPath(); c.ellipse(-3, 6, 5, 4, -0.3, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(1.5, 5); c.lineTo(1.5, -11); c.quadraticCurveTo(9, -9, 8, -2); c.stroke(); break;
        case 'zzz': text(c, 'Z', p.x + Math.sin(p.t * 3) * 6, p.y, p.size * (0.6 + u * 0.7), { color: '#fff', halo: INK, rim: 26 }); break;
        case 'drop': c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2); c.fillStyle = '#8fdcff'; c.beginPath(); c.moveTo(0, -p.size); c.quadraticCurveTo(p.size * 0.9, p.size * 0.5, 0, p.size * 0.7); c.quadraticCurveTo(-p.size * 0.9, p.size * 0.5, 0, -p.size); c.fill(); c.stroke(); break;
        case 'scrap': c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.t * 11 + p.seed)); c.fillStyle = p.col; c.beginPath(); c.rect(-p.size, -p.size * 0.65, p.size * 2, p.size * 1.3); c.fill(); c.lineWidth = 1; c.stroke(); break;
        case 'ring': { const e = 1 - (1 - u) ** 3; c.strokeStyle = p.col; c.lineWidth = 1.5 + Math.min(15, p.size * 0.14) * (1 - u); c.globalAlpha = (1 - u) * 0.8; c.beginPath(); c.arc(p.x, p.y, p.size * (0.25 + 0.75 * e), 0, TAU); c.stroke(); break; }
        case 'feather': c.translate(p.x + Math.sin(p.t * 5 + p.seed) * 10, p.y); c.rotate(Math.sin(p.t * 5 + p.seed) * 0.9); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 8, 3, 0, 0, TAU); c.fill(); c.lineWidth = 1.2; c.stroke(); break;
        case 'spark': c.strokeStyle = p.col; c.lineWidth = p.size * (1 - u * 0.6); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07); c.stroke(); break;
        case 'flash': c.globalAlpha = 1 - u; c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, p.size * (0.7 + u * 0.5), 0, TAU); c.fill(); break;
        case 'fly': { const e = u * u, x = p.x + (p.tx - p.x) * e + p.vx * Math.sin(u * Math.PI) * 0.5, y = p.y + (p.ty - p.y) * e - Math.sin(u * Math.PI) * 26; c.globalAlpha = 1; c.translate(x, y); c.rotate(p.rot); c.fillStyle = p.col; star(c, p.size * (1 - u * 0.35)); c.fill(); c.stroke(); break; }
        case 'word': { const b = p.t < 0.24 ? 1 + Math.sin((p.t / 0.24) * Math.PI) * 0.4 - (1 - p.t / 0.24) * 0.6 : 1, W = measureText(p.text, p.size, { weight: 0.17 }).width / 2 + 8; c.translate(clamp(p.x, W, w - W), p.y); c.rotate((hash(p.seed, 3) - 0.5) * 0.22); c.scale(b, b); text(c, p.text, 0, 0, p.size, { weight: 0.18, color: p.col, halo: '#fff', rim: 36 }); break; }
        case 'hik': { const W = shoutWidth(p.size), b = 1 + 0.25 * Math.exp(-p.t * 9) * Math.cos(p.t * 30); c.translate(clamp(p.x, W / 2 + 4, w - W / 2 - 4), p.y); c.rotate(p.rot + (hash(p.seed, 3) - 0.5) * 0.24); c.scale(b, b); shout(c, -W / 2, 0, p.size, p.col, '#fff', Math.max(3.4, p.size * 0.06), p.t, p.seed % 7); break; }
      } c.restore(); }
  }
}
