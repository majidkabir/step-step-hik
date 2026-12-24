// The backdrop. One sheet of squared paper, used from both ends: the near side of the street stands on the
// pavement, then the artist turned the paper round and drew the far side hanging from the top.
// The same street in five hands (Hand.area / Hand.edge), plus a sixth, correct one for BOO.
import type { PlaceId } from '../contract';
import { canvas, circle, type Ctx, hash, lerp, Pen, poly, S, type Shape, spline, trace } from './pen';
import { drawText, fromRight } from './lettering';
import { type Eve, onPage } from './eve-colours';
import { eveSky } from './eves';

export type Look = PlaceId | 6;
export interface Palette {
  sky: string; skyMark: string; wall: string[]; roof: string[]; leaf: string; fence: string; win: string; line: string; dark: string;
  pave: string; paveMark: string; road: string; far: string; shadow: string; knock: string;
}
export const PAPER = '#fdfdf8', GRID = '#a9c8e8', INK = '#17131f', RED = '#cf1126', BIRO = '#1b36b0';
const FIRST: Record<Look, Palette> = {
  1: { sky: '#ffd23c', skyMark: '#ffbb18', wall: ['#ffefb0', '#ffb547', '#ffe27a', '#ffd0a0'], roof: ['#ee4327', '#cf3420', '#f4693a'], leaf: '#2c9a55', fence: '#fff4c9', win: '#fffdf0', line: '#8a2a16', dark: '#a53a1c', pave: '#d8c0f2', paveMark: '#b797e4', road: '#8f6fce', far: '#f2b0e0', shadow: '#a37fdb', knock: PAPER },
  2: { sky: '#9fe8c8', skyMark: '#7bdcb2', wall: ['#5b86f5', '#cdb6ff', '#8fb0ff', '#f7f3a0'], roof: ['#ffe23f', '#ffd000', '#ff9a3d'], leaf: '#ff86b4', fence: '#ffdbe8', win: '#f3fff9', line: '#0f4a56', dark: '#1d5c86', pave: '#fdeb83', paveMark: '#e9c93a', road: '#ff9fc4', far: '#c9b2ff', shadow: '#d9ab2a', knock: PAPER },
  3: { sky: '#1d1757', skyMark: '#2a2275', wall: ['#2d2482', '#352a97', '#271f70', '#3b2fa4'], roof: ['#ff6a10', '#ff8a2a', '#e04e00'], leaf: '#4334b0', fence: '#2a2178', win: '#ffb340', line: '#ffb067', dark: '#0f0b38', pave: '#c8bbf6', paveMark: '#9c8ae6', road: '#4b3bb8', far: '#5a49c9', shadow: '#7f6bd6', knock: '#fff8ea' },
  4: { sky: PAPER, skyMark: PAPER, wall: [PAPER, PAPER, PAPER, PAPER], roof: [PAPER, PAPER, PAPER], leaf: PAPER, fence: PAPER, win: PAPER, line: '#5570cf', dark: '#5570cf', pave: '#d3e0fa', paveMark: '#8fa9e6', road: '#b9ccf5', far: '#e4ecfc', shadow: '#8fa9e6', knock: PAPER },
  5: { sky: '#ffcfa6', skyMark: '#ffb98a', wall: ['#eab79f', '#bcd3da', '#dcc3cf', '#f2d3a9'], roof: ['#d79a8c', '#9fbfca', '#c4a3b8'], leaf: '#a9c3a4', fence: '#f7e9d6', win: '#fff6e0', line: '#a8786c', dark: '#a8786c', pave: '#cfe2e8', paveMark: '#a7c8d2', road: '#aacbd6', far: '#f7dcc6', shadow: '#93b4c2', knock: '#fffaf0' },
  6: { sky: '#b9d3e4', skyMark: '#b9d3e4', wall: ['#c9beb0', '#b7a797', '#d3cbbf', '#a99a8c'], roof: ['#7d5a4d', '#6d6a6b', '#87604f'], leaf: '#6f8662', fence: '#cfcac1', win: '#8fa6b5', line: '#55504c', dark: '#55504c', pave: '#c3c1bd', paveMark: '#a7a5a1', road: '#86868a', far: '#c3c1bd', shadow: '#96938f', knock: '#ffffff' },
};
// From 500 m: the same streets, later, and he has reached for other pens. The wall strip and the pavement stay light and quiet.
const LATER: Record<Look, Palette> = {
  1: { sky: '#ff9679', skyMark: '#ff7f61', wall: ['#ffe3ad', '#ffc875', '#fff1c9', '#ffd2b8'], roof: ['#6a3fa6', '#57328f', '#7f52bd'], leaf: '#1f7f86', fence: '#fff0d8', win: '#4a3a78', line: '#3c1c5c', dark: '#6a3f86', pave: '#c3e4ec', paveMark: '#93c6d3', road: '#5b9db2', far: '#ffd3a6', shadow: '#83b3c3', knock: PAPER },
  2: { sky: '#ffc6db', skyMark: '#ffadca', wall: ['#79cf86', '#ffb866', '#b9e292', '#fff0f6'], roof: ['#3a66e6', '#2d50c4', '#8b5fe0'], leaf: '#ffcf1f', fence: '#e8f6da', win: '#f6fff0', line: '#571b5c', dark: '#7a3a80', pave: '#d2efc2', paveMark: '#a2d089', road: '#79c0fb', far: '#ffe484', shadow: '#8fbd76', knock: PAPER },
  3: { sky: '#0b3734', skyMark: '#124c48', wall: ['#165650', '#1a635c', '#114842', '#1f7067'], roof: ['#ff6a10', '#ff8a2a', '#e04e00'], leaf: '#2b8a7e', fence: '#124a45', win: '#ffb340', line: '#ffb067', dark: '#04201e', pave: '#c0e7d8', paveMark: '#8cc8b2', road: '#2a7d72', far: '#22706a', shadow: '#6bab97', knock: '#fff8ea' },
  4: { sky: '#fff0b0', skyMark: '#fff0b0', wall: [PAPER, PAPER, PAPER, PAPER], roof: [PAPER, PAPER, PAPER], leaf: PAPER, fence: PAPER, win: PAPER, line: '#1f8a5f', dark: '#1f8a5f', pave: '#f8e79c', paveMark: '#d9bf55', road: '#efd678', far: '#fdf3c4', shadow: '#d3b850', knock: PAPER },
  5: { sky: '#d6c4ee', skyMark: '#c7b0e6', wall: ['#c9b6e2', '#f2c2cf', '#b8cfe8', '#f6dcc0'], roof: ['#9c86c6', '#d68fa8', '#7fa3cc'], leaf: '#a6c7b8', fence: '#f3ecf8', win: '#fffbe6', line: '#75609a', dark: '#75609a', pave: '#f3dfe6', paveMark: '#dfbccb', road: '#e2b9cb', far: '#e9ddf6', shadow: '#c9a2b6', knock: '#fffaf0' },
  6: FIRST[6],
};
export const palette = (look: Look, late: boolean, eve: Eve = ''): Palette => onPage((late ? LATER : FIRST)[look], look, late, eve);
/** What is on the page in this frame: the right night for each place. */
export const PAL: Record<Look, Palette> = { ...FIRST };
export function setNight(late: boolean, morning: boolean, eve: Eve = ''): void { for (const k of [1, 2, 3, 4, 5] as const) PAL[k] = palette(k, late || (morning && k === 1), eve); } // after Tomorrow comes the next night
export const isBiro = (l: Look): boolean => l === 4;

