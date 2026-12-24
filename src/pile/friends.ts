// Round friends. The body is drawn once and kept; the face and the arms are drawn every time, so that they can look, reach, sleep and fall in love.
import { canvas, circle, clamp, type Ctx, moved, Pen, S } from '../hik/art/pen';
import { MIME, TRUMPET, WAITER } from './box';
const COL: Record<number, [string, string]> = { 0: ['#ffcdb0', '#eb9d77'], 1: ['#ff8f2a', '#cf5f00'], 2: ['#b98cf5', '#8453cf'], 3: ['#ff5f55', '#c22a26'], 4: ['#ffe24d', '#d6ae00'], 5: ['#2fcf8c', '#118a57'], 6: ['#ee3fa6', '#a9126d'], 7: ['#4d80f5', '#2753c4'], 8: ['#ff8ab3', '#e8427c'], [MIME]: ['#ffffff', '#c9c9d6'], [TRUMPET]: ['#ffb81f', '#d18600'], [WAITER]: ['#4a4468', '#2b2740'] };
export const colour = (k: number): string => COL[k]![0];
const RED = '#e8112d', INK = '#17131f', TAU = Math.PI * 2;
function body(c: Ctx, k: number, lw: number, frame: number, calm: boolean): void {
  const p = new Pen(c), [col, dark] = COL[k]!; p.amp = calm ? 0 : 0.5; p.begin(k * 9 + frame * 5);
  if (k === 1) for (const s of [-1, 1]) { p.shape(moved(S('-9,8 -7,-13 8,2 z'), s * 18, -20, 0, s, 1), col, lw); p.fill(moved(S('-5,4 -4,-6 4,1 z'), s * 18, -19, 0, s, 1), '#ff8ab3'); } if (k === 3) for (const s of [-1, 1]) { p.shape(circle(s * 27, -12, 9), '#8a3b12', lw); p.fill(circle(s * 24, -9, 3), '#ffe14d'); }
  if (k === 8) p.shape(S('-13,-26 -4,-54 0,-57 4,-54 13,-26! z'), '#ff5b04', lw);
  p.shape(circle(0, 0, 29), col, lw); c.save(); c.globalAlpha = 0.6; c.strokeStyle = dark; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 23, -0.4, 1); c.stroke(); c.globalAlpha = 0.55; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 23, 3.5, 4.1); c.stroke(); c.restore();
  if (k === 0) p.line(S('0,-28 -4,-36 4,-40 7,-33 1,-33'), lw, '#8a3b12');
  if (k === 1) { for (const s of [-1, 1]) { p.line({ closed: false, p: [s * 15, 6, s * 27, 3] }, lw * 0.6); p.line({ closed: false, p: [s * 15, 10, s * 27, 11] }, lw * 0.6); } for (const x of [-6, 0, 6]) p.line({ closed: false, p: [x, -28, x * 0.8, -21] }, lw * 1.3, dark); }
  if (k === 2) { p.shape(circle(0, -30, 9, 8), '#f2f2f7', lw); p.shape(S('-24,-14 -16,-27 0,-30 16,-27 24,-14 8,-20 -8,-20 z'), '#f2f2f7', lw); }
  if (k === 3) p.shape(S('-24,-15 -14,-27 0,-30 14,-27 24,-15 6,-19 -8,-18 z'), '#8a3b12', lw);
  if (k === 4) p.shape(moved(S('0,0 -11,-8 -11,7 0,0 11,-8 11,7 z'), 10, -26), '#e8427c', lw);
  if (k === 5) { p.shape(S('-25,-13! -20,-26 0,-33 20,-26 25,-13! z'), '#fff', lw); p.line(S('-9,-29 -8,-15'), lw * 1.6, RED); p.line(S('8,-29 8,-15'), lw * 1.6, RED); }
  if (k === 6) { p.line({ closed: false, p: [-30, -2, -22, -24, 0, -33, 22, -24, 30, -2] }, lw * 2); for (const s of [-1, 1]) p.shape(circle(s * 29, 3, 6, 9), '#ffe14d', lw); }
  if (k === 7) { p.shape(S('-12,-25 -8,-33 8,-33 12,-25 z'), '#7a4a1c', lw); p.line({ closed: false, p: [-13, 7, -5, 4, 0, 6, 5, 4, 13, 7] }, lw * 2.6, '#7a4a1c'); }
  if (k === 8) { p.fill(S('-9,-36 0,-33 9,-36! 6,-46! 0,-44 -6,-46! z'), '#fff'); p.shape(S('-20,-26 0,-29 20,-26 21,-21 0,-18 -21,-21 z'), '#ff5b04', lw); }
  if (k === MIME) { for (const y of [15, 22]) p.line({ closed: false, p: [-24 + (y - 13) * 0.7, y, 0, y + 3, 24 - (y - 13) * 0.7, y] }, lw * 2.2, INK); p.shape(S('-23,-17 -10,-31 14,-30 24,-20 6,-15 z'), INK, lw); p.line(S('4,-31 6,-37'), lw * 1.4); for (const s of [-1, 1]) p.fill(circle(s * 9, -5, 8.2), '#23202e'); }
  if (k === TRUMPET) { p.shape(S('-15,-24! -15,-38! 15,-40! 15,-25! z'), '#d61f3a', lw); p.line(S('-14,-29 14,-30'), lw * 1.6, '#ffe14d'); }
  if (k === WAITER) { p.fill(circle(0, -1, 21, 18), '#ffd9c2'); p.shape(S('-10,17! 0,21! 10,17! 10,27! 0,23! -10,27! z'), RED, lw * 0.8); }
}
export type Look = 'calm' | 'laugh' | 'ouch' | 'near' | 'sleep' | 'love' | 'scared' | 'dizzy' | 'whee' | 'squash';
/** lx, ly: where he looks, -1 to 1. shut: 0 to 1 of a blink. arms: where the hands are, in a body of 30. t: his own clock. */
export interface Face { m: Look; lx: number; ly: number; shut: number; arms?: [number, number, number, number] | undefined; t: number }
export const heart = (c: Ctx, x: number, y: number, r: number): void => { c.beginPath(); c.moveTo(x, y + r * 0.95); c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.15, x, y - r * 0.35); c.bezierCurveTo(x + r * 0.75, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.95); };
function arms(c: Ctx, k: number, a: [number, number, number, number], lw: number): void { c.lineCap = 'round'; for (const [s, x, y] of [[-1, a[0], a[1]], [1, a[2], a[3]]] as const) { for (const [col, w] of [[INK, 6.4 + lw], [COL[k]![0], 5.4]] as const) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(s * 22, 7); c.quadraticCurveTo((s * 22 + x) / 2 + s * 5, (7 + y) / 2 + 3, x, y); c.stroke(); } c.fillStyle = COL[k]![0]; c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill(); c.stroke(); } }
function face(c: Ctx, k: number, f: Face, lw: number): void {
  const r = k === 0 ? 6.6 : 5.6, x = 9, y = -5, line = k === MIME ? '#fff' : INK, m = f.m; c.lineCap = c.lineJoin = 'round';
  const eye = (s: number, big = 0, pupil = 0.5): void => { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = lw * 0.85; c.beginPath(); c.ellipse(s * x, y, r + big, (r + big) * Math.max(0.08, 1 - f.shut), 0, 0, TAU); c.fill(); c.stroke(); if (f.shut > 0.6) return; const q = (r + big) * 0.44; c.fillStyle = INK; c.beginPath(); c.arc(s * x + f.lx * q, y + f.ly * q, r * pupil, 0, TAU); c.fill(); if (pupil > 0.4) { c.fillStyle = '#fff'; c.beginPath(); c.arc(s * x + f.lx * q - r * 0.18, y + f.ly * q - r * 0.2, r * 0.15, 0, TAU); c.fill(); } if (k === 8 && m === 'calm') { c.fillStyle = '#e8427c'; c.beginPath(); c.arc(s * x, y, r + 0.4, Math.PI, TAU); c.fill(); c.stroke(); } };
  const stroke = (w: number, col: string, ...q: number[]): void => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q[0]!, q[1]!); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i]!, q[i + 1]!); c.stroke(); }, both = (g: (s: number) => void): void => { g(-1); g(1); };
  const open = (w: number, h: number, top = 5): void => { c.fillStyle = '#5c0a2c'; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(-w, top); c.lineTo(w, top); c.quadraticCurveTo(w * 0.8, top + h, 0, top + h); c.quadraticCurveTo(-w * 0.8, top + h, -w, top); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff4b6e'; c.beginPath(); c.ellipse(0, top + h * 0.74, w * 0.5, h * 0.22, 0, 0, TAU); c.fill(); };
  const o = (w: number, h: number, q = 9): void => { c.fillStyle = '#5c0a2c'; c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.beginPath(); c.ellipse(0, q, w, h, 0, 0, TAU); c.fill(); c.stroke(); };
  switch (m) {
    case 'calm': both((s) => eye(s)); if (k === 4) { c.strokeStyle = line; c.lineWidth = lw * 1.1; c.beginPath(); c.arc(0, 5, 6, 0.3, 2.84); c.stroke(); } else { c.strokeStyle = line; c.lineWidth = lw; c.beginPath(); c.arc(0, 4.5, 4.6, 0.5, 2.64); c.stroke(); } break;
    case 'laugh': both((s) => stroke(lw * 1.35, line, s * x - 5, y + 2, s * x, y - 4, s * x + 5, y + 2)); open(9.5, 11 + Math.sin(f.t * 26) * 1.6); break;
    case 'ouch': both((s) => eye(s, 2, 0.34)); o(3.6, 4.6); break;
    case 'near': both((s) => { c.fillStyle = '#ff7f9f'; c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.beginPath(); c.arc(s * 15.5, 6.5, 7.4, 0, TAU); c.fill(); c.stroke(); }); both((s) => eye(s, 1.2)); stroke(lw * 1.1, line, -4, 7.5, -1.5, 6, 1.5, 8.5, 4, 7); break;
    case 'sleep': both((s) => { c.strokeStyle = line; c.lineWidth = lw * 1.2; c.beginPath(); c.arc(s * x, y - 1, 5, 0.35, 2.8); c.stroke(); }); { const b = 2.2 + Math.sin(f.t * 2.2) * 1.2; o(b, b); } break;
    case 'love': both((s) => { const z = 6.8 * (1 + 0.13 * Math.sin(f.t * 11)); c.fillStyle = RED; c.strokeStyle = INK; c.lineWidth = lw * 0.7; heart(c, s * x, y, z); c.fill(); c.stroke(); }); open(7, 8); break;
    case 'scared': both((s) => eye(s, 2.2, 0.26)); { const w = Math.sin(f.t * 30) * 0.8; stroke(lw * 1.2, line, -8, 9 + w, -4.5, 7 - w, -1.5, 9.5 + w, 1.5, 7 - w, 4.5, 9.5 + w, 8, 8 - w); } break;
    case 'dizzy': both((s) => { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.beginPath(); c.arc(s * x, y, r + 1.5, 0, TAU); c.fill(); c.stroke(); c.lineWidth = lw * 0.75; c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i * 0.72 + f.t * 9 * s, q = (i / 16) * (r + 0.6); c.lineTo(s * x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); }); stroke(lw * 1.1, line, -6, 9, -2, 7.5, 2, 10, 6, 8); break;
    case 'whee': both((s) => eye(s, 1.8)); open(8.5, 12); break;
    case 'squash': both((s) => stroke(lw * 1.3, line, s * (x + 5), y - 4.5, s * (x - 3.5), y, s * (x + 5), y + 4.5)); stroke(lw * 1.2, line, -6, 9, -3, 7, 0, 9, 3, 7, 6, 9); break;
  }
  if (k === 8) { c.fillStyle = RED; c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.beginPath(); c.arc(0, 1.6, 4.8, 0, TAU); c.fill(); c.stroke(); }
  if (k === 2) { c.strokeStyle = '#c2185b'; c.lineWidth = lw * 0.8; both((s) => { c.beginPath(); c.arc(s * x, y, 8.4, 0, TAU); c.stroke(); }); }
  if (k === TRUMPET) { const g = m === 'near' ? 1.12 : 1; c.save(); c.translate(6, 9); c.scale(g, g); c.fillStyle = '#ffe14d'; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(0, -2); c.lineTo(15, -4); c.lineTo(28, -14); c.lineTo(29, 13); c.lineTo(15, 4); c.lineTo(0, 2); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  if (k === WAITER) { c.fillStyle = '#dfe6f2'; c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.beginPath(); c.ellipse(0, -36, 17, 4, Math.sin(f.t * 3) * 0.1, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffb400'; c.beginPath(); c.rect(-9, -51, 9, 13); c.fill(); c.stroke(); }
}
const shelf = new Map<string, HTMLCanvasElement>(); let spent = 0;
export const newFrame = (): void => { spent = 0; };
/** The body of k, sharp enough for a radius of r. */
function picture(k: number, r: number, frame: number, dpr: number, calm: boolean): HTMLCanvasElement {
  const z = r / 30, q = Math.max(0.3, Math.ceil((z * dpr) / 0.5) * 0.5), f = calm ? 0 : frame % 3, key = `${k}|${f}|${q}${calm}`; let c = shelf.get(key); if (c) return c;
  if (spent > 6) for (const [n, v] of shelf) if (n.startsWith(`${k}|`)) return v;
  const t = performance.now(); if (shelf.size > 200) { let n = 70; for (const [i, v] of shelf) { v.width = 0; shelf.delete(i); if (!--n) break; } } c = canvas(Math.ceil(84 * q), Math.ceil(100 * q)); const g = c.getContext('2d')!; g.scale(q, q); g.translate(42, 64); body(g, k, clamp(2.4 / z, 1.3, 4), f, calm); shelf.set(key, c); spent += performance.now() - t; return c;
}
let warmed = 0;
/** One picture ahead of time, so that nobody has to be drawn in the middle of the fun. False when all are there. */
export function warm(s: number, dpr: number, calm: boolean): boolean { const all = 9 * 4; if (warmed >= all) return false; const i = warmed++, k = i % 9, round = Math.floor(i / 9), size = [15, 21, 28, 36, 45, 55, 66, 79, 94][k]!; if (round < 3) picture(k, size * s, round, dpr, calm); else picture(k, 11, 0, dpr, calm); return true; }
const PLAIN: Face = { m: 'calm', lx: 0, ly: 0.2, shut: 0, t: 0 };
/** Draws one where the page is now moved to: middle at 0,0, already turned and squeezed. */
export function here(c: Ctx, r: number, k: number, f: Face, frame: number, dpr: number, calm: boolean): void {
  if (r < 1) return; const z = r / 30, lw = clamp(2.3 / z, 1.2, 4); c.save(); c.scale(z, z); if (f.arms) arms(c, k, f.arms, lw * 0.8); c.drawImage(picture(k, r, frame, dpr, calm), -42, -64, 84, 100); face(c, k, f, lw); c.restore();
}
export function friend(c: Ctx, x: number, y: number, r: number, k: number, f: Partial<Face>, frame: number, dpr: number, calm: boolean, a = 0, sx = 1, sy = 1): void { c.save(); c.translate(x, y); if (a) c.rotate(a); if (sx !== 1 || sy !== 1) c.scale(sx, sy); here(c, r, k, { ...PLAIN, ...f }, frame, dpr, calm); c.restore(); }
