// Round friends. Each is drawn once for every size and mood, and then only moved about.
import { canvas, circle, clamp, type Ctx, moved, Pen, S } from '../hik/art/pen';
import { face, type Mood } from '../party/people';
import { MIME, TRUMPET, WAITER } from './box';
const COL: Record<number, [string, string]> = { 0: ['#ffcdb0', '#eb9d77'], 1: ['#ff8f2a', '#cf5f00'], 2: ['#b98cf5', '#8453cf'], 3: ['#ff5f55', '#c22a26'], 4: ['#ffe24d', '#d6ae00'], 5: ['#2fcf8c', '#118a57'], 6: ['#ee3fa6', '#a9126d'], 7: ['#4d80f5', '#2753c4'], 8: ['#ff8ab3', '#e8427c'], [MIME]: ['#ffffff', '#c9c9d6'], [TRUMPET]: ['#ffb81f', '#d18600'], [WAITER]: ['#37324f', '#17131f'] };
export const colour = (k: number): string => COL[k]![0];
const RED = '#e8112d', INK = '#17131f';
function draw(c: Ctx, k: number, m: Mood, lw: number, frame: number, calm: boolean): void {
  const p = new Pen(c), [col, dark] = COL[k]!; p.amp = calm ? 0 : 0.5; p.begin(k * 9 + frame * 5);
  if (k === 1) for (const s of [-1, 1]) { p.shape(moved(S('-9,8 -7,-13 8,2 z'), s * 18, -20, 0, s, 1), col, lw); p.fill(moved(S('-5,4 -4,-6 4,1 z'), s * 18, -19, 0, s, 1), '#ff8ab3'); } if (k === 3) for (const s of [-1, 1]) { p.shape(circle(s * 27, -12, 9), '#8a3b12', lw); p.fill(circle(s * 24, -9, 3), '#ffe14d'); }
  if (k === 8) p.shape(S('-13,-26 -4,-54 0,-57 4,-54 13,-26! z'), '#ff5b04', lw);
  p.shape(circle(0, 0, 29), col, lw); c.save(); c.globalAlpha = 0.6; c.strokeStyle = dark; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 23, -0.4, 1); c.stroke(); c.restore();
  if (k === 0) p.line(S('0,-28 -4,-36 4,-40 7,-33 1,-33'), lw, '#8a3b12');
  if (k === 1) { for (const s of [-1, 1]) { p.line({ closed: false, p: [s * 15, 6, s * 27, 3] }, lw * 0.6); p.line({ closed: false, p: [s * 15, 10, s * 27, 11] }, lw * 0.6); } for (const x of [-6, 0, 6]) p.line({ closed: false, p: [x, -28, x * 0.8, -21] }, lw * 1.3, dark); }
  if (k === 2) { p.shape(circle(0, -30, 9, 8), '#f2f2f7', lw); p.shape(S('-24,-14 -16,-27 0,-30 16,-27 24,-14 8,-20 -8,-20 z'), '#f2f2f7', lw); }
  if (k === 3) p.shape(S('-24,-15 -14,-27 0,-30 14,-27 24,-15 6,-19 -8,-18 z'), '#8a3b12', lw);
  if (k === 4) p.shape(moved(S('0,0 -11,-8 -11,7 0,0 11,-8 11,7 z'), 10, -26), '#e8427c', lw);
  if (k === 5) { p.shape(S('-25,-13! -20,-26 0,-33 20,-26 25,-13! z'), '#fff', lw); p.line(S('-9,-29 -8,-15'), lw * 1.6, RED); p.line(S('8,-29 8,-15'), lw * 1.6, RED); }
  if (k === 6) { p.line({ closed: false, p: [-30, -2, -22, -24, 0, -33, 22, -24, 30, -2] }, lw * 2); for (const s of [-1, 1]) p.shape(circle(s * 29, 3, 6, 9), '#ffe14d', lw); }
  if (k === 7) { p.shape(S('-12,-25 -8,-33 8,-33 12,-25 z'), '#7a4a1c', lw); p.line({ closed: false, p: [-13, 9, -5, 6, 0, 8, 5, 6, 13, 9] }, lw * 2.6, '#7a4a1c'); }
  if (k === 8) { p.fill(S('-9,-36 0,-33 9,-36! 6,-46! 0,-44 -6,-46! z'), '#fff'); p.shape(S('-20,-26 0,-29 20,-26 21,-21 0,-18 -21,-21 z'), '#ff5b04', lw); }
  if (k === MIME) { for (const y of [13, 21]) p.line({ closed: false, p: [-24 + (y - 13) * 0.7, y, 0, y + 3, 24 - (y - 13) * 0.7, y] }, lw * 2.2, INK); p.shape(S('-23,-17 -10,-31 14,-30 24,-20 6,-15 z'), INK, lw); p.line(S('4,-31 6,-37'), lw * 1.4); }
  if (k === TRUMPET) { p.shape(S('-15,-24! -15,-38! 15,-40! 15,-25! z'), '#d61f3a', lw); p.line(S('-14,-29 14,-30'), lw * 1.6, '#ffe14d'); }
  if (k === WAITER) { p.fill(circle(0, -1, 21, 18), '#ffd9c2'); p.shape(S('-10,17! 0,21! 10,17! 10,27! 0,23! -10,27! z'), RED, lw * 0.8); }
  face(p, -5, 25, m, lw, k === 0 ? 'baby' : k === MIME ? 'copy' : 'plain', k);
  if (k === 8) p.shape(circle(0, 3, 5), RED, lw); if (k === TRUMPET) { p.shape(S('5,7! 20,5! 33,-5! 34,22! 20,13! 5,11! z'), '#ffe14d', lw); } if (k === WAITER) { p.shape(circle(0, -36, 17, 4), '#dfe6f2', lw * 0.9); p.shape(S('-7,-39! -9,-51! 1,-51! -1,-39! z'), '#ffb400', lw * 0.8); }
}
const shelf = new Map<string, HTMLCanvasElement>(); let spent = 0;
export const newFrame = (): void => { spent = 0; };
/** x, y: the middle. r: its radius here. dpr: how sharp the page is. */
export function friend(c: Ctx, x: number, y: number, r: number, k: number, m: Mood, frame: number, dpr: number, calm: boolean, a = 0, sx = 1, sy = 1): void {
  if (r < 1) return; const z = r / 30, q = Math.max(0.25, Math.ceil((z * dpr) / 0.35) * 0.35), f = calm || m !== 'calm' ? 0 : frame % 3, key = `${k}${m}${f}@${q}${calm}`; let pic = shelf.get(key);
  if (!pic && spent > 6) { for (const [n, v] of shelf) if (n.startsWith(`${k}calm`) || n.startsWith(`${k}near`)) { pic = v; break; } }
  if (!pic) { const t = performance.now(); if (shelf.size > 260) { let n = 90; for (const [i, v] of shelf) { v.width = 0; shelf.delete(i); if (!--n) break; } } pic = canvas(Math.ceil(84 * q), Math.ceil(100 * q)); const g = pic.getContext('2d')!; g.scale(q, q); g.translate(42, 64); draw(g, k, m, clamp(2.4 / z, 1.3, 4), f, calm); shelf.set(key, pic); spent += performance.now() - t; }
  c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(z * sx, z * sy); c.drawImage(pic, -42, -64, 84, 100); c.restore();
}