const grids = new Map<string, CanvasPattern>();
export function gridPattern(ctx: Ctx, cell: number, dpr: number, clear = false): CanvasPattern { // clear: only the lines, to lay over a colour
  const key = cell.toFixed(2) + dpr + clear, have = grids.get(key); if (have) return have; if (grids.size > 5) grids.clear();
  const n = Math.max(4, Math.round(cell * dpr)), c = canvas(n * 4, n * 4), x = c.getContext('2d')!;
  if (!clear) { x.fillStyle = PAPER; x.fillRect(0, 0, n * 4, n * 4); } x.fillStyle = GRID;
  const t = Math.max(1, Math.round(dpr * 0.7));
  for (let i = 0; i < 4; i++) { x.globalAlpha = 0.62 + 0.25 * hash(i, 3); x.fillRect(i * n, 0, t, n * 4); x.fillRect(0, i * n, n * 4, t); }
  const pat = ctx.createPattern(c, 'repeat')!; pat.setTransform(new DOMMatrix().scale(cell / n)); grids.set(key, pat); return pat;
}

// ---------- the hands ----------
export class Hand {
  p: Pen;
  constructor(ctx: Ctx, public look: Look, public far: boolean, private late = false, public eve: Eve = '') {
    this.p = new Pen(ctx); this.p.amp = look === 6 ? 0 : 1.6; this.p.ink = this.pal.line; this.p.paper = this.pal.knock;
  }
  get pal(): Palette { return palette(this.look, this.late, this.eve); }
  area(s: Shape, color: string, seed: number, angle = -0.9, plain = false): void {
    const p = this.p, c = p.ctx; p.begin(seed);
    const far = this.far;
    if (this.eve === 'bed' && this.look !== 6) { // he only got as far as the pencil. One wall in four has colour, and that stops halfway
      p.fill(s, PAPER); c.globalAlpha = 0.5; p.scrib(s, '#a9adb8', 1.6, far ? 26 : 19, angle, 16); c.globalAlpha = 1; if (!plain && !far && hash(seed, 72) < 0.2) { const y0 = Math.min(...s.p.filter((_, i) => i % 2)), y1 = Math.max(...s.p.filter((_, i) => i % 2)), half = lerp(y0, y1, 0.45); p.scrib({ closed: true, p: s.p.map((q, i) => (i % 2 ? Math.min(q, half) : q)) }, color, 9, 11, angle, 10); } return;
    }
    if (this.eve === 'glasses' && this.look !== 6 && this.look !== 4) { p.fill(s, plain ? '#fffdf2' : '#fff6dc'); c.globalAlpha = plain ? 0.18 : 0.42; for (const [col, dx] of [['#19b5c9', -9], ['#ff5fa2', 9]] as const) p.scrib({ closed: true, p: s.p.map((q, i) => (i % 2 ? q : q + dx)) }, hash(seed, 73) < 0.5 === (dx < 0) || plain ? col : '#ffd23c', far ? 5 : 8, far ? 13 : 12, angle, 10); c.globalAlpha = 1; return; }
    switch (this.look) {
      case 1: case 2: {
        const dx = this.look === 2 ? 11 : -3, dy = this.look === 2 ? -8 : 3;
        const m: Shape = { closed: true, p: s.p.map((v, i) => v + (i % 2 ? dy : dx)) };
        if (far) { if (this.look === 1 || hash(seed, 71) < 0.34) p.scrib(m, color, 15, 13.5, angle, 14); } else {
          p.fill(m, color); if (!plain) { c.globalAlpha = 0.16; p.scrib(m, this.pal.dark, 7, 13, angle, 9); c.globalAlpha = 1; }
        }
        break;
      }
      case 3: if (color.startsWith('#ff') || color.startsWith('#e0')) { p.fill(s, '#3a1650'); p.scrib(s, color, far ? 5.4 : 6.2, far ? 7.4 : 8.6, angle, 5); c.globalAlpha = 0.75; p.scrib(s, '#ffd9a0', 1.5, 23, angle, 14); c.globalAlpha = 1; break; } p.fill(s, color); if (!plain) { c.globalAlpha = far ? 0.35 : 0.5; p.scrib(s, far ? this.pal.leaf : '#ff7a1a', 1.7, far ? 16 : 21, angle, 12); c.globalAlpha = 1; } break;
      case 4: p.fill(s, PAPER); if (!plain) { c.globalAlpha = 0.55; p.scrib(s, this.pal.line, 1.4, far ? 15 : 11, angle, 8); c.globalAlpha = 1; } break;
      case 5: { // one wash, a darker rim where the water stopped, and a second drop that ran
        trace(c, s, seed, 5); c.globalAlpha = far ? 0.42 : 0.74; c.fillStyle = color; c.fill();
        c.save(); c.clip(); c.strokeStyle = color; c.globalCompositeOperation = 'multiply'; c.lineWidth = 9; c.globalAlpha = 0.42; c.stroke(); c.lineWidth = 3.6; c.globalAlpha = 0.6; c.stroke(); c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 0.3; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < s.p.length; i += 2) { x0 = Math.min(x0, s.p[i]); x1 = Math.max(x1, s.p[i]); y0 = Math.min(y0, s.p[i + 1]); y1 = Math.max(y1, s.p[i + 1]); }
        trace(c, circle(lerp(x0, x1, hash(seed, 4)), lerp(y0, y1, 0.35 + 0.4 * hash(seed, 5)), (x1 - x0) * 0.42, (y1 - y0) * 0.22), seed + 3, 9); c.fill(); c.stroke();
        c.restore(); c.globalAlpha = 1; break;
      }
      case 6: p.fill(s, color); break;
    }
  }
  edge(s: Shape, w = 5, seed = 1): void {
    if (this.look === 5 && this.eve !== 'bed' && this.eve !== 'glasses') return;
    const p = this.p; p.begin(seed + 77);
    if (this.eve === 'bed' && this.look !== 6) { p.amp = 1; for (const [dx, k] of [[0, 1], [3, 0.7]]) { c0(p, s, dx, w * 0.42 * k); } p.amp = 1.6; return; }
    if (this.eve === 'glasses' && this.look !== 6 && this.look !== 4) { for (const [col, dx] of [['#0fa3bb', -5], ['#f0468f', 5]] as const) { p.begin(seed + 77); p.line({ closed: s.closed, p: s.p.map((q, i) => (i % 2 ? q + dx * 0.3 : q + dx)) }, w * (this.far ? 0.5 : 0.72), col); } return; }
    if (this.look === 6) { trace(p.ctx, s, 0, 0); p.ctx.strokeStyle = this.pal.line; p.ctx.lineWidth = 1.6; p.ctx.lineJoin = 'miter'; p.ctx.stroke(); return; }
    p.line(s, this.look === 4 ? w * 0.52 : this.far ? w * 0.62 : this.look === 3 ? w * 0.7 : w);
    if (this.look === 4) { p.amp = 3; p.line(s, w * 0.4); p.amp = 1.6; } // biro goes round twice
  }
  both(s: Shape, color: string, w: number, seed: number, angle?: number, plain?: boolean): void { this.area(s, color, seed, angle, plain); this.edge(s, w, seed); }
}

