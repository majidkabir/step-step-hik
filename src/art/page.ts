// A page: sky and houses at the top, a lawn, and a few paving stones. What stands still is drawn once; he is drawn every frame.
import type { HikView } from '../hik/contract';
import { drawHik, type Pose, poseOf } from '../hik/art/hik';
import { houseBody, type HousePose, restPose } from '../hik/art/house';
import { drawText, script } from '../hik/art/lettering';
import { canvas, circle, clamp, type Ctx, hash, lerp, Pen, poly, seg, smooth, spline } from '../hik/art/pen';
import { buildFar, buildNear, buildSky, type Chunk, gridPattern, ring as coffee } from '../hik/art/places';
import { BIN, CONE, DOOR, DX, DY, FLOOR, HEDGE, HOUSE, isOpen, ITEM, type Level, LID, move, type Moved, RING, RUB, type State, WATER } from '../core/rules';
import { cross, door, type Dropped, dropped, envOf, fromStreet, glass, hedge, ring, stone } from './things';
import { type Hue, HUES, INK, RED } from './look';
import { shout, shoutWidth } from './shout';
import { dust, type Eye, outside, ripple, scraps, spring, whoosh } from './life';

export const STEP_T = 0.17, HIC_T = 0.46, SQUASH = 0.9;
/** How long a move takes to watch. */
export const lasts = (m: Moved): number => (m.kind === 'step' ? STEP_T : HIC_T + m.via.length * HIC_T * 0.92);
export interface Scene {
  level: Level; chapter: number; item?: Dropped; number: number;
  now: State; was?: State; moved?: Moved; t: number;     // t: seconds since the last move began
  bump?: { d: number; t: number };                        // he tried something that cannot be done
  hint?: { d: number; t: number; no?: boolean };
  time: number; calm: boolean; cured?: boolean; said?: number; // cured: the count has stopped. said: seconds since she said it
  age?: number;                                           // seconds since the page was opened: the stones are laid one after the other
  idle?: number;                                          // seconds since anybody did anything
  face?: number;                                          // -1 left to 1 right; he is made of paper, so he turns like paper
  rewind?: boolean;                                       // the clock of this move runs backwards
  loud?: number;                                          // seconds since the last hiccup
  gone?: number;                                          // 0..1 he is through the door
  lesson?: boolean;                                       // room for a line of writing under the board
  lift?: number;                                          // 0..1 the board makes room for a slip of paper
  quiet?: boolean;                                        // no marks: a page being danced once more
}
export interface Frame { w: number; h: number; dpr: number; top: number; bottom: number }

export class PageArt {
  private f: Frame = { w: 390, h: 844, dpr: 1, top: 0, bottom: 0 };
  private backs = new Map<string, HTMLCanvasElement>(); private sprites = new Map<string, { c: HTMLCanvasElement; x: number; y: number }>();
  private eyes: Eye[] = []; private near = 0.3; private low = 0; private high = 0; c = 60; x0 = 0; y0 = 0; horizon = 200; private hue: Hue = HUES[0]!; private level?: Level;
  resize(f: Frame): void { this.f = f; this.clear(); this.horizon = Math.round(f.top + (f.h - f.top - f.bottom) * 0.235); }
  clear(): void { for (const c of this.backs.values()) c.width = 0; this.backs.clear(); this.sprites.clear(); this.level = undefined; }

