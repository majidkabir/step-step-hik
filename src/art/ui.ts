// Everything around the board: the three beats, the buttons, what was written, the pages, the room and the settings.
import { drawHat, drawHik, HC, poseOf, SHOE, SOCK } from '../hik/art/hik';
import { drawText, fromRight, measureText, script, type TextOpts } from '../hik/art/lettering';
import { circle, clamp, type Ctx, hash, lerp, moved, noodle, parse, Pen, poly, S, smooth, spline } from '../hik/art/pen';
import { gridPattern } from '../hik/art/places';
import { drawSticker } from '../hik/art/stickers';
import { LANGS, type Slip, say, UI, type UiKey } from '../content/story';
import { DROPPED, type Dropped, dropped, F, L, stone } from './things';
import { type Frame, type PageArt } from './page';
import { slipPaper } from './scenes';
import { shout, shoutWidth } from './shout';
import { BUTTER, HUES, INK, PAPER, RED } from './look';

export interface Hit { x: number; y: number; w: number; h: number; go: () => void; name: string }
export const tr = (k: UiKey, v?: Record<string, number>): string => say(UI[k], script.lang, v);
/** One frame of the user interface: draws, and remembers what can be pressed. */
export class Ui {
  hits: Hit[] = []; pressed = ''; p: Pen;
  constructor(public ctx: Ctx, public f: Frame, public t: number, public calm: boolean) { this.p = new Pen(ctx); this.p.amp = calm ? 0 : 0.5; this.p.ink = INK; }
  get step(): number { return this.calm ? 0 : Math.floor(this.t * 5) % 3; }
  hit(name: string, x: number, y: number, w: number, h: number, go: () => void): void { this.hits.push({ name, x, y, w, h, go }); }
  text(s: string, x: number, y: number, size: number, o: TextOpts = {}): { width: number; height: number } { const m = measureText(s, size, o), k = !o.maxWidth && m.width > this.f.w - 24 ? (this.f.w - 24) / m.width : 1; return drawText(this.ctx, s, x, y, size * k, { weight: 0.125, seed: s.length, ...o }); }
  /** A picture on a button, 100 x 100 units in a square of `size` round x, y. */
  icon(name: string, x: number, y: number, size: number, go: () => void, draw: (p: Pen) => void, label = name, room = 28): void {
    const c = this.ctx, down = this.pressed === name; c.save(); c.translate(x, y + (down ? 3 : 0)); c.rotate(down ? -0.12 : 0); c.scale(size / 100, size / 100); c.translate(-50, -50); this.p.begin(3 + name.length * 5 + this.step); draw(this.p); c.restore(); const r = Math.max(room, size / 2); this.hit(label, x - r, y - r, r * 2, r * 2, go);
  }
  sticker(id: string, x: number, y: number, size: number): void { this.ctx.save(); this.ctx.translate(x - size / 2, y - size / 2); drawSticker(this.ctx, id, size); this.ctx.restore(); }