const c0 = (p: Pen, s: Shape, dx: number, w: number): void => p.line({ closed: s.closed, p: s.p.map((q, i) => (i % 2 ? q + dx * 0.4 : q + dx)) }, w, '#6d7280', 0.9);
export interface Slot { x: number; y: number; w: number; h: number; kind: 'curtain' | 'eye' | 'face' | 'quiet' | 'who' | 'lamp' | 'walker'; k: number }

// ---------- one neighbour ----------
function neighbour(h: Hand, x: number, w: number, type: number, seed: number, slots: Slot[], shoe: boolean, away: boolean): void {
  const P = h.pal, r = (i: number): number => hash(seed, i, 11), prop = h.look === 6;
  const wall = P.wall[Math.floor(r(1) * 4)], roof = P.roof[Math.floor(r(2) * 3)];
  const lean = prop ? 0 : (r(3) - 0.5) * 0.2, belly = prop ? 0 : (r(4) - 0.35) * 26, eh = [215, 192, 330, 300][type] * (0.92 + r(5) * 0.22), up = shoe ? 34 : 0;
  // everything is bent by the same drink
  const B = (px: number, py: number): [number, number] => { const f = py / eh; return [x + px + lean * py + Math.sin(f * Math.PI) * belly * (px / w - 0.5) * 2, -py - up]; };
  const Q = (a: number[]): Shape => { const o: number[] = []; for (let i = 0; i < a.length; i += 2) o.push(...B(a[i], a[i + 1])); return poly(o); };
  h.both(Q([0, 0, w, 0, w, eh * 0.5, w, eh, 0, eh, 0, eh * 0.5]), wall, 5, seed + 1);
  if (shoe) { h.p.begin(seed); h.p.shape(poly([x + w * 0.3, -up + 2, x + w * 0.62, -up, x + w * 0.66, -20, x + w * 0.98, -12, x + w, 0, x + w * 0.28, 0]), '#2742e8', 4); }
  const chim = (cx: number, base: number): void => { h.both(Q([cx, base, cx, base + 62, cx + 26, base + 66, cx + 26, base]), roof, 4.4, seed + 9, 0.3); };
  if (type === 0) { chim(w * 0.68, eh + 20); h.both(Q([-16, eh - 4, w * 0.48, eh + w * 0.62, w + 16, eh - 4]), roof, 5.5, seed + 2, 0.5); }
  else if (type === 1) { chim(w * 0.2, eh + 60); h.both(Q([-20, eh - 6, w * 0.1, eh + 105, w * 0.92, eh + 112, w + 20, eh - 6]), roof, 5.5, seed + 2, 1.35); }
  else if (type === 2) { h.both(Q([-13, eh - 4, w * 0.3, eh + 70, w * 0.52, eh + 175, w * 0.72, eh + 70, w + 13, eh - 4]), roof, 5.5, seed + 2, 0.2); }
  else { h.both(Q([-10, eh - 4, -10, eh + 26, w + 10, eh + 26, w + 10, eh - 4]), roof, 5, seed + 2, 0); if (h.look !== 5) { const [ax, ay] = B(w * 0.7, eh + 26); h.edge({ p: [ax, ay, ax + 3, ay - 40, ax + 2, ay - 82], closed: false }, 4, seed); h.edge({ p: [ax - 22, ay - 66, ax, ay - 70, ax + 24, ay - 72], closed: false }, 3.5, seed + 1); h.edge({ p: [ax - 15, ay - 50, ax, ay - 52, ax + 16, ay - 55], closed: false }, 3.5, seed + 2); } }
  // windows: upstairs are the eyes, always a pair
  const ww = 46 + r(6) * 10, wh = 60, win = (cx: number, cy: number, kind: Slot['kind'], k: number): void => {
    const s = Q([cx - ww / 2, cy, cx + ww / 2, cy, cx + ww / 2, cy + wh, cx - ww / 2, cy + wh]);
    h.area(s, h.look === 3 && r(20 + k) < 0.45 ? P.wall[0] : P.win, seed + 30 + k, 0.2, true); h.edge(s, 4.4, seed + 30 + k);
    const [mx, my] = B(cx, cy + wh / 2);
    slots.push({ x: mx, y: my, w: ww, h: wh, kind: away ? 'eye' : kind, k });
    if (!away) { const [a, b] = B(cx, cy), [d, e] = B(cx, cy + wh); h.edge({ p: [a, b, mx, my, d, e], closed: false }, 3, seed + k); if (r(40 + k) < 0.5) { h.p.begin(seed + k); const [fx, fy] = B(cx, cy - 3); if (h.look !== 5) h.p.line({ p: [fx - ww * 0.62, fy, fx, fy + 1, fx + ww * 0.62, fy], closed: false }, 5.5, P.leaf); } }
  };
  const topY = type === 2 ? eh - 90 : eh - 82;
  if (type !== 1) { win(w * 0.27, topY, 'curtain', 0); win(w * 0.73, topY, 'curtain', 1); }
  if (type === 2 || type === 3) { win(w * 0.27, topY - 100, 'curtain', 2); win(w * 0.73, topY - 100, 'curtain', 3); }
  if (type === 1) { win(w * 0.22, 112, 'curtain', 0); win(w * 0.8, 112, 'curtain', 1); }
  const dx = type === 1 ? w * 0.5 : w * (r(7) < 0.5 ? 0.3 : 0.7), door = Q([dx - 24, 0, dx - 24, 98, dx, 108, dx + 24, 98, dx + 24, 0]);
  h.both(door, h.look === 3 ? P.wall[3] : P.leaf, 4.6, seed + 5, 1.4);
  if (h.look !== 5) { h.p.begin(seed + 6); h.p.line(circle(...B(dx + 14, 48), 3), 3.6); }
  if (h.look === 2) { h.p.ctx.save(); drawText(h.p.ctx, '7', B(dx, 122)[0], B(dx, 122)[1], 58, { color: P.line, align: 'center', weight: 0.17, seed }); h.p.ctx.restore(); }
}
function bush(h: Hand, x: number, w: number, ht: number, seed: number): void {
  const n = 5, pts: number[][] = [[x, 0, 1]]; for (let i = 0; i <= n; i++) pts.push([x + (w * i) / n, -ht * (0.7 + 0.4 * hash(seed, i))]); pts.push([x + w, 0, 1]);
  h.both(spline(pts, true), h.pal.leaf, 5, seed, -1.1);
}
function tree(h: Hand, x: number, ht: number, seed: number): void {
  h.both(poly([x - 8, 0, x - 5, -ht * 0.55, x + 8, -ht * 0.55, x + 10, 0]), h.pal.roof[1], 4.4, seed);
  h.both(spline([[x - 60, -ht * 0.5], [x - 75, -ht * 0.75], [x - 30, -ht], [x + 28, -ht * 0.97], [x + 72, -ht * 0.72], [x + 55, -ht * 0.48], [x, -ht * 0.42]], true), h.pal.leaf, 5, seed + 1, -1);
}
function fence(h: Hand, x: number, w: number, ht: number, seed: number): void { // the quiet, pale strip everything important stands in front of
  h.area(poly([x, 0, x, -ht * 0.96, x + w, -ht, x + w, 0]), h.pal.fence, seed, 1.5, true);
  h.edge({ p: Array.from({ length: 26 }, (_, i) => i % 2 ? -ht * (0.97 + 0.02 * hash(seed, i)) : x + (w * (i / 2)) / 12), closed: false }, 5, seed);
  if (h.look === 5) return;
  for (let i = 1; i < 14; i++) { const px = x + (w * i) / 14 + hash(seed, i, 2) * 16; h.p.begin(seed + i); h.p.ctx.globalAlpha = 0.5; h.p.line({ p: [px, -ht + 8, px + 2, -ht * 0.5, px + hash(seed, i, 4) * 6, -8], closed: false }, h.look === 4 ? 2 : 3.2); h.p.ctx.globalAlpha = 1; }
}
// ---------- the hat's family ----------
export function coneFace(p: Pen, x: number, y: number, s: number, kind: number, look: number, lw: number, ink: string, shut = false): void {
  if (shut) for (const e of [-1, 1]) p.line(spline([[x + (e * 9 - 6) * s, y - 1 * s], [x + e * 9 * s, y + 3 * s], [x + (e * 9 + 6) * s, y - 1 * s]], false), lw * 1.3, ink); else for (const e of [-1, 1]) { p.shape(circle(x + e * 9 * s, y, 7 * s), '#fff', lw, ink, 0, 0); p.fill(circle(x + e * 9 * s + look * 2.6 * s, y + 1 * s, 3 * s), ink); }
  if (kind === 1) { p.line(circle(x - 9.5 * s, y, 10 * s), lw * 1.2, ink); p.line(circle(x + 9.5 * s, y, 10 * s), lw * 1.2, ink); }
  if (kind === 2) p.fill(spline([[x - 16 * s, y + 17 * s], [x - 7 * s, y + 10 * s], [x, y + 13 * s], [x + 7 * s, y + 10 * s], [x + 16 * s, y + 17 * s], [x, y + 18 * s]], true), ink);
  else if (kind === 3) p.shape(circle(x, y + 14 * s, 4.5 * s), '#f5222d', lw, ink);
  else p.line(spline([[x - 7 * s, y + 13 * s], [x, y + 17 * s], [x + 8 * s, y + 12 * s]], false), lw * 1.2, ink);
}
export const STRIPE: [number, number] = [-305, -248]; // the one white stripe that goes through everybody, at one height
function relative(h: Hand, x: number, w: number, ht: number, kind: number, seed: number, slots: Slot[]): void {
  const p = h.p; p.begin(seed); const t = w * 0.13, cx = x + w / 2 + (hash(seed, 1) - 0.5) * w * 0.12;
  const at = (y: number): [number, number] => { const f = Math.min(1, -y / ht); return [lerp(x + w * 0.1, cx - t, f), lerp(x + w * 0.9, cx + t, f)]; };
  const col = h.pal.roof[Math.floor(hash(seed, 2) * 3)];
  h.both(spline([[x + w * 0.1, 0, 1], [cx - t, -ht + 8], [cx, -ht], [cx + t, -ht + 8], [x + w * 0.9, 0, 1]], true), col, 6, seed, 0.18, true);
  if (ht > 260) { const a = at(STRIPE[1]), b = at(STRIPE[0]); p.fill(poly([a[0], STRIPE[1], a[1], STRIPE[1], b[1], STRIPE[0], b[0], STRIPE[0]]), '#fff'); }
  else { const a = at(-ht * 0.62), b = at(-ht * 0.82); p.fill(poly([a[0], -ht * 0.62, a[1], -ht * 0.62, b[1], -ht * 0.82, b[0], -ht * 0.82]), '#fff'); }
  h.both(poly([x - w * 0.08, 0, x - w * 0.05, -w * 0.11, x + w * 1.05, -w * 0.12, x + w * 1.08, 0]), col, 6, seed + 1, 0, true);
  const fs = w / 78; coneFace(p, cx, -ht * 0.42, fs, kind, 0, 4, '#1a1440', true); slots.push({ x: cx, y: -ht * 0.42, w: fs, h: kind, kind: 'face', k: seed });
  slots.push({ x: cx, y: -ht - 6, w: 10, h: 10, kind: 'lamp', k: seed });
}
function doodle(h: Hand, kind: number, x: number, y: number, seed: number): void { // things in the margin of an exercise book
  const p = h.p, L = (s: string, w = 3): void => { p.begin(seed + s.length); const q = S(s); p.line({ closed: q.closed, p: q.p.map((v, i) => v + (i % 2 ? y : x)) }, w); };
  switch (kind) {
    case 0: // a horse. an attempt
      L('0,-60 20,-85 90,-82 118,-66 120,-30!'); L('8,-62 4,-2 14,-2 22,-50 80,-46 88,0 98,-1 104,-50'); L('0,-60 -24,-100 -52,-92 -56,-80 -26,-74'); L('-24,-100 -20,-116 -12,-98 6,-80'); L('118,-66 140,-40 136,-10'); L('-38,-92 -37,-89', 5); break;
    case 1: // five lines and a way out
      L('0,0 0,-70 0,-70 40,-70! 40,0! 0,0!'); L('-10,-68 20,-112! 52,-68!'); L('14,0 14,-34! 28,-34! 28,0!'); L('70,0 74,-60! 52,-88!'); L('74,-60! 96,-90!'); break;
    case 2: // "is it you?"
      L('0,0 -4,-34! -14,0!'); L('-4,-34 -4,-74'); L('-4,-60 14,-66 22,-52'); L('-4,-60 -20,-44'); L('-4,-74 -16,-86 -4,-98 8,-86 -4,-74 z'); L('60,0 60,-62! 112,-62! 112,0! 60,0!'); L('50,-60 86,-98! 122,-60!'); L('78,0 78,-30! 94,-30! 94,0!'); L('30,-104 38,-114 48,-106 38,-94 38,-88'); L('37,-79 39,-78', 4); break;
    case 3: // noughts and crosses
      L('30,0 32,-90'); L('62,2 60,-92'); L('0,-30 92,-32'); L('2,-62 92,-60'); L('6,-84 24,-68'); L('24,-86 6,-68'); L('46,-54 36,-46 46,-37 56,-46 46,-54 z'); L('70,-22 86,-6'); L('86,-24 70,-6'); L('76,-84 68,-76 76,-68 86,-76 76,-84 z'); break;
    case 4: // stairs that go nowhere, he tried perspective
      L('0,0 0,-24! 26,-24! 26,-48! 52,-48! 52,-72! 78,-72! 78,-96! 104,-96! 104,0! 0,0!'); L('104,-96! 130,-112! 130,-20! 104,0!'); break;
    case 5: // a hand. he is not good at hands
      L('0,-20 -4,-44 6,-46 10,-28 12,-62 22,-62 22,-32 28,-66 38,-64 34,-32 44,-58 52,-54 42,-22 36,0 8,0 0,-20'); L('74,-10 66,-30 72,-52 84,-34 88,-58 98,-32 108,-56 112,-26 122,-40 118,-8 96,2 74,-10'); break;
    default: L('0,-30 60,-34 140,-26'); L('122,-44! 142,-26! 120,-10!');
  }
}

