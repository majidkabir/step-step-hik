// The guests. A body with a face on it, short legs, and one thing you can tell them by from across the room.
import { box, circle, type Ctx, noodle, Pen, S, spline, canvas, moved } from '../hik/art/pen';
import type { Kind, Thing } from './rules';

export type Mood = 'calm' | 'near' | 'hic' | 'laugh' | 'ouch';
const INK = '#17131f', F = (p: Pen, s: string, c: string, w: number): void => p.shape(S(s), c, w), L = (p: Pen, s: string, w: number, c = INK): void => p.line(S(s), w, c);
interface Build { w: number; h: number; c: string; d: string; leg?: number }
const PLAIN = [['#e4eaf4', '#b4c0d6'], ['#f4e6cd', '#d2bb92'], ['#d9eee0', '#a4cbb2'], ['#eee0f1', '#c6acd0']] as const;
const BUILD: Record<Kind, Build> = {
  plain: { w: 23, h: 58, c: '#e4eaf4', d: '#b4c0d6' }, granny: { w: 23, h: 47, c: '#b98cf5', d: '#8453cf' }, big: { w: 36, h: 72, c: '#4d80f5', d: '#2753c4' }, skid: { w: 22, h: 58, c: '#2fcf8c', d: '#118a57' },
  trumpet: { w: 23, h: 56, c: '#ffb81f', d: '#d18600' }, twin: { w: 19, h: 50, c: '#ff5f55', d: '#c22a26' }, giggler: { w: 23, h: 54, c: '#ffe24d', d: '#d6ae00' }, photo: { w: 23, h: 58, c: '#19b5b0', d: '#0a7f7d' },
  social: { w: 24, h: 56, c: '#97dc48', d: '#5fa31a' }, waiter: { w: 21, h: 64, c: '#37324f', d: '#17131f' }, baby: { w: 24, h: 40, c: '#ffcdb0', d: '#eb9d77', leg: 9 }, cat: { w: 26, h: 34, c: '#ff8f2a', d: '#cf5f00', leg: 8 },
  copy: { w: 21, h: 60, c: '#ffffff', d: '#cfcfda' }, prof: { w: 19, h: 76, c: '#b5733f', d: '#7d4719' }, dj: { w: 24, h: 56, c: '#ee3fa6', d: '#a9126d' }, late: { w: 23, h: 60, c: '#6d80a8', d: '#41507a' },
};
const eye = (p: Pen, x: number, y: number, r: number, lw: number, dx = 0.5, dy = 0.5): void => { p.shape(circle(x, y, r), '#fff', lw * 0.8); p.fill(circle(x + dx * r * 0.45, y + dy * r * 0.45, r * 0.46), INK); };