  /** Where the squares are: as large as they can be, in the middle of the lawn. */
  private lay(l: Level, lesson = false): void {
    if (this.level === l) return; this.level = l; const { w, h, bottom } = this.f;
    let ax = 99, ay = 99, bx = -1, by = -1; l.cells.forEach((c, i) => { if (!c) return; const x = i % l.w, y = Math.floor(i / l.w); ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); });
    const roomY = h - bottom - (lesson ? 188 : 112) - this.horizon - 26, roomX = w - 30, nx = bx - ax + 1, ny = by - ay + 1.7;
    this.c = Math.min(76, roomX / nx, roomY / ny / SQUASH); this.x0 = w / 2 - ((ax + bx + 1) / 2) * this.c; this.y0 = this.horizon + 26 + roomY / 2 - ((ay + by + 1 - 0.55) / 2) * this.c * SQUASH;
    this.high = this.y0 + (ay - 0.5) * this.c * SQUASH; this.low = this.y0 + (by + 1.2) * this.c * SQUASH; this.sprites.clear();
  }
  at(l: Level, i: number): [number, number] { return [this.x0 + ((i % l.w) + 0.5) * this.c, this.y0 + (Math.floor(i / l.w) + 0.5) * this.c * SQUASH]; }
  private pen(ctx: Ctx, amp = 0.5): Pen { const p = new Pen(ctx); p.amp = amp; p.ink = this.hue.biro ? this.hue.ink : INK; return p; }

  /** Sky, houses and lawn: the same for a whole chapter. */
  back(chapter: number): HTMLCanvasElement {
    const key = String(chapter), have = this.backs.get(key); if (have) return have; for (const [k, c] of this.backs) { c.width = 0; this.backs.delete(k); }
    const { w, h, top, dpr } = this.f, hu = HUES[chapter]!, H = this.horizon, c = canvas(w * dpr, h * dpr), x = c.getContext('2d')!; x.scale(dpr, dpr);
    const run = <T>(g: Generator<unknown, T>): T => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
    x.drawImage(run(buildSky(hu.look, w, H + 40, top + 6, H + 10, dpr, hu.late)), 0, 0, w, H + 40); const p = new Pen(x); p.amp = 0.6;
    if (hu.look === 4) { x.fillStyle = '#fdfdf8'; x.fillRect(0, 0, w, h); x.fillStyle = gridPattern(x, 13, dpr, true); x.fillRect(0, 0, w, h); coffee(p, w * 0.8, top + (H - top) * 0.42, w * 0.1); }
    if (hu.late) sun(p, w * 0.3, (top + 6 + H + 10) / 2 + 6, w * 0.075); if (hu.look === 5) { p.begin(3); const X = w * 0.5, Y = H - 26, r = w * 0.13; for (let i = 0; i < 13; i++) { const a = -Math.PI + (i / 12) * Math.PI; p.line({ closed: false, p: [X + Math.cos(a) * r * 1.2, Y + Math.sin(a) * r * 1.2, X + Math.cos(a) * r * 1.42, Y + Math.sin(a) * r * 1.42, X + Math.cos(a) * r * 1.64, Y + Math.sin(a) * r * 1.64] }, 3, '#ffb000'); } p.fill(circle(X, Y, r), '#ffd45e'); x.globalAlpha = 0.5; p.scrib(circle(X, Y, r * 0.9), '#ffb93a', 4, 9, -0.9, 6); x.globalAlpha = 1; for (const d of [-1, 1]) { p.fill(circle(X + d * r * 0.34, Y - r * 0.42, 3.4, 4.2), INK); } }
    const s = ((H - top) * 0.74) / 480; this.eyes = []; this.near = s; const W = 900 * s, tile = (t: Chunk, X: number, Y: number): void => { x.drawImage(t.c, X - t.pad * s, Y - t.top * s, t.c.width / t.scale * s, t.c.height / t.scale * s); };
    const words = (k: string): string => k; let X = -W * (0.12 + 0.17 * chapter); for (let i = chapter; X < w; i++, X += W) { const n = run(buildNear(hu.look, i, hu.late, s * dpr, words)); tile(n, X, H + 6);
      p.amp = 0; for (const sl of n.slots) if (sl.kind !== 'quiet' && sl.kind !== 'who' && sl.kind !== 'walker' && sl.kind !== 'lamp' && hash(i, Math.round(sl.x)) < 0.62) { const cx = X + sl.x * s, cy = H + 6 + sl.y * s, r = Math.min(sl.w, sl.h) * s * 0.34; if (hu.dark) continue; if (cx > -r && cx < w + r) this.eyes.push({ x: cx, y: cy, r, seed: i * 90 + Math.round(sl.x) }); } } // somebody is always looking
    void buildFar; p.amp = 0.6;
    // the lawn. He did not get quite to the bottom of the paper
    x.save(); const low = h - this.f.bottom - 92; x.beginPath(); x.moveTo(-5, H + 3); for (let i = 0; i <= 12; i++) x.lineTo((w * i) / 12, H + 2 + Math.sin(i * 1.7 + chapter) * 2.4); x.lineTo(w + 5, low); x.lineTo(-5, low); x.closePath(); if (!hu.biro) { x.fillStyle = gridPattern(x, 13, dpr); x.fillRect(0, H, w, h - H); } x.fillStyle = hu.ground; if (!hu.biro) x.fill(); x.clip();
    if (!hu.biro) { x.globalAlpha = hu.dark ? 0.55 : 0.7; p.begin(5); p.scrib(poly([-20, H - 6, w + 20, H - 6, w + 20, low + 14, -20, low + 14]), hu.mark, 9, 27, -1.08, 40); x.globalAlpha = 1; }
    if (hu.dark) for (let i = 0; i < 26; i++) { const gx = hash(i, 31) * w, gy = lerp(H + 20, low - 10, hash(i, 32)); p.begin(i); p.line({ closed: false, p: [gx, gy, gx + 9, gy - 1, gx + 18, gy] }, 1.6, '#6f5fd0'); }
    x.restore(); if (!hu.biro) { x.save(); x.strokeStyle = hu.ground; x.lineCap = 'round'; x.lineWidth = 15; for (let i = -2; i < w / 12 + 3; i++) { const X0 = i * 12, d = 4 + 24 * hash(i, chapter, 3) * (0.55 + 0.45 * Math.sin(i * 0.5 + chapter)); x.beginPath(); x.moveTo(X0 + 9, low - 12); x.lineTo(X0 + 9 - d * 0.47, low + d); x.stroke(); } x.restore(); }
    p.begin(8); p.line({ closed: false, p: Array.from({ length: 26 }, (_, i) => (i % 2 ? H + 3 + Math.sin(i * 0.8) * 2 : (w * i) / 24)) }, hu.look === 5 ? 1.6 : 3, hu.biro ? hu.ink : hu.dark ? '#ffb067' : hu.edge, 1);
    this.backs.set(key, c); return c;
  }

  /** The street with everybody in it. at: what they are looking at. */
  street(ctx: Ctx, chapter: number, time: number, calm: boolean, at: [number, number], loud = 9): void { const { w, h, bottom } = this.f; ctx.drawImage(this.back(chapter), 0, 0, w, h); outside(ctx, { w, h, H: this.horizon, low: h - bottom - 92, s: this.near, chapter, hue: HUES[chapter]!, eyes: this.eyes, time, calm, at, loud }); }

  private sprite(key: string, w: number, up: number, down: number, seed: number, f: (p: Pen, u: number) => void): { c: HTMLCanvasElement; x: number; y: number } {
    const k = key + '|' + seed, have = this.sprites.get(k); if (have) return have; const u = this.c / 100, d = this.f.dpr, c = canvas(w * 2 * u * d, (up + down) * u * d), x = c.getContext('2d')!; x.scale(d * u, d * u); x.translate(w, up);
    const p = this.pen(x, 0.8); p.begin(seed); f(p, u); const r = { c, x: w * u, y: up * u }; if (this.sprites.size > 160) this.sprites.clear(); this.sprites.set(k, r); return r;
  }
  private put(ctx: Ctx, s: { c: HTMLCanvasElement; x: number; y: number }, x: number, y: number): void { ctx.drawImage(s.c, x - s.x, y - s.y, s.c.width / this.f.dpr, s.c.height / this.f.dpr); }
  /** One pen line, in centimetres of the board. */
  get lw(): number { return clamp((2.1 / this.c) * 100, 2.6, 5); }

  draw(ctx: Ctx, v: Scene): void {
    const l = v.level; this.hue = HUES[v.chapter]!; this.lay(l, v.lesson); const hu = this.hue, { w, h } = this.f, u = this.c / 100, lw = this.lw, step = v.calm ? 0 : Math.floor(v.time * 4) % 3, m = v.moved, D = m ? lasts(m) : 0, k = m ? clamp(v.t / D) : 1, busy = !!m && v.t < D && !!v.was, g = busy ? v.was!.g : v.now.g;
    this.street(ctx, v.chapter, v.time, v.calm, this.at(l, v.now.p), v.loud);
    ctx.save(); if (v.lift) { const free = h - this.f.bottom - Math.min(270, h * 0.36) - 14, from = this.horizon + 16, q = Math.min(1, (free - from) / (this.low - this.high)), k0 = lerp(1, q, v.lift), low = Math.max(0, this.high + (this.low - this.high) / 2 + ((this.low - this.high) * q) / 2 - free), mid = (this.low + this.high) / 2; ctx.translate(w / 2, mid - low * v.lift); ctx.scale(k0, k0); ctx.translate(-w / 2, -mid); }
    const open = isOpen(l, g), [hx, hy] = this.at(l, v.now.p);
    const age = v.calm ? 9 : v.age ?? 9, far = (i: number, j: number): number => Math.abs((i % l.w) - (j % l.w)) + Math.abs(Math.floor(i / l.w) - Math.floor(j / l.w)), fresh = age < 1.6, live = !!m && !v.rewind && !v.calm && !!v.was;
    const laid = (i: number): number => age - 0.05 - far(i, l.start) * 0.045, give = (i: number): number => { if (!live) return 0; const d = far(i, m!.to), a = v.t - D; if (m!.kind === 'step') return d ? 0 : ripple(a, 4); return d > 4 ? 0 : ripple(a - d * 0.05, 8.5 / (1 + d * 0.9)); }; // a hiccup is felt four stones away
    // ---- the stones, and what lies flat on them
    for (let i = 0; i < l.cells.length; i++) {
      const c = g[i]!, [x, y0] = this.at(l, i); if (!(c & FLOOR) || c & HEDGE) continue; const z = fresh ? spring(laid(i), 0.42) : c & LID && live && m!.pushed?.fell && m!.pushed.to === i ? spring(v.t - D - 0.1, 0.4) : 1; if (z < 0.04) continue; const y = y0 + give(i) + (1 - z) * 26; if (z !== 1) { ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-x, -y); } const odd = ((i % l.w) + Math.floor(i / l.w)) % 2 === 1, kind = c & LID ? 'lid' : c & RUB ? 'pencil' : 'stone';
      this.put(ctx, this.sprite(`s${i}${kind}`, 62, 56, 66, 1, (p) => { p.begin(i * 7 + 3); stone(p, hu, 47, 47 * SQUASH, i, odd, lw, kind); }), x, y);
      if (c & RING) this.put(ctx, this.sprite(`o${c & (BIN | CONE) ? 1 : 0}`, 50, 46, 46, 3 + step, (p) => ring(p, 47, 47 * SQUASH, lw, !!(c & (BIN | CONE)))), x, y); if (z !== 1) ctx.restore();
    }
    const FX = this.c * 0.24; if (live) { const [ax, ay] = this.at(l, m!.from), [bx, by] = this.at(l, m!.to), hop = m!.kind === 'hic'; dust(ctx, ax, ay + FX, v.t, hop ? 1 : 0.15, hu); if (!v.now.won) dust(ctx, bx, by + FX, v.t - D, hop ? 1.15 : 0.1, hu); } if (fresh) { const [ax, ay] = this.at(l, l.start); dust(ctx, ax, ay + FX, age - 0.62, 1, hu); }
    if (m?.rubbed !== undefined && v.t < D + 0.45 && !v.rewind) { const [x, y] = this.at(l, m.rubbed), i = m.rubbed, q = clamp((v.t - 0.08) / 0.42); if (!busy || v.t > 0.08) { if (q < 1) { ctx.save(); ctx.beginPath(); ctx.rect(x - this.c + this.c * 1.6 * q, y - this.c, this.c * 2, this.c * 2); ctx.clip(); if (!(g[i]! & FLOOR)) this.put(ctx, this.sprite(`s${i}pencil`, 62, 56, 66, 1, (p) => { p.begin(i * 7 + 3); stone(p, hu, 47, 47 * SQUASH, i, false, lw, 'pencil'); }), x, y); ctx.restore(); if (!v.calm) { ctx.save(); ctx.translate(x - this.c * 0.45 + this.c * 0.95 * q, y + Math.sin(q * 28) * this.c * 0.26); ctx.rotate(-0.5); ctx.scale(u, u); const p = this.pen(ctx, 0); p.ink = INK; p.shape(poly([-20, -10, 18, -10, 21, 10, -18, 11]), '#ff9dbd', lw); p.shape(poly([0, -10, 18, -10, 21, 10, 2, 10]), '#7d95ff', lw); ctx.restore(); } } this.crumbs(ctx, x, y, v.t - 0.08, i32(i)); } } // rubbed out
    // ---- where a hiccup would put him
    if (!busy && v.now.n === 2 && !v.now.won && !v.quiet && !v.cured) for (const d of [0, 1, 2, 3] as const) { const o: Moved = { kind: 'hic', dir: d, from: 0, to: 0, via: [], cones: [] }, t = move(l, v.now, d, o); if (typeof t === 'string') continue; const [x, y] = this.at(l, o.to), z = clamp((v.t - D) / 0.22); ctx.save(); ctx.translate(x, y + (o.to === v.now.p ? 0 : 2)); ctx.scale(u, u); const p = this.pen(ctx, v.calm ? 0 : 0.7); p.begin(20 + d + step); p.halo = 2.2 / u; p.paper = '#fff'; if (z > 0.95) cross(p, 21, lw * 1.05); p.halo = 0; p.begin(20 + d + step); cross(p, 21, lw * 1.05, v.calm ? 1 : z); ctx.restore(); }

    // ---- the word stays where he said it, and he is in front of it
    if (m?.kind === 'hic' && v.was && !v.now.won) { const [x, y] = this.at(l, m.from); this.word(ctx, x + this.c * 0.42, y - this.c * 1.02, v.t, l.hers); }
    // ---- everything that stands up, from the back to the front
    const list: { y: number; f: () => void }[] = [], add = (y: number, f: () => void): void => { list.push({ y, f }); };
    const local = (x: number, y: number, seed: number, f: (p: Pen) => void, amp = 0.7): void => { ctx.save(); ctx.translate(x, y); ctx.scale(u, u); const p = this.pen(ctx, v.calm ? 0 : amp); p.begin(seed); f(p); ctx.restore(); };
    const shade = (x: number, y: number, r: number, a = 1): void => { ctx.save(); ctx.globalAlpha = 0.2 * a; ctx.fillStyle = hu.dark ? '#1a1250' : hu.biro ? '#5570cf' : '#3a2450'; ctx.beginPath(); ctx.ellipse(x, y, r * this.c, r * this.c * 0.36, 0, 0, 7); ctx.fill(); ctx.restore(); };
    for (let i = 0; i < l.cells.length; i++) {
      const c = g[i]!, [x, y0] = this.at(l, i); if (!c) continue; const y = y0 + give(i), foot = y + this.c * 0.24, had = list.length;
      if (c & HEDGE) add(y + this.c * 0.2, () => this.put(ctx, this.sprite(`h${i}${hu.dark && !v.calm ? Math.floor(v.time * 1.3 + i) % 2 : 0}`, 78, 112, 56, 1 + (hu.dark ? 0 : step), (p) => { p.begin(i * 5 + step); hedge(p, hu, 44, i, lw, hu.dark && !v.calm ? v.time : 0.1); }), x, y));
      if (c & DOOR) add(y + this.c * 0.12, () => { const near = v.gone !== undefined ? 1 : 0, o = v.now.won ? smooth(clamp(v.t / 0.16)) * (1 - smooth(((v.gone ?? 0) - 0.75) * 5)) : near; const glad = live && m!.opened ? v.t - D : -1, gulp = v.now.won ? v.t - D - 0.06 : -1, wob = glad > 0 ? ripple(glad, 0.24) : 0, sq = gulp > 0 ? ripple(gulp, 0.26) : 0; if (glad > 0 && glad < 0.55) { ctx.save(); ctx.globalAlpha = 1 - glad / 0.55; ctx.strokeStyle = '#ff9d00'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j < 9; j++) { const a = Math.PI + (j / 8) * Math.PI, r0 = this.c * (0.85 + glad * 0.9), r1 = r0 + this.c * 0.2; ctx.moveTo(x + Math.cos(a) * r0, y - this.c * 0.3 + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y - this.c * 0.3 + Math.sin(a) * r1); } ctx.stroke(); ctx.restore(); } ctx.save(); ctx.translate(x, y + this.c * 0.24); ctx.rotate(wob); ctx.scale(1 + sq, 1 - sq); ctx.translate(-x, -y - this.c * 0.24); local(x, y, 4 + step, (p) => door(p, hu, v.chapter, o, open, lw, v.time, v.calm, v.number)); ctx.restore(); });
      if (c & WATER) add(foot - 2, () => local(x, foot, 6, (p) => glass(p, lw, v.calm ? 0 : v.time)));
      if (c & ITEM && v.item) add(foot - 3, () => { const b = v.calm ? 0 : Math.sin(v.time * 2.2) * 3; shade(x, foot + 2, 0.2); local(x, foot - 5 * u - b * u, 7, (p) => { dropped(p, v.item!, lw); if (Math.sin(v.time * 2.6) > -0.3) for (const a of [-2.2, -1.57, -0.94]) p.line({ closed: false, p: [Math.cos(a) * 36, -20 + Math.sin(a) * 38, Math.cos(a) * 41, -20 + Math.sin(a) * 43, Math.cos(a) * 47, -20 + Math.sin(a) * 49] }, lw * 0.8, hu.dark ? '#fff' : p.ink); }); });
      if (c & BIN) { const pu = busy && m!.pushed?.from === i ? m!.pushed : undefined, over = busy && m!.via.includes(i) ? m!.via.indexOf(i) : -1; const [tx, ty] = pu ? this.at(l, pu.to) : [x, y], q = pu ? smooth(clamp(v.t / STEP_T * 1.15)) : 0, X = lerp(x, tx, q), Y = lerp(foot, ty + this.c * 0.24, q);
        const hit = over >= 0 ? v.t - (HIC_T * (0.92 * over + 0.96)) : -1, sq = hit > 0 && hit < 0.6 ? 1 - hit / 0.6 : 0; add(Y, () => { shade(X, Y + 1, 0.36); if (sq > 0) local(X, Y, 11, (p) => { ctx.scale(0.76, 0.76); fromStreet(p, 'bin', { squash: sq }, envOf(hu, lw * 1.1, v.time, step, v.calm)); }); else { ctx.save(); if (pu) { ctx.translate(X, Y); ctx.rotate(Math.sin(q * Math.PI) * 0.09 * (tx > x ? 1 : -1)); ctx.translate(-X, -Y); } this.put(ctx, this.sprite('bin', 62, 104, 14, 11 + step, (p) => { p.ctx.scale(0.76, 0.76); if (hu.biro) { p.mono = hu.ink; p.paper = '#fff'; } fromStreet(p, 'bin', {}, envOf(hu, lw * 1.2, 0, step, true)); }), X, Y); ctx.restore(); } }); }
      if (c & CONE) { const go = busy ? m!.cones.find(([a]) => a === i) : undefined, [tx, ty] = go ? this.at(l, go[1]) : [x, y], q = go ? clamp((v.t - 0.1) / 0.32) : 0, X = lerp(x, tx, smooth(q)), Y = lerp(foot, ty + this.c * 0.24, smooth(q)), up = Math.sin(q * Math.PI) * (go && go[0] !== go[1] ? 0.55 : 0.22), puff = !busy && v.now.n === 2 ? clamp((v.t - D) / 0.2) * 0.8 : go && q <= 0 ? 1 : 0;
        add(Y, () => { shade(X, Y + 1, 0.3, 1 - up * 0.6); local(X, Y - up * this.c, 13 + i, (p) => { ctx.scale(0.98, 0.98); p.mono = hu.biro ? hu.ink : ''; p.paper = '#fff'; p.ink = hu.biro ? hu.ink : INK; fromStreet(p, 'cone', { act: puff || (go ? 1 : 0), y: up || undefined }, { ...envOf(hu, lw, v.time, step, v.calm), hikDx: clamp((hx - X) / this.c / 2, -1, 1) }); }); }); }
      if (c & HOUSE) { const go = busy ? m!.house : undefined, [tx, ty] = go ? this.at(l, go[1]) : [x, y], q = go ? clamp((v.t - 0.12) / 0.34) : 0, X = lerp(x, tx, smooth(q)), Y = lerp(foot, ty + this.c * 0.24, smooth(q)), up = go && go[0] !== go[1] ? Math.sin(q * Math.PI) * 0.4 : go ? Math.sin(q * Math.PI) * 0.12 : 0;
        add(Y + 1, () => { shade(X, Y + 1, 0.5, 1 - up * 0.5); const o = restPose(); o.lookX = clamp((hx - X) / this.c, -1, 1); o.lookY = clamp((hy - Y) / this.c, -1, 1); o.lid = up ? 0 : v.now.n === 2 ? 0 : 0.2; o.squash = v.calm ? 0 : up ? -0.05 : Math.sin(v.time * 2) * 0.01; if (v.now.won) { o.door = smooth(clamp(v.t / 0.16)) * (1 - smooth(((v.gone ?? 0) - 0.75) * 5)); o.lid = 0; } if (v.said !== undefined) { o.lookX = 0; o.lookY = 1; o.lid = 0.12; o.squash = 0; } this.house(ctx, X, Y - up * this.c, o, 0.315, v.time, step, v.calm); }); }
      if (fresh) { const q = laid(i) - 0.2; for (const e of list.slice(had)) { const f = e.f; if (q <= 0) { e.f = () => {}; continue; } const fall = 1 - clamp(q / 0.2) ** 2, sq = q > 0.2 ? ripple(q - 0.2, 0.3) : -0.08; e.f = () => { ctx.save(); ctx.translate(x, foot - fall * this.c * 1.5); ctx.scale(1 + sq, 1 - sq); ctx.translate(-x, -foot); f(); ctx.restore(); }; } } // what stands on a stone is put there afterwards, from above
    }
    const him = this.him(v, busy, k); if (him) add(him.y + (v.now.won ? 8 : 2), () => {
      if (!him.fade || him.fade < 1) shade(him.x, him.y, 0.32 * (1 - Math.min(0.5, him.z / 260)), 1 - (him.fade ?? 0)); ctx.save(); ctx.globalAlpha = 1 - (him.fade ?? 0); ctx.translate(him.x, him.y - him.z * u); if (him.hers) { ctx.translate(-him.x, -him.y); this.house(ctx, him.x, him.y, him.hers, 0.315, v.time, step, v.calm, true); ctx.restore(); return; }
      const s = u * 0.97, f = v.face ?? 1, sf = him.sleepy ? 1 : Math.abs(f) < 0.1 ? (f < 0 ? -0.1 : 0.1) : f; ctx.scale(s * sf, s); if (him.squash) ctx.scale(1 + him.squash, 1 - him.squash); const p = new Pen(ctx); p.ink = INK; p.halo = (hu.dark || hu.biro ? 1.6 : 1.1) / s; p.paper = hu.dark ? '#ffd9a8' : '#fff'; p.amp = 0; p.begin(9); drawHik(p, him.pose, lw * 1.02); p.halo = 0; p.amp = v.calm ? 0 : 0.6; p.begin(9 + step); drawHik(p, him.pose, lw * 1.02); ctx.restore(); });
    if (him?.from && !v.calm) whoosh(ctx, him.from, [him.x, him.y - him.z * u - this.c * 0.4], him.fast ?? 0, hu.dark || hu.biro ? hu.pale === '#ffffff' ? hu.ink : hu.pale : INK);
    list.sort((a, b) => a.y - b.y); for (const q of list) q.f();
    if (him?.sleepy && him.sleepy > 1) for (const j of [0, 1]) { const q = (v.time * 0.42 + j * 0.5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI); drawText(ctx, 'z', him.x + this.c * (0.34 + q * 0.3), him.y - this.c * (0.95 + q * 0.7), this.c * (0.24 + 0.16 * q), { weight: 0.17, color: hu.dark ? '#fff3d6' : hu.biro ? hu.ink : INK, seed: 2 + j }); ctx.restore(); }
    if (v.now.won && m && !v.quiet && !v.calm) { const [x, y] = this.at(l, m.to); scraps(ctx, x, y - this.c * 0.5, v.t - D - 0.05); }
    if (live && m!.item && v.item && !v.quiet) { const q = clamp((v.t - D) / 0.62), [x, y] = this.at(l, m!.to), tx = script.lang === 'fa' ? 32 : w - 32, ty = this.f.top + 30, e = q * q * (3 - 2 * q); if (v.t > D && q < 1) { ctx.save(); ctx.translate(lerp(x, tx, e), lerp(y - this.c * 0.9, ty, e) - Math.sin(q * Math.PI) * 60); ctx.rotate(q * 6.3); const z = u * lerp(1.35, 0.6, q); ctx.scale(z, z); ctx.translate(0, 18); const p = this.pen(ctx, 0); dropped(p, v.item, lw); ctx.restore(); } } // off it goes, to where the pages are
    if (live && m!.pushed?.fell && !busy && v.t < D + 0.16) { const q = (v.t - D) / 0.16, [x, y] = this.at(l, m!.pushed.to); ctx.save(); ctx.beginPath(); ctx.rect(x - this.c, y - this.c * 2, this.c * 2, this.c * 2.32); ctx.clip(); ctx.translate(x, y + this.c * 0.24 + q * q * this.c * 1.1); ctx.rotate(0.5 * q * (DX[m!.dir] || 0.4)); ctx.scale(u * 0.76, u * 0.76); const p = this.pen(ctx, 0); if (hu.biro) { p.mono = hu.ink; p.paper = '#fff'; } fromStreet(p, 'bin', { act: 1 }, envOf(hu, lw * 1.2, 0, 0, true)); ctx.restore(); }
    if (m?.pushed?.fell && !busy && !v.rewind && v.t < D + 0.4) this.crumbs(ctx, ...this.at(l, m.pushed.to), v.t - D, 5);
    if (v.hint) this.hint(ctx, v, step); ctx.restore();
  }
  /** The house, small enough for one square. x, y: the middle of her foot. */
  house(ctx: Ctx, x: number, y: number, o: HousePose, size: number, t: number, step: number, calm: boolean, asleep = false): void {
    const s = (this.c / 100) * size, p = new Pen(ctx); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-190, 0); p.amp = calm ? 0 : 1.1; p.begin(3 + step); const e = { ...envOf(this.hue.biro ? { ...this.hue, biro: false } : this.hue, clamp(1.35 / s, 4, 9), t, step, calm), night: 1 }; if (asleep) o.lights = [1, 1, 0, 0]; houseBody(p, o, e);
    if (asleep && !calm) { const q = (t * 0.5) % 1; ctx.globalAlpha = 1 - q; drawText(ctx, 'z', 330 + q * 40, -330 - q * 90, 90 + q * 40, { weight: 0.16, color: this.hue.dark ? '#fff' : INK, seed: 3 }); } ctx.restore();
  }
  /** Him, or her when it is her turn. */
  private him(v: Scene, busy: boolean, k: number): { x: number; y: number; z: number; pose: Pose; fade?: number; hers?: HousePose; squash?: number; from?: [number, number]; fast?: number; sleepy?: number } | undefined {
    const l = v.level, m = v.moved, low = this.c * 0.24; let [x, y] = this.at(l, v.now.p), z = 0; const view: HikView = { x: 0, y: 0, vy: 0, speed: 0, mode: 'visit', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 0.4, airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: 0, hatOff: 0, sandwich: false, safe: 0 }, rest = m ? v.t - lasts(m) : 9, hers = l.hers ? restPose() : undefined;
    let sx = 0, squash = 0, from0: [number, number] | undefined, fast = 0, sleepy = 0; const steps = v.now.p * 1.7;
    if (busy && m) {
      const from = this.at(l, m.from), to = this.at(l, m.to);
      if (m.kind === 'step') { const q = smooth(k); x = lerp(from[0], to[0], q); y = lerp(from[1], to[1], q); view.mode = 'walk'; view.speed = 3; view.stride = steps + k * Math.PI; z = Math.sin(k * Math.PI) * 9; if (v.was!.n === 1) { view.holding = true; view.hold = 0.3; } if (hers) { z = Math.sin(k * Math.PI) * 26; hers.squash = -0.05 * Math.sin(k * Math.PI); } sx = DX[m.dir]!; }
      else {
        const pts = [from, ...m.via.map((i) => this.at(l, i)), to], n = pts.length - 1, leg = Math.min(n - 1, Math.floor(v.t / (HIC_T * (n > 1 ? 0.96 : 1)))), q = clamp((v.t - leg * HIC_T * (n > 1 ? 0.96 : 1)) / HIC_T), a = pts[leg]!, b = pts[leg + 1]!, base = (i: number): number => (i > 0 && i < n ? 76 : 0);
        x = lerp(a[0], b[0], q); y = lerp(a[1], b[1], q); const s = q * 0.93, v0 = 11.16; view.mode = 'air'; view.airT = q; view.sinceHic = s + leg * 0.001; view.vy = v0 - 24 * s; view.y = Math.max(0, v0 * s - 12 * s * s); z = (view.y / 2.6) * 124 + lerp(base(leg), base(leg + 1), q); sx = DX[m.dir]!; const q0 = Math.max(0, q - 0.3), s0 = q0 * 0.93; from0 = [lerp(a[0], b[0], q0), lerp(a[1], b[1], q0) + low - ((Math.max(0, v0 * s0 - 12 * s0 * s0) / 2.6) * 124 + lerp(base(leg), base(leg + 1), q0)) * (this.c / 100) - this.c * 0.4]; fast = Math.sin(q * Math.PI) * 0.75;
        if (hers) { hers.squash = q < 0.2 ? -0.16 : 0.02; hers.tilt = (sx || 0.4) * 0.12 * Math.sin(q * Math.PI); hers.lid = 0; hers.lights = [1, 1, 1, 1]; }
      }
    } else if (v.now.n && !v.now.won && !v.cured) { // caught it. Then full
      view.holding = true; const full = v.now.n === 2; view.hold = full ? 0.3 + clamp(rest / 0.18) * 0.72 : 0.12 + clamp(rest / 0.12) * 0.16; view.strain = full ? clamp(rest / 0.3) * 0.34 + clamp((rest - 1.5) / 7) * 0.4 : 0; if (v.calm && full) view.hold = 0.95; if (hers) { hers.breath = full ? smooth(clamp(rest / 0.2)) * (0.92 + 0.08 * Math.sin(v.time * 9)) : 0; hers.lid = full ? 0 : 0.1; }
    } else if (m?.kind === 'hic' && rest < 0.3) { view.mode = 'walk'; view.sinceLand = Math.max(0, rest); view.sinceHic = rest + 0.93; if (hers) hers.squash = 0.14 * Math.sin(clamp(rest / 0.2) * Math.PI); }
    if (v.bump && v.bump.t < 0.22) { const q = Math.sin((v.bump.t / 0.22) * Math.PI) * 0.13; x += DX[v.bump.d]! * q * this.c; y += DY[v.bump.d]! * q * this.c; }
    const away = v.idle ?? 0, bored = !busy && !v.now.n && !v.now.won && !v.quiet && v.said === undefined && !v.hint; if (bored && away > 9 && !hers) { sleepy = away > 20 ? 2 : 1; view.mode = sleepy > 1 ? 'asleep' : 'sit'; squash = away < 9.35 ? ripple(away - 9, 0.2) : 0; } if (hers && bored && away > 9) hers.lid = 1;
    const age = v.calm ? 9 : v.age ?? 9; if (age < 1.1 && !busy) { const q = clamp((age - 0.28) / 0.34); if (q < 1) { z = (1 - q * q) * (this.y0 + 500) / (this.c / 100) * 0.6; view.mode = 'air'; view.airT = 0.75; view.sinceHic = 0.6; view.vy = -6; view.y = 1.5; } else if (age < 0.95) { view.mode = 'walk'; view.sinceLand = age - 0.62; view.sinceHic = age - 0.62 + 0.93; } } // he comes from above, as usual
    const pose = poseOf(view, v.calm, Math.floor(v.time * 9), { oneEye: false, family: v.chapter === 2 ? (Math.sin(v.time * 0.9) > 0 ? 1 : -1) : 0, face: 1.05 });
    if (m?.kind === 'step' && busy) { const q = Math.sin(k * Math.PI); pose.lean += 0.17 * q * (sx ? 1 : 0.3); pose.hat = [pose.hat[0] - 3 * q, pose.hat[1] + 5 * q, pose.hat[2] - 0.22 * q]; pose.wide *= 1 - 0.05 * q; pose.body *= 1 + 0.06 * q; if (k > 0.8) squash = 0.08 * ((k - 0.8) / 0.2); } else if (m?.kind === 'step' && rest < 0.35 && !v.calm && !v.rewind) squash = 0.08 * Math.exp(-rest * 14) * Math.cos(rest * 30);
    if (view.mode === 'visit' && !view.holding) { // nothing to hold, nothing to do: he looks about
      const b = v.time % 5.3; pose.lookX = Math.sin(v.time * 0.7) * 0.8; if (b > 5.15) pose.eyes = 'shut'; pose.mug = Math.sin(v.time * 1.1) * 0.05; if (!v.calm) { const breath = Math.sin(v.time * 2.3); pose.body *= 1 + 0.014 * breath; pose.wide *= 1 - 0.01 * breath; pose.handL = [pose.handL[0], pose.handL[1] + 2.4 * Math.sin(v.time * 1.7)]; const j = v.time % 7.1; if (j < 0.5) { const q = Math.sin((j / 0.5) * Math.PI); pose.hat = [pose.hat[0], pose.hat[1] + 11 * q, pose.hat[2] + 0.35 * q]; pose.lookY = -0.9; pose.eyes = 'pop'; } else if (j > 3.4 && j < 4.6) { pose.footR = [pose.footR[0], Math.abs(Math.sin((j - 3.4) * 10.5)) * 5, -0.25]; pose.lookY = 0.7; } } if (v.said !== undefined) { pose.eyes = 'pop'; pose.lookX = 0.2; pose.lookY = -0.7; pose.mouth = v.said > 2.2 ? 'smile' : 'dots'; } }
    void sx; let fade: number | undefined; if (v.now.won) { const q = clamp((v.t - STEP_T * 0.7) / 0.13); fade = q; y -= this.c * 0.05 * q; z += 0; if (l.hers) fade = 0; if (hers) { hers.squash = 0.1 * Math.sin(clamp((v.t - lasts(m!)) / 0.3) * Math.PI); hers.lid = 0.5; } }
    if (v.gone !== undefined && !l.hers) return undefined; if (hers) hers.dx = 0; return { x, y: y + low, z, pose, fade, hers, squash, from: from0, fast, sleepy };
  }
  /** HIK, as big as it was, beside the place where he said it. */
  word(ctx: Ctx, x: number, y: number, t: number, hers = false): void {
    if (t > 0.95) return; const hu = this.hue, size = this.c * 0.62, a = 1 - smooth((t - 0.6) / 0.35), W = shoutWidth(size); ctx.save(); ctx.globalAlpha = a; ctx.translate(clamp(x, 8, this.f.w - W - 10), y - t * 10); ctx.rotate(-0.1); shout(ctx, 0, 0, size, hers ? '#ffe36b' : hu.pale, hu.biro ? hu.ink : INK, 2.6, t); ctx.restore();
  }
  private crumbs(ctx: Ctx, x: number, y: number, t: number, seed: number): void { const k = clamp(t / 0.6); ctx.save(); ctx.globalAlpha = 1 - k; const p = this.pen(ctx, 0); p.begin(seed); for (let i = 0; i < 9; i++) { const a = hash(seed, i) * 6.3, d = this.c * (0.12 + 0.42 * hash(seed, i, 2)) * (0.4 + 0.6 * k); p.line(spline([[x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 + k * 8], [x + Math.cos(a) * d + 4, y + Math.sin(a) * d * 0.7 - 2 + k * 8], [x + Math.cos(a) * d + 8, y + Math.sin(a) * d * 0.7 + 1 + k * 8]], false), 2, i % 2 ? '#ff8ab3' : '#9a93a8'); } ctx.restore(); }
  private hint(ctx: Ctx, v: Scene, step: number): void { // the red pencil, on behalf of the hat
    const q = v.hint!, [x, y] = this.at(v.level, v.now.p), p = this.pen(ctx, v.calm ? 0 : 0.5); if (q.no) return; const dx = DX[q.d]!, dy = DY[q.d]! * SQUASH, n = v.now.n === 2 ? 2 : 1, a = this.c * 0.52, b = this.c * (n - 0.12), k = clamp(q.t / 0.25), e = lerp(a, b, k), side = n === 2 ? -this.c * 0.34 : 0, mx = (a + e) / 2;
    for (const halo of [2.5, 0]) { p.halo = halo; p.paper = '#fff'; p.begin(50 + step); const sh = spline([[x + dx * a, y + dy * a], [x + dx * mx - Math.abs(dy) * side, y + dy * mx + Math.abs(dx) * side], [x + dx * e, y + dy * e]], false); p.line(sh, 4.4, RED); if (k > 0.9) { const r = Math.atan2(dy * e - dy * mx - Math.abs(dx) * side, dx * e - dx * mx + Math.abs(dy) * side); for (const s of [-0.6, 0.6]) p.line({ closed: false, p: [x + dx * e, y + dy * e, x + dx * e - Math.cos(r + s) * 8, y + dy * e - Math.sin(r + s) * 8, x + dx * e - Math.cos(r + s) * 16, y + dy * e - Math.sin(r + s) * 16] }, 4.4, RED); } }
  }
}
const i32 = (n: number): number => n | 0;
export { seg };

/** It has been up all night, too. */
export function sun(p: Pen, x: number, y: number, r: number): void { p.begin(31); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.line({ closed: false, p: [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45, x + Math.cos(a) * r * 1.66, y + Math.sin(a) * r * 1.66] }, r * 0.11, '#ffb000'); } p.shape(circle(x, y, r * 1.08), '#ffe14d', r * 0.09, '#3c1c5c'); for (const d of [-1, 1]) p.line({ closed: false, p: [x + d * r * 0.36 - r * 0.17, y - r * 0.1, x + d * r * 0.36, y, x + d * r * 0.36 + r * 0.17, y - r * 0.1] }, r * 0.09, INK); p.line({ closed: false, p: [x - r * 0.22, y + r * 0.36, x, y + r * 0.46, x + r * 0.26, y + r * 0.32] }, r * 0.09, INK); }