// what comes three times on the evening he has been here before: somebody's shed, with a cat in the window, and a post with a 7 on it
export function buildAgain(look: Look, kind: 0 | 1 | 2, scale: number, late: boolean, eve: Eve = ''): Chunk {
  const pad = 40, top = 330, W = 260, c = canvas((W + pad * 2) * scale, (top + 6) * scale), x = c.getContext('2d')!; x.scale(scale, scale); x.translate(pad, top);
  const h = new Hand(x, look, false, late, eve), P = h.pal, p = h.p; p.begin(5);
  if (kind === 2) { h.both(poly([20, 0, 24, -170, 36, -170, 34, 0]), P.roof[1], 5, 3); h.both(poly([-14, -160, -10, -226, 72, -222, 68, -156]), P.wall[0], 5.5, 4, 0.2, true); drawText(x, '7', 30, -168, 66, { weight: 0.18, align: 'center', color: P.line, seed: 4 }); return { c, slots: [], pad, top, scale }; }
  h.both(poly([4, 0, 0, -178, 206, -184, 200, 0]), P.wall[1], 6, 11, 1.4); h.both(poly([-22, -174, 20, -262, 176, -270, 230, -180]), P.roof[0], 6.5, 12, 0.4);
  h.both(poly([44, -58, 42, -150, 164, -154, 162, -58]), P.win, 6, 13, 0, true); h.both(poly([34, -46, 34, -60, 172, -61, 172, -47]), P.fence, 5, 14, 0, true);
  const L = (k: string, w: number, f?: string): void => { const s = S(k); if (f) p.fill(s, f); p.line(s, w, P.line); }, cat = look === 3 ? '#0f0b38' : look === 4 ? PAPER : P.line; p.amp = 0.8; if (look === 5) p.ink = P.line;
  L('78,-60 72,-92 84,-112 106,-114 122,-96 124,-60', 4, cat); L('124,-64 146,-66 150,-84 142,-92', 7);
  L(kind ? '70,-112! 66,-138! 82,-128 98,-129 112,-142! 114,-114 104,-98 82,-97 z' : '66,-114! 62,-140! 78,-130 96,-130 112,-142! 112,-116 102,-100 78,-99 z', 4, cat);
  for (const e of kind ? [92, 107] : [76, 91]) { p.fill(circle(e, -115, 5.4, 6), look === 3 ? '#ffb340' : '#fff'); p.fill(circle(e + (kind ? 2.4 : -2.2), -115, 2.2, 4), '#17131f'); if (look === 4) p.line(circle(e, -115, 5.4, 6), 2); }
  return { c, slots: [], pad, top, scale };
}
const CH = 900; // one stretch of backdrop, in centimetres of its own
export const CHUNK = CH / 100;
export interface Chunk { c: HTMLCanvasElement; slots: Slot[]; pad: number; top: number; scale: number }