export function face(p: Pen, y: number, w: number, m: Mood, lw: number, kind: Kind, seed: number): void {
  const e = w * 0.36, r = kind === 'baby' ? 6.4 : 5.4;
  if (kind === 'copy') { p.fill(circle(-e, y, 7.5), '#23202e'); p.fill(circle(e, y, 7.5), '#23202e'); }
  if (m === 'near') { p.fill(circle(-w * 0.62, y + 10, 8.6, 7.6), '#ff7f9f'); p.fill(circle(w * 0.62, y + 10, 8.6, 7.6), '#ff7f9f'); p.line(circle(-w * 0.62, y + 10, 8.6, 7.6), lw * 0.6); p.line(circle(w * 0.62, y + 10, 8.6, 7.6), lw * 0.6); eye(p, -e, y - 1, r + 1.4, lw, 0.3, -0.6); eye(p, e, y - 1, r + 1.4, lw, -0.3, -0.6); p.line({ closed: false, p: [-4, y + 11, -1.5, y + 9.5, 1.5, y + 12, 4, y + 10.5] }, lw * 1.2); }
  else if (m === 'hic') { for (const s of [-1, 1]) { p.line({ closed: false, p: [s * (e + 5), y - 6, s * (e - 4), y - 1, s * (e + 5), y + 4] }, lw * 1.3, kind === 'copy' ? '#fff' : INK); } p.shape(circle(0, y + 13, 8, 9.5), '#5c0a2c', lw); p.fill(circle(1, y + 18, 5, 3.6), '#ff4b6e'); }
  else if (m === 'laugh') { for (const s of [-1, 1]) p.line({ closed: false, p: [s * e - 5, y + 2, s * e, y - 4, s * e + 5, y + 2] }, lw * 1.3, kind === 'copy' ? '#fff' : INK); p.shape(S(`-10,${y + 7}! 10,${y + 7}! 6,${y + 17} -6,${y + 17} z`), '#5c0a2c', lw); p.fill(circle(0, y + 15, 5, 3), '#ff4b6e'); }
  else if (m === 'ouch') { eye(p, -e, y - 1, r + 2, lw, 0, 0); eye(p, e, y - 1, r + 1, lw, 0, 0); p.shape(circle(1, y + 12, 4, 4.6), '#5c0a2c', lw * 0.9); }
  else { eye(p, -e, y, r, lw, 0.4 - (seed % 3) * 0.4, 0.5); eye(p, e, y, r, lw, 0.4 - (seed % 3) * 0.4, 0.5); if (kind === 'giggler') p.line({ closed: false, p: [-7, y + 9, -3, y + 13, 3, y + 13, 7, y + 9] }, lw * 1.2); else p.line({ closed: false, p: [-5, y + 11, 0, y + 12.5 + (seed % 2), 5, y + 10.5] }, lw * 1.1); }
}