  // ---------- on a page ----------
  top(chapter: number, n: number, of: number, open: () => void): void {
    const hu = HUES[chapter]!, col = hu.dark ? '#fff3d6' : hu.biro ? hu.ink : INK, y = this.f.top + 33, name = tr(`place${chapter + 1}` as UiKey), rtl = fromRight(), x = rtl ? this.f.w - 18 : 18; this.text(name, x, y, 25, { color: col, align: rtl ? 'right' : 'left', weight: 0.135 });
    const W = Math.min(this.f.w - 24, measureText(name, 25, { weight: 0.135 }).width); this.text(String(n + 1), rtl ? x - W - 14 : x + W + 14, y, 25, { color: hu.dark ? '#ffb067' : RED, align: rtl ? 'right' : 'left', weight: 0.15 }); void of;
    this.icon('book', rtl ? 32 : this.f.w - 32, y - 8, 36, open, (p) => { p.ink = INK; p.shape(poly([6, 18, 48, 26, 48, 88, 6, 80]), '#fff', 6); p.shape(poly([52, 26, 94, 18, 94, 80, 52, 88]), '#fff', 6); for (const q of ['16,38 38,42', '16,54 38,58', '62,42 84,38']) p.line(S(q), 5); p.line(S('62,58 84,70'), 6, RED); p.line(S('84,56 62,74'), 6, RED); }, tr('book'));
  }
  /** Two feet and a cross. What is black has been; what moves is next. */
  beats(n: number, since: number, hers: boolean, on = 1): void {
    if (on <= 0) return; const { w, h, bottom } = this.f, y = h - bottom - 42, c = this.ctx, rtl = fromRight(), gap = Math.min(52, w * 0.13); c.save(); c.globalAlpha = on;
    for (let i = 0; i < 3; i++) { const x = w / 2 + (rtl ? 1 - i : i - 1) * gap, done = i < n, next = i === n, b = next && !this.calm ? Math.abs(Math.sin(since * 3.2)) * (i === 2 ? 6 : 2.5) : 0, k = next ? 1.12 : 0.92; c.save(); c.translate(x, y - b); c.scale(k, k); const p = this.p; p.begin(40 + i + (next ? this.step : 0)); const pale = '#c5cbd6';
      if (i === 2) { const col = next ? RED : '#e3a5ad', r = 13; p.line({ closed: false, p: [-r, -r, 0, 0, r, r] }, 6.4, col, 0.7); p.line({ closed: false, p: [r, -r, 0, 0, -r, r] }, 6.4, col, 0.7); }
      else { c.rotate((i ? 0.14 : -0.14) * (rtl ? -1 : 1)); if (hers) { p.shape(poly([-15, 12, -15, -3, 0, -15, 15, -3, 15, 12]), done ? '#cf3a26' : next ? '#fff' : '#f2f4f8', next || done ? 2.8 : 2.2, next || done ? INK : pale); } else { const sole = S(i ? '-9,-14 0,-19 9,-13 8,2 5,8! -6,8! -8,1 z' : '-9,-13 0,-18 9,-14 7,0 7,8! -6,8! -7,0 z'), heel = S('-6,12! 6,12! 6,17 0,20 -6,17 z'); for (const s of [sole, heel]) p.shape(s, done ? (i ? HC.shoe : HC.green) : next ? '#fff' : '#f2f4f8', next || done ? 2.8 : 2.2, next || done ? INK : pale); } }
      c.restore(); }
    c.restore();
  }
  tools(o: { undo: () => void; again: () => void; hat: () => void }, can: boolean, ask: boolean): void {
    const { w, h, bottom } = this.f, y = h - bottom - 42, rtl = fromRight(), X = (k: number): number => (rtl ? w * (1 - k) : w * k), c = this.ctx; c.save(); c.globalAlpha = can ? 1 : 0.28;
    this.icon('undo', X(0.105), y, 38, o.undo, (p) => { p.line(S('92,62 78,36 52,28 24,40'), 11); p.line(S('40,14 16,42! 48,62'), 11); }, tr('undo')); this.icon('again', X(0.245), y, 34, o.again, (p) => { p.line(S('78,26 54,12 26,22 12,48 22,76 50,88 78,78 88,56'), 11); p.line(S('54,34 82,30! 82,4'), 11); }, tr('again')); c.restore();
    const wig = ask && !this.calm ? Math.sin(this.t * 9) * 0.13 : 0; this.icon('hat', X(0.885), y, 52, o.hat, (p) => { p.ctx.save(); p.ctx.translate(50, 74); p.ctx.rotate(0.1 + wig); p.ctx.scale(1.9, 1.9); drawHat(p, 0, 0, 0, 2.3, 1); p.ctx.restore(); }, tr('hat'));
  }
  lesson(key: UiKey, chapter: number, t: number): void { const { w, h, bottom } = this.f, hu = HUES[chapter]!; let size = 23; const o = { weight: 0.125, maxWidth: w * 0.88, lineHeight: 1.02, align: 'center' as const, seed: 3, color: hu.dark ? '#fff3d6' : hu.biro ? hu.ink : INK, halo: hu.ground, rim: 34, reveal: this.calm ? 1 : clamp(t / 1.3) }, s = tr(key); while (measureText(s, size, o).height > 58 && size > 16) size--; const m = measureText(s, size, o); drawText(this.ctx, s, w / 2, h - bottom - 116 - m.height + size * 0.86, size, o); }