// near = the side he walks along. idx decides which stretch; a handful repeat, as streets do.
export type Build = Generator<undefined, Chunk>; // drawn a bit at a time, so that nothing ever stops to wait for it
export function* buildNear(look: Look, idx: number, late: boolean, scale: number, words: (k: string) => string, eve: Eve = ''): Build {
  const pad = 90, top = 620, c = canvas((CH + pad * 2) * scale, (top + 6) * scale), x = c.getContext('2d')!, slots: Slot[] = [];
  x.scale(scale, scale); x.translate(pad, top);
  const h = new Hand(x, look, false, late, eve), sd = 100 + idx * 37; yield;
  if (look === 3) {
    h.p.begin(sd); h.p.fill(poly([-20, 0, -20, -60, 200, -110, 520, -70, 760, -120, CH + 20, -60, CH + 20, 0]), h.pal.wall[1]);
    x.globalAlpha = 0.9; for (let i = 0; i < 5; i++) { h.p.begin(sd + i); h.p.line(poly([-60 + 40 * hash(sd, i), STRIPE[1] - 7 - i * 11, CH * 0.3, STRIPE[1] - 6 - i * 11, CH * 0.7, STRIPE[1] - 8 - i * 11, CH + 60 - 40 * hash(sd, i, 3), STRIPE[1] - 7 - i * 11], false), 3.2 + 2 * hash(sd, i, 5), '#8d7ff0'); } x.globalAlpha = 1;
    const sets = [[[20, 230, 470, 1], [290, 120, 200, 3], [430, 190, 370, 2], [660, 110, 180, 0], [770, 130, 240, 0]], [[10, 150, 300, 0], [190, 120, 190, 3], [330, 150, 330, 2], [520, 330, 560, 1]], [[30, 130, 230, 2], [180, 200, 420, 0], [410, 110, 180, 3], [530, 120, 200, 3], [670, 200, 380, 2]], [[10, 180, 340, 1], [220, 120, 220, 0], [370, 240, 480, 2], [640, 130, 210, 3], [770, 120, 260, 0]]];
    for (const [a, w, ht, k] of sets[idx % 4]) { relative(h, a, w, ht, k, sd + a, slots); yield; }
    fence(h, -40, CH + 80, 92, sd + 3);
    return { c, slots, pad, top, scale };
  }
  if (look === 4) {
    // nothing stands on the line except what is really in the way. The lowest doodle hangs at 1.9 m, in pencil
    const read = words('noteList') !== 'noteList' && idx % 2 === 0, alone = read || idx % 4 === 1, low = (late ? [[1, 3], [0, 4], [4, 2], [3, 1]] : [[1, 3], [5, 0], [4, 2], [3, 1]])[idx % 4], ink = h.p.ink; h.p.ink = '#b3b9c6'; for (const i of alone ? [0] : [0, 1]) { doodle(h, low[i], 80 + i * 440 + hash(sd, i) * 40, -192 - hash(sd, i, 2) * 20, sd + i); } h.p.ink = ink;
    yield; for (const i of late ? [] : alone ? [0] : [0, 1]) doodle(h, [2, 1, 5, 0][(idx + i * 3) % 4], 215 + i * 420 + hash(sd, i, 5) * 40, -340 - hash(sd, i, 6) * 25, sd + i + 9);
    const sums = ['7 × 7 = 47', '4 + 3 = 7', '77 - 7 = 7', '7 = 7'];
    drawText(x, sums[idx % 4], late ? 130 : 120 + hash(sd, 8) * 300, -505, 62, { color: h.pal.line, weight: 0.055, seed: sd });
    if (late) { ring(h.p, idx % 2 ? 320 : 290, -528, 84); h.p.begin(sd + 5); h.p.amp = 1.6; } // it has been a long night. One ring for each sum
    if (late) { h.p.line({ p: [120, -522, 300, -512, 440, -526], closed: false }, 5); drawText(x, idx % 2 ? '7 × 7 = 77' : '4 + 3 = 8', 170, -580, 62, { color: h.pal.line, weight: 0.06, seed: sd + 1 }); }
    const list = words('noteList'); if (idx % 2 === 0 && list !== 'noteList') { // milk, liver pate, and the pencil he will need
      const y0 = -330, X = 530; slots.push({ x: X - 50, y: y0, w: 450, h: 190, kind: 'quiet', k: 0 }); h.p.begin(sd + 3); h.p.fill(poly([X - 50, y0 - 62, X + 400, y0 - 66, X + 396, y0 + 128, X - 46, y0 + 124]), '#fff'); h.p.line(poly([X - 50, y0 - 62, X + 400, y0 - 66, X + 396, y0 + 128, X - 46, y0 + 124]), 2.6);
      const T = fromRight() ? X + 398 : X; list.split(/[,،] /).forEach((t, i) => { drawText(x, t, X, y0 + i * 54, 50, { color: '#2f49b8', weight: 0.08, seed: sd + i, box: 350 }); if (i < 2) h.p.line({ closed: false, p: [T - 38, y0 - 16 + i * 54, T - 28, y0 - 6 + i * 54, T - 10, y0 - 40 + i * 54] }, 4.4); });
      if (late) { h.p.line({ closed: false, p: [X, y0 + 92, X + 170, y0 + 86, X + 330, y0 + 94] }, 5); h.p.line({ closed: false, p: [X, y0 + 84, X + 170, y0 + 94, X + 330, y0 + 84] }, 5); }
    }
    if (idx % 4 === 1) slots.push({ x: 440, y: -260, w: 330, h: 60, kind: 'quiet', k: 0 }, { x: 440, y: -235, w: 330, h: 46, kind: 'who', k: sd });
    return { c, slots, pad, top, scale };
  }
  const rows = [[[10, 230, 0], [250, 340, 1], [600, 150, 2], [752, 150, 0]], [[20, 160, 2], [190, 260, 3], [480, 200, 0], [690, 210, 0]], [[0, 330, 1], [350, 150, 2], [520, 210, 0], [735, 170, 3]], [[15, 200, 0], [225, 170, 2], [400, 330, 1], [740, 165, 2]]][idx % 4];
  if (look === 5) for (const r of rows) if (r[2] === 2) r[2] = 0;
  tree(h, [596, 470, 340, 220][idx % 4], look === 5 ? 250 : 330, sd + 70);
  yield; let i = 0; for (const [a, w, t] of rows) { neighbour(h, a, w, t, sd + i++, slots, late && look === 2, look === 2); yield; }
  bush(h, [180, 640, 30, 500][idx % 4], 200, 122, sd + 60); yield; bush(h, [650, 120, 690, 40][idx % 4], 160, 116, sd + 61); yield;
  fence(h, -40, CH + 80, 96, sd + 3);
  return { c, slots, pad, top, scale };
}
// far = the side drawn with the paper turned round. Drawn the right way up here, and hung upside down later.
export function* buildFar(look: Look, idx: number, late: boolean, scale: number, eve: Eve = ''): Build {
  const pad = 90, top = 560, c = canvas((CH + pad * 2) * scale, (top + 4) * scale), x = c.getContext('2d')!, slots: Slot[] = [];
  x.scale(scale, scale); x.translate(pad, top);
  const h = new Hand(x, look, look !== 5, late, eve), sd = 900 + idx * 41; yield;
  if (look === 6) return { c, slots, pad, top, scale };
  if (look === 3) { for (let i = 0; i < 4; i++) { const w = 100 + hash(sd, i) * 80; relative(h, 20 + i * 225 + hash(sd, i, 7) * 40, w, 130 + hash(sd, i, 2) * 250, i % 4, sd + i, slots); yield; } return { c, slots, pad, top, scale }; }
  if (look === 4) {
    // a shopping list, in pictures, because he could not spell it
    const items = ['0,0 0,-30 8,-38 8,-46! 18,-46! 18,-38 26,-30 26,0! z', '14,-34 2,-14 14,0 27,-14 z', '0,0 0,-20 12,-32 34,-30 42,-18 42,0! z', '0,-12 16,-24 36,-14 48,-24! 48,-2! 36,-12 16,0 z'];
    items.forEach((s, i) => { const q = S(s), y = -40 - i * 62; h.p.begin(sd + i); h.p.line({ closed: true, p: q.p.map((v, j) => v + (j % 2 ? y : 120)) }, 3); h.p.line({ p: [40, y - 8, 52, y, 78, y - 34], closed: false }, i === 2 ? 0.01 : 3.4); h.p.line({ p: [200, y - 12, 250, y - 14, 300 + 40 * hash(sd, i), y - 10], closed: false }, 3); });
    if (late) { doodle(h, [1, 3, 5, 4][idx % 4], 480, -60, sd + 1); return { c, slots, pad, top, scale }; }
    doodle(h, [1, 3, 5, 4][idx % 4], 420, -60, sd + 1); doodle(h, [2, 0, 1, 5][idx % 4], 640, -40, sd + 2); doodle(h, [5, 4, 3, 0][idx % 4], 520, -285, sd + 3);
    drawText(x, ['7 + 7 = 77', '100 - 1 = 7', '7 : 0 = ?', '1 2 3 4 5 7'][idx % 4], 470, -190, 56, { color: h.pal.line, weight: 0.055, seed: sd });
    return { c, slots, pad, top, scale };
  }
  const rows = [[[0, 210, 0], [220, 150, 2], [380, 330, 1], [720, 180, 3]], [[10, 320, 1], [340, 190, 0], [540, 160, 2], [710, 190, 0]], [[20, 180, 3], [210, 200, 0], [420, 150, 2], [580, 310, 1]]][idx % 3];
  let i = 0; for (const [a, w, t] of rows) { neighbour(h, a, w, t, sd + i++, slots, late && look === 2, look === 2); yield; }
  return { c, slots, pad, top, scale };
}