/** Feet at 0, y up is negative, about a hundred high. */
export function guest(p: Pen, kind: Kind, seed: number, m: Mood, lw: number): void {
  const b = BUILD[kind], leg = b.leg ?? 13, w = b.w * (m === 'near' ? 1.06 : 1), h = b.h, top = -(leg + h), pl = PLAIN[seed % 4]!, c = kind === 'plain' ? pl[0] : b.c, d = kind === 'plain' ? pl[1] : b.d, fy = top + Math.min(h * 0.4, 27);
  if (kind === 'cat') return cat(p, m, lw);
  // behind
  if (kind === 'late') p.line(spline([[-w, -leg - 20], [-w - 12, -leg - 28], [-w - 22, -leg - 18], [-w - 30, -leg - 26]], false), lw * 3, '#ff5b04');
  if (kind === 'twin') for (const s of [-1, 1]) { p.shape(moved(S('0,0 8,-6 15,2 12,12 4,9 z'), s * (w - 3), top + 9, 0, s, 1), '#8a3b12', lw * 0.9); p.fill(circle(s * (w - 1), top + 11, 3), '#ffe14d'); }
  // legs
  if (kind === 'skid') for (const s of [-1, 1]) { p.tube(noodle(s * 9, -leg - 4, s * 11, -9, 1), 5.5, c, lw * 0.7); p.shape(S(`${s * 11 - 8},-12! ${s * 11 + 9},-11! ${s * 11 + 9},-6! ${s * 11 - 8},-6! z`), '#fff', lw * 0.8); for (const q of [-5, 5]) p.shape(circle(s * 11 + q, -3, 3.2), '#f5222d', lw * 0.7); }
  else for (const s of [-1, 1]) { p.tube(noodle(s * w * 0.42, -leg - 3, s * w * 0.46, -4, s), 5.5, kind === 'waiter' ? '#17131f' : c, lw * 0.7); p.shape(circle(s * w * 0.5 + 2, -3, 7, 4), kind === 'granny' ? '#ff8ab3' : kind === 'baby' ? c : '#3a3550', lw * 0.7); }
  // body
  const body = spline([[-w * 0.86, -leg], [-w, -leg - h * 0.3], [-w * 0.94, -leg - h * 0.68], [-w * 0.55, top + 1.5], [0, top - 1], [w * 0.55, top + 1.5], [w * 0.95, -leg - h * 0.68], [w, -leg - h * 0.3], [w * 0.84, -leg], [0, -leg + 2]], true);
  p.shape(body, c, lw * 1.1); p.line(spline([[w * 0.78, -leg - h * 0.62], [w * 0.84, -leg - h * 0.3], [w * 0.68, -leg - 4]], false), lw * 1.5, d, 0.7);
  // clothes
  if (kind === 'twin') for (const q of [0.12, 0.28, 0.44]) p.line({ closed: false, p: [-w * 0.92, -leg - h * q, 0, -leg - h * q + 2.5, w * 0.92, -leg - h * q] }, lw * 1.9, '#fff');
  if (kind === 'copy') for (const q of [0.1, 0.24, 0.38]) p.line({ closed: false, p: [-w * 0.94, -leg - h * q, 0, -leg - h * q + 2, w * 0.94, -leg - h * q] }, lw * 2.4, INK);
  if (kind === 'waiter') { p.fill(S(`-9,${-leg - 34}! 9,${-leg - 34}! 5,${-leg - 5} -5,${-leg - 5} z`), '#fff'); p.shape(S(`-9,${-leg - 38}! 0,${-leg - 34}! 9,${-leg - 38}! 9,${-leg - 29}! 0,${-leg - 33}! -9,${-leg - 29}! z`), '#f5222d', lw * 0.7); p.fill(circle(0, fy + 4, w * 0.74, 17), '#ffd9c2'); }
  if (kind === 'big') { for (const s of [-1, 1]) p.line({ closed: false, p: [s * 17, -leg - 2, s * 15, -leg - 17, s * 19, -leg - 34] }, lw * 2.2, '#ffe14d'); p.line({ closed: false, p: [-33, -leg - 12, 0, -leg - 8, 33, -leg - 12] }, lw * 2, '#1c3f9e'); }
  if (kind === 'baby') p.shape(S(`-22,${-leg - 13}! 0,${-leg - 9} 22,${-leg - 13}! 17,${-leg + 1} -17,${-leg + 1} z`), '#fff', lw * 0.8);
  if (kind === 'granny') p.shape(S(`-24,${-leg - 22}! 0,${-leg - 12} 24,${-leg - 22}! 27,${-leg - 9} 0,${-leg - 1} -27,${-leg - 9} z`), '#ffe9a8', lw * 0.8);
  if (kind === 'prof') p.shape(S(`-8,${-leg - 33}! 0,${-leg - 29}! 8,${-leg - 33}! 8,${-leg - 24}! 0,${-leg - 28}! -8,${-leg - 24}! z`), '#2fc987', lw * 0.7);
  if (kind === 'late') p.shape(S(`-${w},${-leg - 26}! 0,${-leg - 19} ${w},${-leg - 26}! ${w},${-leg - 18}! 0,${-leg - 11} -${w},${-leg - 18}! z`), '#ff5b04', lw * 0.8);
  // face
  face(p, fy, w, m, lw, kind, seed);
  if (kind === 'granny' && m !== 'hic' && m !== 'laugh') { for (const s of [-1, 1]) p.line(circle(s * w * 0.36, fy, 8.6), lw * 0.9, '#c2185b'); }
  if (kind === 'prof') { for (const s of [-1, 1]) p.line(box(s * w * 0.38 - 7, fy - 6, 14, 12), lw * 0.8); p.shape(S(`-9,${fy + 15} 0,${fy + 12} 9,${fy + 15} 5,${fy + 30} 0,${fy + 36} -5,${fy + 30} z`), '#fff', lw * 0.8); }
  if (kind === 'late' && m === 'calm') p.line({ closed: false, p: [-9, fy + 7, 0, fy + 5, 9, fy + 7] }, lw * 1.8, '#4a2a18');
  // on top, and in the hands
  const y = top;
  switch (kind) {
    case 'plain': { const v = seed % 5; if (v === 0) L(p, `-13,${y + 5} -9,${y - 6} -2,${y + 1} 3,${y - 7} 9,${y + 1} 14,${y - 3}`, lw * 1.6, '#6b4a2a'); else if (v === 1) F(p, `-18,${y + 8} -14,${y - 6} 2,${y - 9} 17,${y - 3} 19,${y + 8} 5,${y + 2} z`, '#4a3a6a', lw * 0.9); else if (v === 2) for (const q of [-6, 0, 6]) p.line({ closed: false, p: [q, y + 1, q * 1.3, y - 6, q * 1.8 + 2, y - 9] }, lw, '#3a3550'); else if (v === 3) { F(p, `-17,${y + 7} -10,${y - 7} 9,${y - 8} 18,${y + 5} 0,${y + 1} z`, '#c99a4a', lw * 0.9); p.shape(circle(14, y - 7, 6), '#c99a4a', lw * 0.8); } else F(p, `-15,${y + 4}! -12,${y - 8} 10,${y - 9} 13,${y + 2}! 25,${y + 5}! 24,${y + 8}! z`, '#7a8fb8', lw * 0.9); break; }
    case 'granny': p.shape(circle(0, y - 7, 10, 9), '#f2f2f7', lw); F(p, `-19,${y + 9} -14,${y - 3} 0,${y - 5} 14,${y - 3} 19,${y + 9} 8,${y + 3} -8,${y + 3} z`, '#f2f2f7', lw * 0.9); p.line({ closed: false, p: [26, 0, 27, -26, 33, -31, 37, -25] }, lw * 2, '#7a4a1c'); break;
    case 'big': F(p, `-14,${y + 3} -9,${y - 7} 9,${y - 7} 14,${y + 3} z`, '#7a4a1c', lw); p.line({ closed: false, p: [-11, fy + 9, -5, fy + 6, 0, fy + 8, 5, fy + 6, 11, fy + 9] }, lw * 2.6, '#7a4a1c'); break;
    case 'skid': F(p, `-20,${y + 9}! -17,${y - 5} 0,${y - 11} 17,${y - 5} 20,${y + 9}! z`, '#fff', lw); L(p, `-9,${y - 6} -8,${y + 6}`, lw * 1.8, '#f5222d'); L(p, `8,${y - 6} 8,${y + 6}`, lw * 1.8, '#f5222d'); break;
    case 'trumpet': F(p, `8,${fy + 10}! 27,${fy + 8}! 40,${fy - 2}! 41,${fy + 25}! 27,${fy + 16}! 8,${fy + 14}! z`, '#ffe14d', lw); L(p, `15,${fy + 9} 15,${fy + 2}`, lw * 1.4); L(p, `21,${fy + 8} 21,${fy + 1}`, lw * 1.4); F(p, `-14,${y + 3}! -14,${y - 11}! 14,${y - 13}! 14,${y + 2}! z`, '#d61f3a', lw); L(p, `-13,${y - 2} 13,${y - 3}`, lw * 1.6, '#ffe14d'); break;
    case 'twin': F(p, `-19,${y + 10} -15,${y - 4} 0,${y - 7} 15,${y - 4} 19,${y + 10} 6,${y + 4} -8,${y + 5} z`, '#8a3b12', lw * 0.9); break;
    case 'giggler': F(p, `-24,${y + 24} -24,${y + 2} -8,${y - 9} 10,${y - 9} 24,${y + 3} 24,${y + 24} 18,${y + 9} 0,${y + 4} -17,${y + 9} z`, '#ff7a00', lw * 0.9); p.shape(moved(S('0,0 -9,-7 -9,6 0,0 9,-7 9,6 z'), 11, y - 6), '#e8427c', lw * 0.8); p.tube(noodle(w - 2, -leg - 20, 9, fy + 19, 6), 5, c, lw * 0.7); break;
    case 'photo': p.shape(box(-15, fy + 9, 30, 20), '#2b2740', lw); p.shape(circle(0, fy + 19, 7.5), '#bfe9ff', lw * 0.9); p.fill(circle(0, fy + 19, 3.4), '#2742e8'); p.shape(box(-13, fy + 3, 10, 7), '#fff', lw * 0.8); F(p, `-19,${y + 6}! -5,${y - 7} 14,${y - 7} 20,${y + 3} 27,${y + 7}! 0,${y + 5} z`, '#e8427c', lw * 0.9); break;
    case 'social': p.line(noodle(w - 2, -leg - 24, 27, y - 12, 4), lw * 0.9); p.shape(circle(27, y - 24, 12, 13.5), '#f5222d', lw); L(p, `22,${y - 30} 24,${y - 32}`, lw * 1.6, '#fff'); F(p, `-15,${y + 4}! -4,${y - 20}! 10,${y + 1}! z`, '#7a4be0', lw); p.fill(circle(-4, y - 20, 4), '#ffe14d'); break;
    case 'waiter': p.tube(noodle(-w + 2, -leg - 26, -27, y + 2, -6), 5, b.c, lw * 0.7); p.shape(circle(-27, y - 3, 16, 4), '#dfe6f2', lw); F(p, `-34,${y - 6}! -36,${y - 21}! -27,${y - 21}! -29,${y - 6}! z`, '#ffb400', lw * 0.8); F(p, `-24,${y - 6}! -25,${y - 17}! -17,${y - 17}! -18,${y - 6}! z`, '#ff8ab3', lw * 0.8); L(p, `-15,${y + 6} -6,${y - 4} 8,${y - 3} 15,${y + 6}`, lw * 2.4); break;
    case 'baby': L(p, `0,${y} -4,${y - 9} 4,${y - 13} 7,${y - 6} 1,${y - 6}`, lw * 1.3, '#8a3b12'); if (m === 'calm' || m === 'near') { p.shape(circle(0, fy + 12, 6.5, 5), '#7d95ff', lw * 0.8); p.line(circle(0, fy + 15, 4), lw * 0.8); } break;
    case 'copy': F(p, `-20,${y + 5} -8,${y - 9} 14,${y - 8} 20,${y + 1} 5,${y + 5} z`, INK, lw); L(p, `4,${y - 9} 6,${y - 14}`, lw * 1.4); if (m === 'calm') for (const s of [-1, 1]) L(p, `${s * w * 0.36},${fy + 8} ${s * w * 0.36},${fy + 14}`, lw, '#23202e'); break;
    case 'prof': L(p, `-16,${y + 8} -23,${y + 1} -17,${y - 2} -21,${y - 8} -12,${y - 3}`, lw * 1.6, '#cfcfda'); L(p, `16,${y + 8} 23,${y + 1} 17,${y - 2} 21,${y - 8} 12,${y - 3}`, lw * 1.6, '#cfcfda'); F(p, `15,${-leg - 28}! 33,${-leg - 31}! 34,${-leg - 9}! 16,${-leg - 6}! z`, '#d61f3a', lw * 0.9); break;
    case 'dj': p.line(spline([[-w - 1, fy - 1], [-w * 0.72, y - 5], [0, y - 11], [w * 0.72, y - 5], [w + 1, fy - 1]], false), lw * 2.6); for (const s of [-1, 1]) p.shape(circle(s * (w + 1), fy + 3, 7, 10), '#ffe14d', lw); break;
    case 'late': F(p, `-24,${y + 6} -13,${y + 2}! -11,${y - 12} 10,${y - 13} 13,${y + 1}! 25,${y + 4} 0,${y + 8} z`, '#3b2a55', lw); p.line({ closed: false, p: [-12, y - 1, 12, y - 2] }, lw * 2, '#ff5b04'); p.shape(circle(w + 5, -leg - 22, 9), '#fff', lw); L(p, `${w + 5},${-leg - 27} ${w + 5},${-leg - 22} ${w + 9},${-leg - 20}`, lw); break;
  }
}
function cat(p: Pen, m: Mood, lw: number): void {
  p.tube(spline([[20, -14], [34, -20], [32, -38], [41, -46]], false), 6, '#ff8f2a', lw * 0.8);
  p.shape(spline([[-21, -2], [-24, -20], [-14, -31], [12, -29], [25, -16], [23, -2], [0, 0]], true), '#ff8f2a', lw * 1.1); for (const x of [2, 9, 16]) L(p, `${x},-28 ${x + 2},-20`, lw * 1.5, '#cf5f00');
  F(p, '-31,-42! -31,-64! -19,-55! -4,-56! 7,-65! 8,-43! z', '#ff8f2a', lw); p.shape(circle(-12, -41, 21, 17), '#ff8f2a', lw * 1.1); p.fill(S('-28,-47 -28,-57 -21,-52 z'), '#ff8ab3'); p.fill(S('4,-47 4,-57 -3,-52 z'), '#ff8ab3');
  if (m === 'calm') for (const x of [-20, -4]) { p.shape(circle(x, -43, 5.2, 5.6), '#d9ff6b', lw * 0.8); L(p, `${x},-47 ${x},-39`, lw * 1.5); } else for (const x of [-20, -4]) { p.shape(circle(x, -43, 7), '#d9ff6b', lw * 0.8); p.fill(circle(x, -43, 4), INK); }
  p.fill(circle(-12, -36, 2.6, 2), '#e8112d'); L(p, '-18,-31 -15,-29 -12,-33 -9,-29 -6,-31', lw); for (const s of [-1, 1]) { L(p, `${-12 + s * 14},-35 ${-12 + s * 27},-38`, lw * 0.6); L(p, `${-12 + s * 14},-32 ${-12 + s * 27},-31`, lw * 0.6); }
}