  // ---------- what was written ----------
  slip(q: Slip, t: number, o: { moves: number; best: number; item?: Dropped; found: number; next: () => void; dance: () => void }): void {
    const { w, h, bottom } = this.f, k = this.calm ? 1 : smooth(clamp(t / 0.32)), H = Math.min(270, h * 0.36), y0 = h - bottom - H + (1 - k) * (H + bottom + 40), c = this.ctx, p = this.p, x0 = 14, W = w - 28, rtl = fromRight(); p.amp = 0;
    c.fillStyle = gridPattern(c, 13, this.f.dpr); c.beginPath(); c.moveTo(-4, y0 + 34); for (let i = 0; i <= 12; i++) c.lineTo((w * i) / 12, y0 + 34 + 4 * Math.sin(i * 2.3)); c.lineTo(w + 4, h + 4); c.lineTo(-4, h + 4); c.fill();
    const ph = H - 84, text = say(q.t, script.lang), talk = q.who === 'door' || q.who === 'cone' || q.who === 'preben', artist = q.who === 'artist'; p.begin(12); c.save(); c.translate(w / 2, y0 + ph / 2); c.rotate(q.who === 'her' ? -0.018 : q.who === 'him' ? 0.016 : 0); c.translate(-w / 2, -(y0 + ph / 2));
    if (q.who === 'her') slipPaper(p, x0, y0, W, ph, BUTTER, 2.6);
    else if (q.who === 'him') { const e: number[] = [x0, y0 + 4]; for (let i = 1; i <= 16; i++) e.push(x0 + (W * i) / 16, y0 + (i % 2 ? 7 : 1) + 3 * hash(i, 3)); e.push(x0 + W - 3, y0 + ph); for (let i = 15; i >= 0; i--) e.push(x0 + (W * i) / 16, y0 + ph + (i % 2 ? -5 : 1)); c.globalAlpha = 0.2; p.fill(moved(poly(e), 5, 7), INK); c.globalAlpha = 1; p.shape(poly(e), '#fff', 2.6); } // off the edge of something
    else if (artist) p.shape(poly([x0, y0 + 2, x0 + W, y0, x0 + W, y0 + ph, x0, y0 + ph]), PAPER, 1.6, '#8fa9e6');
    else p.shape(spline([[x0 + 16, y0 + 2], [w / 2, y0 - 3], [x0 + W - 14, y0 + 3], [x0 + W, y0 + ph * 0.5], [x0 + W - 18, y0 + ph - 2], [w * 0.36, y0 + ph + 2, 1], [w * 0.27, y0 + ph + 22, 1], [w * 0.28, y0 + ph + 1, 1], [x0 + 14, y0 + ph - 4], [x0, y0 + ph * 0.5]], true), '#fff', 3);
    let size = artist ? 34 : 26; const to: TextOpts = { weight: artist ? 0.085 : 0.12, maxWidth: W - 44, lineHeight: 1.1, seed: 5, color: artist ? '#6d7486' : INK, reveal: this.calm ? 1 : clamp((t - 0.25) / Math.max(0.5, text.length * 0.026)), ...(talk || artist ? { align: 'center' as const } : { box: W - 44 }) }; while (measureText(text, size, to).height > ph - 34 && size > 15) size--; const m = measureText(text, size, to); drawText(c, text, talk || artist ? w / 2 : x0 + 22, y0 + (ph - m.height) / 2 + size * 0.88, size, to);
    if (q.who === 'him') { const X = rtl ? x0 + 24 : x0 + W - 24, Y = y0 + ph - 20; p.line({ closed: false, p: [X - 6, Y - 6, X, Y, X + 6, Y + 6] }, 2.6); p.line({ closed: false, p: [X + 6, Y - 6, X, Y, X - 6, Y + 6] }, 2.6); } // he signs with what he has
    if (q.who === 'her') this.text('7', rtl ? x0 + 26 : x0 + W - 26, y0 + ph - 13, 25, { align: 'center', weight: 0.13 }); c.restore();
    const yb = h - bottom - 36 + (1 - k) * 200, X = (v: number): number => (rtl ? w - v : v), good = o.moves <= o.best;
    if (o.item) { const j = this.calm ? 1 : clamp((t - 0.5) / 0.3), up = Math.sin(j * Math.PI) * 24; c.save(); c.translate(X(38), yb + 16 - up); c.scale(1.05 * j + 0.001, 1.05 * j + 0.001); dropped(p, o.item, 2.4); c.restore(); if (j >= 1) this.text(tr('found', { n: o.found, m: DROPPED.length }), X(72), yb + 6, 20, { align: rtl ? 'right' : 'left' }); }
    else { this.text(tr('moves', { n: o.moves }), X(20), yb - 1, 21, { align: rtl ? 'right' : 'left' }); this.text(good ? tr('shortest') : tr('best', { n: o.best }), X(20), yb + 19, 15.5, { align: rtl ? 'right' : 'left', color: good ? '#a80a1c' : '#5d6472', weight: 0.13 }); }
    this.icon('dance', X(w - 118), yb, 34, o.dance, (q2) => { q2.shape(circle(28, 76, 17, 13), INK, 3); q2.shape(circle(76, 66, 17, 13), INK, 3); q2.line(S('42,76! 42,18!'), 8); q2.line(S('90,66! 90,8!'), 8); q2.line(S('42,20 90,10'), 15); }, tr('dance'), 26);
    const nudge = this.calm ? 0 : Math.max(0, Math.sin(this.t * 3)) * 4 * (rtl ? -1 : 1); this.next(X(w - 48) + nudge, yb - 2, o.next); this.hit(tr('next'), 0, 0, w, h - bottom - 70, o.next);
  }
  next(x: number, y: number, go: () => void, size = 58): void { this.icon('next', x, y, size, go, (p) => { const c = p.ctx; if (fromRight()) { c.translate(100, 0); c.scale(-1, 1); } p.shape(circle(50, 50, 46, 44), '#ffd23c', 5); p.line(S('24,52 48,48 74,50'), 11); p.line(S('54,26 66,38 77,50! 66,62 55,76'), 11); }, tr('next'), 32); }