export function* buildGranny(w: number, ht: number, q: number): Generator<undefined, HTMLCanvasElement> { // the hat's grandmother. The white stripe goes through her too, see backdrop.ts
  const c = canvas(w * q, (ht + 8) * q), x = c.getContext('2d')!, p = new Pen(x); x.scale(q, q); x.translate(w / 2, ht + 4); p.amp = 1.4; p.begin(4);
  const s = spline([[-w * 0.47, 0, 1], [-w * 0.09, -ht + 9], [0, -ht], [w * 0.09, -ht + 9], [w * 0.47, 0, 1]], true); p.fill(s, '#2c1150'); yield; p.scrib(s, '#c2410e', 5.4, 7, 0.12, 5); yield; x.globalAlpha = 0.6; p.scrib(s, '#ffb067', 1.2, 21, 0.12, 24); x.globalAlpha = 1; p.line(s, 3.4, '#ffb067');
  return c;
}
export function* buildSky(look: Look, w: number, H: number, y0: number, y1: number, dpr: number, late: boolean, eve: Eve = ''): Generator<undefined, HTMLCanvasElement> {
  const c = canvas(w * dpr, H * dpr), x = c.getContext('2d')!; x.scale(dpr, dpr);
  const P = palette(look, late, eve), p = new Pen(x); p.amp = 2;
  if (look === 6) { const g = x.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, '#9fc0d8'); g.addColorStop(1, '#dfe9ee'); x.fillStyle = g; x.fillRect(0, 0, w, H); return c; }
  x.fillStyle = look === 4 ? P.sky : gridPattern(x, 13, dpr); x.fillRect(0, 0, w, H); yield;
  if (eve && look !== 4 && (yield* eveSky(x, p, P, eve, w, y0, y1))) return c; // the squares of the margin walk past, see backdrop.ts
  const mid = (y0 + y1) / 2;
  if (look === 5) {
    // three wet bands that ran into each other
    x.fillStyle = late ? '#e6d8f4' : '#ffd9b8'; x.fillRect(0, 0, w, H);
    for (let i = 0; i < 9; i++) { yield; const y = lerp(y0 - 30, y1 + 20, i / 8); x.globalAlpha = 0.42; x.fillStyle = (late ? ['#b99ae0', '#dcb8e4', '#ffd3e0', '#ffe6d0', '#cfe0f4'] : ['#ffb48c', '#ffd7a6', '#ffe9c4', '#cfe6ee', '#bfdde8'])[Math.min(4, Math.abs(i - 3))]; trace(x, spline([[-30, y - 30 + 20 * hash(i, 1)], [w * 0.3, y - 44], [w * 0.7, y - 26 + 24 * hash(i, 2)], [w + 30, y - 40], [w + 30, y + 40], [w * 0.55, y + 30 + 20 * hash(i, 3)], [-30, y + 44]], true), i, 5); x.fill(); }
    x.globalAlpha = 1; return c;
  }
  // broad marker, up and down, and a patch in the middle where he got tired
  const field = poly([-20, y0 - 60, w + 20, y0 - 60, w + 20, y1 + 14, -20, y1 + 14]);
  p.begin(look * 9); p.fill(field, P.sky); yield;
  x.globalAlpha = look === 3 ? 0.8 : 0.5; p.scrib(field, P.skyMark, 7, 24, look === 2 ? -1.2 : 1.12, 40); x.globalAlpha = 1; yield;
  if (look !== 3) { // the missed patch: squared paper with ragged marker ends
    const cx = (look === 1) !== late ? w * 0.72 : w * 0.3, cy = mid + (look === 1 ? 8 : 2), wide = look === 1 ? 1.12 : -1.2;
    x.save(); missed(x, cx, cy, w * 0.17, 43, wide, look + 3); x.fillStyle = gridPattern(x, 13, dpr); x.fill(); x.restore();
    if (look === 1) { p.begin(4); p.shape(moonShape(cx, cy, 25), '#fff7d6', 2.6, P.line, -3, 3); }
    else { for (const k of [-1, 1]) { p.begin(6 + k); p.shape(moonShape(cx + k * 26, cy + k * 5, 19), '#ffd000', 2.6, P.line, 5, -4); } }
  } else for (let i = 0; i < 46; i++) { const sx = hash(i, 1) * w, sy = lerp(y0, y1, hash(i, 2)); p.begin(i); const r = 1.4 + hash(i, 3) * 2.6; p.line({ p: [sx - r, sy - r, sx, sy, sx + r, sy + r], closed: false }, 1.3, i % 3 ? '#fff' : '#ff9a3a'); if (i % 2) p.line({ p: [sx + r, sy - r, sx, sy, sx - r, sy + r], closed: false }, 1.3, i % 3 ? '#fff' : '#ff9a3a'); }
  return c;
}
export const moonShape = (x: number, y: number, r: number): Shape => spline([[x - r * 0.2, y - r, 1], [x + r * 0.7, y - r * 0.6], [x + r, y + r * 0.2], [x + r * 0.5, y + r * 0.9], [x - r * 0.4, y + r, 1], [x + r * 0.15, y + r * 0.4], [x + r * 0.25, y - r * 0.3]], true);
// where he skipped: the ends of the strokes on either side, at the angle he was working in
export function missed(x: Ctx, cx: number, cy: number, w: number, h: number, ang: number, seed: number): void {
  x.beginPath(); const n = 11, C = Math.cos(ang), N = Math.sin(ang), nx = -N, ny = C, gap = (w * 2) / n;
  for (let i = 0; i < n; i++) { const o = -w + i * gap + gap / 2, r = Math.sqrt(Math.max(0, 1 - (o / w) * (o / w))), a = -h * r * (0.6 + 0.7 * hash(seed, i)), b = h * r * (0.6 + 0.7 * hash(seed, i, 2)), g = gap * 0.62, X = cx + nx * o, Y = cy + ny * o; x.moveTo(X + C * a - nx * g, Y + N * a - ny * g); x.quadraticCurveTo(X + C * (a - 7), Y + N * (a - 7), X + C * a + nx * g, Y + N * a + ny * g); x.lineTo(X + C * b + nx * g, Y + N * b + ny * g); x.quadraticCurveTo(X + C * (b + 7), Y + N * (b + 7), X + C * b - nx * g, Y + N * b - ny * g); x.closePath(); }
}
export function ring(p: Pen, x: number, y: number, r: number): void { // a coffee ring for a moon
  const c = p.ctx;
  for (let i = 0; i < 5; i++) { c.globalAlpha = 0.2 + 0.1 * (i % 2); p.begin(i * 5); p.amp = 2.4; p.line(circle(x + (hash(i, 1) - 0.5) * 5, y + (hash(i, 2) - 0.5) * 5, r + i * 1.3 - 3, r + i - 4), 2 + i * 1.3, '#9a6a3c'); }
  c.globalAlpha = 0.12; p.fill(circle(x, y, r), '#b98b58'); c.globalAlpha = 0.4; p.fill(circle(x + r * 1.05, y + r * 0.75, 4), '#9a6a3c'); p.fill(circle(x + r * 1.2, y + r * 0.86, 2.2), '#9a6a3c'); c.globalAlpha = 1;
}