/** Things for the house, in a square of about a hundred, standing on 0. */
export function thing(p: Pen, t: Thing, lw: number): void {
  switch (t) {
    case 'door': F(p, '-30,0! -30,-88! 28,-90! 28,0! z', '#5b2a1c', lw); F(p, '-30,0! -30,-88! 5,-76! 5,12! z', '#ff5b04', lw); p.shape(circle(-3, -34, 4), '#ffe14d', lw * 0.8); break;
    case 'soap': F(p, '-34,-6 -30,-30 0,-36 32,-28 34,-6 0,2 z', '#7fd6ff', lw); L(p, '-16,-18 0,-22 15,-17', lw * 1.6, '#fff'); for (const [x, y, r] of [[-20, -50, 9], [4, -62, 13], [25, -46, 7], [20, -80, 6]] as const) { p.shape(circle(x, y, r), '#eafaff', lw * 0.8); L(p, `${x - r * 0.4},${y - r * 0.4} ${x},${y - r * 0.6}`, lw, '#7fd6ff'); } break;
    case 'beam': F(p, '-38,0! -38,-86! 38,-86! 38,0! z', '#ff8a5c', lw); for (const y of [-22, -43, -64]) L(p, `-38,${y}! 38,${y}!`, lw * 1.2, '#8a2a16'); for (const [x, y] of [[-12, 0], [14, -22], [-14, -43], [12, -64]] as const) L(p, `${x},${y}! ${x},${y - 21}!`, lw * 1.2, '#8a2a16'); break;
    case 'hat': F(p, '-24,-10 -8,-72 0,-82 9,-73 24,-10! z', '#ff5b04', lw); p.fill(S('-17,-30 0,-25 17,-30! 12,-49! 0,-45 -12,-49! z'), '#fff'); F(p, '-38,-8 0,-13 38,-8 39,2 0,8 -39,2 z', '#ff5b04', lw); break;
    case 'lungs': F(p, '-34,-14 -36,-42 -16,-58 0,-46 0,-10 -18,-2 z', '#ff8ab3', lw); F(p, '34,-14 36,-42 16,-58 0,-46 0,-10 18,-2 z', '#ff8ab3', lw); L(p, '0,-46 0,-86', lw * 3, '#e8427c'); L(p, '-20,-40 -10,-28 -20,-18', lw * 1.4, '#e8427c'); L(p, '20,-40 10,-28 20,-18', lw * 1.4, '#e8427c'); break;
    case 'cake': F(p, '-34,0! -34,-34! 34,-34! 34,0! z', '#ffe9c2', lw); F(p, '-36,-30 -30,-46 0,-50 30,-46 36,-30 26,-22 14,-31 2,-20 -10,-31 -22,-22 z', '#ff5fa2', lw); L(p, '-34,-10! 34,-10!', lw * 1.6, '#e8112d'); for (const x of [-16, 0, 16]) { L(p, `${x},-48 ${x},-64`, lw * 2.4, '#7d95ff'); p.shape(S(`${x},-80 ${x + 5},-70 ${x},-65 ${x - 5},-70 z`), '#ffe14d', lw * 0.7); } break;
    case 'echo': for (const [r, c] of [[34, '#7a4be0'], [23, '#ff5fa2'], [12, '#ffe14d']] as const) p.shape(circle(0, -42, r), c, lw); break;
    case 'bell': F(p, '-30,-16 -22,-28 -20,-60 0,-76 20,-60 22,-28 30,-16! z', '#ffb400', lw); p.shape(circle(0, -10, 7), '#d18600', lw); p.shape(circle(0, -79, 5), '#ffb400', lw * 0.8); L(p, '-12,-34 -10,-56', lw * 1.8, '#fff'); break;
  }
}