  // ---------- the pages ----------
  pages(art: PageArt, o: { chapter: number; last: number; count: number; solved: (i: number) => boolean; open: (i: number) => boolean; at: number; items: (i: number) => Dropped | undefined; has: (d: Dropped) => boolean; pick: (i: number) => void; turn: (d: number) => void; room: () => void; settings: () => void; story: () => void }): void {
    const { w, h, top, bottom } = this.f, c = this.ctx, hu = HUES[o.chapter]!, rtl = fromRight(), col = hu.dark ? '#fff3d6' : hu.biro ? hu.ink : INK, H = art.horizon; c.drawImage(art.back(o.chapter), 0, 0, w, h);
    const name = tr(`place${o.chapter + 1}` as UiKey), z = Math.min(40, (w - 40) / (measureText(name, 100, { weight: 0.16 }).width / 100)); drawText(c, name, w / 2, H + 50, z, { weight: 0.16, align: 'center', color: col, seed: 4 });
    const n = o.count, cols = 3, rows = Math.ceil(n / cols), y0 = H + 84, low = h - bottom - 112, cell = Math.min((w - 40) / cols, (low - y0) / rows / 0.8, 116), ch = Math.min(cell * 0.86, (low - y0) / rows), lw = 230 / cell; let hy: (() => void) | undefined;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, q = r % 2 === (rtl ? 0 : 1) ? inRow - 1 - (i % cols) : i % cols, x = w / 2 + (q - (inRow - 1) / 2) * cell * 1.04, y = y0 + ch * (r + 0.5), open = o.open(i), done = o.solved(i); // a path that bends, like the street
      c.save(); c.translate(x, y); c.scale(cell / 112, cell / 112); this.p.begin(i * 3 + 1); this.p.ink = hu.biro ? hu.ink : INK; if (!open) c.globalAlpha = 0.7; stone(this.p, hu, 46, 34, i + o.chapter * 20, i % 2 === 1, lw, open ? 'stone' : 'pencil'); c.globalAlpha = 1; this.p.ink = INK;
      if (open) drawText(c, String(i + 1), done ? -14 : 0, 14, 38, { weight: 0.15, align: 'center', color: done ? INK : RED, seed: i, drunk: 0.8 }); if (done) { this.p.begin(i); slipPaper(this.p, 10, -20, 25, 22, BUTTER, lw * 0.6, false); this.p.line(S('15,-13 30,-14'), lw * 0.5); this.p.line(S('15,-7 26,-7'), lw * 0.5); }
      const it = o.items(i); if (it && open) { c.save(); c.translate(24, 27); c.scale(0.56, 0.56); if (o.has(it)) dropped(this.p, it, lw * 1.3); else { c.globalAlpha = 0.5; this.p.line(circle(0, -14, 13), lw * 1.2, hu.side); this.p.line(S('-3,-19 1,-22 4,-17 0,-13 0,-11'), lw * 1.1, hu.side); this.p.fill(circle(0, -6, 2), hu.side); } c.restore(); } c.restore();
      if (open) this.hit(String(i + 1), x - cell / 2, y - ch / 2, cell, ch, () => o.pick(i));
      if (i === o.at) hy = () => { const s = cell / 175, b = this.calm ? 0 : Math.sin(this.t * 2) * 1.5; c.save(); c.translate(x - cell * 0.27, y + cell * 0.1 + b * 0); c.scale(s, s); const v = poseOf({ x: 0, y: 0, vy: 0, speed: 0, mode: 'visit', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 0.4, airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: 0, hatOff: 0, sandwich: false, safe: 0 }, this.calm, Math.floor(this.t * 5), { oneEye: false, family: 0, face: 1.05 }); v.lookX = 0.7; this.p.begin(9); this.p.halo = 2; drawHik(this.p, v, 4); this.p.halo = 0; this.p.begin(9 + this.step); drawHik(this.p, v, 4); c.restore(); }; }
    hy?.();
    const y = h - bottom - 44; c.save(); if (o.chapter > 0) this.arrow('prev', rtl ? w - 44 : 44, y, rtl ? 1 : -1, () => o.turn(-1)); if (o.chapter < o.last) this.arrow('nextc', rtl ? 44 : w - 44, y, rtl ? -1 : 1, () => o.turn(1)); c.restore();
    this.icon('room', w / 2 - 58, y, 44, o.room, (p) => { p.shape(poly([10, 90, 10, 44, 50, 12, 90, 44, 90, 90]), '#cf3a26', 6); p.shape(poly([34, 74, 34, 46, 66, 46, 66, 74]), BUTTER, 5); p.line(S('50,46! 50,74!'), 4); }, tr('room')); this.icon('story', w / 2, y, 44, o.story, (p) => { slipPaper(p, 14, 16, 72, 66, BUTTER, 5); for (const q of ['26,40 74,40', '26,54 70,55', '26,68 56,68']) p.line(S(q), 5); }, tr('again2')); this.icon('gear', w / 2 + 58, y, 42, o.settings, (p) => { const q: number[][] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + 0.12, r = i % 2 ? 44 : 32; q.push([50 + Math.cos(a - 0.13) * r, 50 + Math.sin(a - 0.13) * r, 1], [50 + Math.cos(a + 0.13) * r, 50 + Math.sin(a + 0.13) * r, 1]); } p.shape(spline(q, true), '#ffd23c', 5.5); p.shape(circle(51, 50, 13), PAPER, 5); }, tr('settings')); void top;
  }
  arrow(name: string, x: number, y: number, d: number, go: () => void): void { this.icon(name, x, y, 40, go, (p) => { if (d < 0) { p.ctx.translate(100, 0); p.ctx.scale(-1, 1); } p.line(S('12,52 40,46 84,50'), 11); p.line(S('58,20 72,36 86,50! 72,64 58,82'), 11); }, d > 0 ? tr('next') : tr('back')); }
  close(go: () => void): void { this.icon('close', fromRight() ? 34 : this.f.w - 34, this.f.top + 26, 34, go, (p) => { p.halo = 8; p.paper = '#fff'; p.line(S('16,18 50,50 86,84'), 11, INK); p.line(S('84,16 50,50 14,86'), 11, INK); p.halo = 0; p.begin(8); p.line(S('16,18 50,50 86,84'), 12, INK); p.line(S('84,16 50,50 14,86'), 12, INK); }, tr('back')); }

  // ---------- her front room ----------
  room(o: { has: (d: Dropped) => boolean; home: boolean; found: number; close: () => void }): void {
    const { w, h, top, bottom } = this.f, c = this.ctx, p = this.p, floor = h * 0.66, u = Math.min(w / 390, h / 844); p.begin(2); p.amp = 1.2; p.fill(poly([-9, -9, w + 9, -9, w + 9, h + 9, -9, h + 9]), '#ffd9a0'); for (let i = 0; i < 9; i++) p.scrib(poly([w * (i / 8) - 14, -9, w * (i / 8) + 14, -9, w * (i / 8) + 14, floor, w * (i / 8) - 14, floor]), '#ffc678', 5, 9, 0.2, 8); for (let i = 0; i < 40; i++) p.fill(circle(w * ((i % 8) / 8 + 0.0625), top + 40 + Math.floor(i / 8) * h * 0.125, 3.6), '#ff8ab3');
    p.fill(poly([-9, floor, w + 9, floor, w + 9, h + 9, -9, h + 9]), '#c98a5a'); for (let i = 0; i < 7; i++) p.line(poly([w * (i / 6) , floor, w * (i / 6) + (i - 3) * w * 0.09, h + 9], false), 2.4, '#8a5a36'); p.shape(poly([-9, floor - 15, w + 9, floor - 16, w + 9, floor, -9, floor + 1]), '#fff', 2.8);
    const X = (k: number): number => w * k, Y = (k: number): number => top + 62 + (floor - top - 62) * k;
    p.shape(poly([X(0.31), Y(0.18), X(0.7), Y(0.175), X(0.7), Y(0.55), X(0.31), Y(0.555)]), o.home ? '#9fc6ff' : '#2a2178', 3.4); if (!o.home) for (let i = 0; i < 9; i++) p.fill(circle(X(0.34 + 0.33 * hash(i, 1)), Y(0.21 + 0.28 * hash(i, 2)), 1.6), '#fff'); else p.shape(circle(X(0.6), Y(0.28), 13 * u), '#ffe14d', 2); p.line(poly([X(0.505), Y(0.18), X(0.505), Y(0.55)], false), 3); p.line(poly([X(0.31), Y(0.36), X(0.7), Y(0.36)], false), 3); p.shape(poly([X(0.28), Y(0.555), X(0.73), Y(0.55), X(0.73), Y(0.585), X(0.28), Y(0.59)]), '#fff', 2.8);
    for (const d of [0, 1]) { const s = d ? -1 : 1, x = X(d ? 0.71 : 0.3); p.shape(spline([[x, Y(0.16), 1], [x + s * w * 0.12, Y(0.16), 1], [x + s * w * 0.08, Y(0.36)], [x + s * w * 0.03, Y(0.44)], [x + s * w * 0.045, Y(0.56), 1], [x, Y(0.56), 1]], true), '#ff8ab3', 2.6); }
    const shelf = (a: number, b: number, y: number): void => { p.shape(poly([X(a), Y(y), X(b), Y(y), X(b), Y(y) + 9, X(a), Y(y) + 9]), '#a8673a', 2.6); }; shelf(0.03, 0.25, 0.34); shelf(0.03, 0.25, 0.58); shelf(0.76, 0.98, 0.34); shelf(0.76, 0.98, 0.58);
    // a table, a chair, and his bed at the back
    p.shape(poly([X(0.56), floor + 2, X(0.97), floor + 2, X(0.97), floor + 14 * u, X(0.56), floor + 14 * u]), '#7d95ff', 2.8); p.shape(poly([X(0.56), floor - 34 * u, X(0.97), floor - 30 * u, X(0.97), floor + 4, X(0.56), floor + 4]), o.home ? '#7d95ff' : '#fff', 2.8); p.shape(poly([X(0.965), floor + 18 * u, X(0.965), floor - 74 * u, X(0.995), floor - 74 * u, X(0.995), floor + 18 * u]), '#a8673a', 2.8); p.shape(circle(X(0.87), floor - 40 * u, 26 * u, 13 * u), '#fff', 2.6);
    const ty = h * 0.8; p.shape(poly([X(0.06), ty, X(0.62), ty - 3, X(0.65), ty + 13, X(0.03), ty + 15]), '#e0a25e', 3); for (const x of [0.1, 0.56]) p.shape(poly([X(x), ty + 14, X(x + 0.03), ty + 14, X(x + 0.025), h - bottom - 38, X(x + 0.005), h - bottom - 38]), '#a8673a', 2.8);
    const spot: Record<Dropped, [number, number, number]> = { cup: [0.16, ty, 1], teapot: [0.3, ty, 1.15], toast: [0.43, ty, 1], candle: [0.54, ty, 1], clock: [0.09, Y(0.34), 1], radio: [0.19, Y(0.34), 0.95], book: [0.09, Y(0.58), 1], jar: [0.19, Y(0.58), 1], bell: [0.82, Y(0.34), 0.95], duck: [0.92, Y(0.34), 1], kettle: [0.82, Y(0.58), 1], spoon: [0.93, Y(0.58), 1], plant: [0.39, Y(0.565), 1.2], picture: [0.5, Y(0.155), 0.95], lampshade: [0.62, Y(0.565), 1.05], cushion: [0.7, floor - 2, 1.15], slipper: [0.76, h - bottom - 72, 1.15], sock: [0.9, h - bottom - 66, 1.15], umbrella: [0.06, floor + 22, 1.35], rug: [0.32, h - bottom - 50, 2.1] };
    p.amp = this.calm ? 0 : 0.4; for (const id of ['rug', ...DROPPED.filter((d) => d !== 'rug')] as Dropped[]) { const [x, y, k] = spot[id], have = o.has(id); c.save(); c.translate(X(x), y); c.scale(k * u * 1.05, k * u * 1.05); p.begin(id.length * 3); if (have) dropped(p, id, 2.3); else { p.mono = '#b07a48'; p.paper = '#ffe6c2'; c.globalAlpha = 0.4; dropped(p, id, 1.6); p.mono = ''; } c.restore(); }
    c.save(); c.globalAlpha = 0.92; p.begin(3); const px = fromRight() ? w * 0.22 : w * 0.06; p.shape(poly([px, top + 8, px + w * 0.72, top + 6, px + w * 0.72, top + 58, px, top + 59]), PAPER, 2.4); c.restore(); this.text(tr('dropped'), fromRight() ? w * 0.91 : w * 0.09, top + 28, 17.5, { maxWidth: w * 0.65, lineHeight: 1, align: fromRight() ? 'right' : 'left' });
    this.text(tr('found', { n: o.found, m: DROPPED.length }), w * 0.5, h - bottom - 12, 24, { align: 'center', weight: 0.14, color: '#fff', halo: INK, rim: 9 }); this.close(o.close);
  }

  settings(o: { on: Record<'sound' | 'music' | 'vibration' | 'calm', boolean>; flip: (k: 'sound' | 'music' | 'vibration' | 'calm') => void; lang: (l: 'en' | 'da' | 'fa') => void; close: () => void }): void {
    const { w, h, top, bottom } = this.f, c = this.ctx, rtl = fromRight(), X = (v: number): number => (rtl ? w - v : v), al = rtl ? 'right' as const : 'left' as const; c.fillStyle = gridPattern(c, 13, this.f.dpr); c.fillRect(0, 0, w, h); this.text(tr('settings'), X(24), top + 42, 36, { weight: 0.155, align: al }); this.close(o.close);
    const row = Math.min(74, (h - top - bottom - 290) / 4); (['sound', 'music', 'vibration', 'calm'] as const).forEach((k, i) => { const y = top + 104 + i * row, on = o.on[k]; this.text(tr(k), X(28), y, Math.min(27, (27 * (w - 196)) / measureText(tr(k), 27, { weight: 0.125 }).width), { align: al }); const bx = X(w - 62); this.p.begin(i * 4 + 2); this.p.shape(poly([bx - 33, y - 28, bx + 33, y - 29, bx + 33, y + 9, bx - 32, y + 10]), on ? '#2fc987' : '#e6e9ee', 3); this.p.shape(circle(bx + (on ? 15 : -15) * (rtl ? -1 : 1), y - 9, 14), '#fff', 3); this.text(on ? tr('on') : tr('off'), X(w - 112), y - 1, 19, { align: rtl ? 'left' : 'right', color: '#5d6472' }); this.hit(`${tr(k)}: ${on ? tr('on') : tr('off')}`, 10, y - row * 0.6, w - 20, row, () => o.flip(k)); });
    const y = top + 104 + 4 * row + 6; this.text(tr('language'), X(28), y, 27, { align: al }); LANGS.forEach(([id, name], i) => { const bw = (w - 60) / 3, x = 24 + i * (bw + 6), sel = script.lang === id; this.p.begin(i * 3 + 30); this.p.shape(poly([x, y + 20, x + bw, y + 18, x + bw, y + 66, x + 1, y + 67]), sel ? '#ffd23c' : '#fff', sel ? 3.4 : 2.2); this.text(name, x + bw / 2, y + 51, 23, { align: 'center', weight: sel ? 0.16 : 0.12 }); this.hit(name, x, y + 14, bw, 58, () => o.lang(id)); });
    const pr = tr('privacy'); let z = 17; while (measureText(pr, z, { maxWidth: w - 52 }).height > h - bottom - y - 92 && z > 12) z--; drawText(c, pr, X(26) - (rtl ? w - 52 : 0), y + 104, z, { maxWidth: w - 52, color: '#5d6472', weight: 0.115, box: w - 52 });
  }
}
void lerp; void noodle; void parse; void SHOE; void SOCK; void F; void L; void shout; void shoutWidth;