/** Finished pictures of everyone, a few of each so that the lines live. */
const shelf = new Map<string, HTMLCanvasElement>(); let spent = 0;
const W = 116, H = 142, UP = 124;
/** Called once a frame: only a few new pictures are drawn in one, so that a full room does not make it stand still. */
export const newFrame = (): void => { spent = 0; };
function picture(kind: Kind, seed: number, m: Mood, frame: number, q: number, k: number): HTMLCanvasElement | undefined {
  const id = kind === 'plain' ? seed % 20 : kind === 'twin' ? 0 : 1, name = (mood: Mood, f: number): string => `${kind}${id}${mood}${f}@${q}`; const key = name(m, frame); let c = shelf.get(key); if (c) return c;
  if (spent > 5) { const other = shelf.get(name(m, 0)) ?? shelf.get(name('calm', 0)) ?? shelf.get(name('near', 0)); return other; }
  if (shelf.size > 420) { let n = 120; for (const [a, b] of shelf) { b.width = 0; shelf.delete(a); if (!--n) break; } }
  const t = performance.now(); c = canvas(Math.ceil(W * q), Math.ceil(H * q)); const g = c.getContext('2d')!; g.scale(q, q); g.translate(W / 2, UP); const p = new Pen(g), lw = Math.max(2.3, 1.9 / k); p.halo = 2.2; p.amp = 0; p.begin(5); guest(p, kind, id, m, lw); p.halo = 0; p.amp = 0.75; p.begin(5 + frame * 7 + id); guest(p, kind, id, m, lw); shelf.set(key, c); spent += performance.now() - t; return c;
}
export function put(ctx: Ctx, kind: Kind, seed: number, m: Mood, frame: number, x: number, y: number, k: number, dpr: number, sx = 1, sy = 1, rot = 0, alpha = 1): void {
  const q = Math.max(0.6, Math.ceil((k * dpr) / 0.4) * 0.4), c = picture(kind, seed, m, m === 'calm' || m === 'near' ? frame : 0, q, k); if (!c) return; // he comes in a moment later
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (rot) { ctx.translate(0, -40 * k); ctx.rotate(rot); ctx.translate(0, 40 * k); } ctx.scale(k * sx, k * sy); ctx.drawImage(c, -W / 2, -UP, W, H); ctx.restore();
}
