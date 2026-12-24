// One pen for everything: a chisel-tip marker held at a fixed angle, so every line is thick in one direction
// and thin in the other. Shapes are written as short strings of points and flattened once.

export type Ctx = CanvasRenderingContext2D;
export interface Shape { p: number[]; closed: boolean }

export function hash(a: number, b = 0, c = 0): number {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 1013, 668265263) ^ Math.imul((c | 0) + 7919, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => { const v = clamp(t); return v * v * (3 - 2 * v); };
export const seg = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));
export const back = (t: number): number => { const v = clamp(t) - 1; return 1 + v * v * (2.7 * v + 1.7); };

function noise1(seed: number, x: number): number {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return (hash(seed, i) * (1 - u) + hash(seed, i + 1) * u) * 2 - 1;
}

// "x,y x,y! x,y z"  smooth curve through the points, "!" is a corner, "z" closes it.
export function parse(spec: string): Shape {
  const pts: number[][] = []; let closed = false;
  for (const tok of spec.trim().split(/\s+/)) {
    if (tok === 'z') { closed = true; continue; }
    const c = tok.endsWith('!');
    const [x, y] = (c ? tok.slice(0, -1) : tok).split(',').map(Number);
    pts.push([x, y, c ? 1 : 0]);
  }
  return spline(pts, closed);
}
export function spline(pts: number[][], closed: boolean): Shape {
  const n = pts.length, out: number[] = [];
  const segs = closed ? n : n - 1;
  const at = (i: number): number[] => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  let size = 0;
  for (let i = 0; i < segs; i++) size += Math.hypot(at(i + 1)[0] - at(i)[0], at(i + 1)[1] - at(i)[1]);
  const step = Math.max(size / 46, 1.6);
  for (let i = 0; i < segs; i++) {
    const p1 = at(i), p2 = at(i + 1);
    const p0 = p1[2] ? p1 : at(i - 1), p3 = p2[2] ? p2 : at(i + 2);
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const k = clamp(Math.round(len / step), 2, 12);
    const straight = p1[2] && p2[2];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      if (straight) { out.push(lerp(p1[0], p2[0], t), lerp(p1[1], p2[1], t)); continue; }
      const t2 = t * t, t3 = t2 * t;
      const m = 0.5;
      const a0 = -m * t3 + 2 * m * t2 - m * t, a1 = (2 - m) * t3 + (m - 3) * t2 + 1, a2 = (m - 2) * t3 + (3 - 2 * m) * t2 + m * t, a3 = m * t3 - m * t2;
      out.push(a0 * p0[0] + a1 * p1[0] + a2 * p2[0] + a3 * p3[0], a0 * p0[1] + a1 * p1[1] + a2 * p2[1] + a3 * p3[1]);
    }
  }
  if (!closed) { const l = pts[n - 1]; out.push(l[0], l[1]); }
  return { p: out, closed };
}
const shapes = new Map<string, Shape>();
export function S(spec: string): Shape {
  let s = shapes.get(spec);
  if (!s) { s = parse(spec); shapes.set(spec, s); }
  return s;
}
export function circle(x: number, y: number, rx: number, ry = rx): Shape {
  const p: number[] = [];
  for (let i = 0; i < 18; i++) { const a = -1.9 + (i / 18) * Math.PI * 2; p.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); }
  return { p, closed: true };
}
export function poly(p: number[], closed = true): Shape { // straight edges, split so that they can wobble
  const out: number[] = [], n = p.length / 2;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    for (let k = 0; k < 5; k++) out.push(lerp(p[i * 2], p[j * 2], k / 5), lerp(p[i * 2 + 1], p[j * 2 + 1], k / 5));
  }
  if (!closed) out.push(p[n * 2 - 2], p[n * 2 - 1]);
  return { p: out, closed };
}
export const box = (x: number, y: number, w: number, h: number): Shape => poly([x, y, x + w, y, x + w, y + h, x, y + h]);
// a noodle: from a to b, bulging sideways by k
export function noodle(ax: number, ay: number, bx: number, by: number, k: number, k2 = 0): Shape {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, p: number[] = [];
  const c1x = ax + dx * 0.33 + nx * k, c1y = ay + dy * 0.33 + ny * k, c2x = ax + dx * 0.68 + nx * (k + k2), c2y = ay + dy * 0.68 + ny * (k + k2);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    p.push(a * ax + b * c1x + c * c2x + d * bx, a * ay + b * c1y + c * c2y + d * by);
  }
  return { p, closed: false };
}
export function moved(s: Shape, dx: number, dy: number, rot = 0, sx = 1, sy = sx): Shape {
  const c = Math.cos(rot), n = Math.sin(rot), p = new Array<number>(s.p.length);
  for (let i = 0; i < p.length; i += 2) { const x = s.p[i] * sx, y = s.p[i + 1] * sy; p[i] = x * c - y * n + dx; p[i + 1] = x * n + y * c + dy; }
  return { p, closed: s.closed };
}

const NIB = -0.62; // the angle the pen is held at
const NC = Math.cos(NIB), NS = Math.sin(NIB);
const lx = new Float32Array(2048), ly = new Float32Array(2048), rx = new Float32Array(2048), ry = new Float32Array(2048);

// Fills one pen stroke through the points. All sizes in the current units of ctx.
export function ribbon(ctx: Ctx, p: ArrayLike<number>, closed: boolean, w: number, seed: number, amp: number, taper = 0.5, from = 0, to = 1, den = 1): void {
  let n = p.length / 2;
  const fr = 1 / den, extra = closed ? 2 * den : 0; // the pen runs past the place where it started
  const total = n + extra;
  const a = Math.floor(from * (total - 1)), b = Math.min(2040, Math.ceil(to * (total - 1)));
  if (b - a < 1) return;
  let m = 0;
  const off = closed ? w * 0.35 : 0;
  for (let i = a; i <= b; i++) {
    const i0 = i % n, i1 = closed ? (i + 1) % n : Math.min(i + 1, n - 1), i2 = closed ? (i - 1 + n) % n : Math.max(i - 1, 0);
    let dx = p[i1 * 2] - p[i2 * 2], dy = p[i1 * 2 + 1] - p[i2 * 2 + 1];
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const nib = Math.abs(dx * NS - dy * NC); // 0 along the nib, 1 across it
    let hw = w * 0.5 * (0.62 + 0.62 * nib) * (1 + 0.16 * noise1(seed + 5, i * 0.31 * fr));
    const e = Math.min(i - a, b - i);
    if (e < 2 && b - a > 5) hw *= e === 0 ? taper : taper + (1 - taper) * 0.72;
    const over = closed ? (i / total - 0.5) * off : 0;
    const x = p[i0 * 2] + noise1(seed, i * 0.27 * fr) * amp - dy * over, y = p[i0 * 2 + 1] + noise1(seed + 1, i * 0.27 * fr) * amp + dx * over;
    lx[m] = x - dy * hw; ly[m] = y + dx * hw; rx[m] = x + dy * hw; ry[m] = y - dx * hw; m++;
  }
  ctx.beginPath();
  ctx.moveTo(lx[0], ly[0]);
  for (let i = 1; i < m; i++) ctx.lineTo(lx[i], ly[i]);
  for (let i = m - 1; i >= 0; i--) ctx.lineTo(rx[i], ry[i]);
  ctx.closePath();
  ctx.fill();
}
// a stroke, or, when it is too short to be one, a dot: pressed hard, 1.3 pens wide
export function stroke(ctx: Ctx, p: ArrayLike<number>, w: number, seed: number, amp: number, taper: number, from = 0, to = 1): void {
  const n = p.length, dx = p[n - 2] - p[0], dy = p[n - 1] - p[1];
  if (n < 14 && Math.hypot(dx, dy) < 8.5) { const x = p[0] + dx / 2, y = p[1] + dy / 2, r = w * 0.66 + 0.8; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3, q = r * (0.9 + 0.2 * hash(seed, i)); if (i) ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.95); else ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.95); } ctx.closePath(); ctx.fill(); return; }
  ribbon(ctx, p, false, w, seed, amp, taper, from, to);
}
export function trace(ctx: Ctx, s: Shape, seed: number, amp: number, dx = 0, dy = 0, fr = 1): void {
  const p = s.p;
  ctx.beginPath();
  for (let i = 0, k = 0; i < p.length; i += 2, k++) {
    const x = p[i] + dx + (amp ? noise1(seed, k * 0.27 * fr) * amp : 0), y = p[i + 1] + dy + (amp ? noise1(seed + 1, k * 0.27 * fr) * amp : 0);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  if (s.closed) ctx.closePath();
}

// Colouring in: one zigzag, never lifted, that does not quite reach the edges and sometimes goes past them.
export function zigzag(s: Shape, gap: number, angle: number, seed: number, miss: number): number[][] {
  const c = Math.cos(-angle), n = Math.sin(-angle), p = s.p, q: number[] = [];
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < p.length; i += 2) { const y = p[i] * n + p[i + 1] * c; q.push(p[i] * c - p[i + 1] * n, y); if (y < lo) lo = y; if (y > hi) hi = y; }
  const runs: number[][] = []; let cur: number[] = [], flip = false, k = 0;
  const C = Math.cos(angle), N = Math.sin(angle);
  for (let y = lo + gap * 0.45; y < hi; y += gap * (0.8 + 0.4 * hash(seed, k, 3)), k++) {
    let a = 1e9, b = -1e9;
    for (let i = 0; i < q.length; i += 2) {
      const j = (i + 2) % q.length, y0 = q[i + 1], y1 = q[j + 1];
      if ((y0 <= y) !== (y1 <= y)) { const x = q[i] + (q[j] - q[i]) * (y - y0) / (y1 - y0); if (x < a) a = x; if (x > b) b = x; }
    }
    if (b - a < gap * 0.3) continue;
    a += (hash(seed, k, 1) - 0.42) * miss + miss * 0.3; b -= (hash(seed, k, 2) - 0.42) * miss + miss * 0.3;
    const x0 = flip ? b : a, x1 = flip ? a : b, tilt = gap * 0.5;
    const y2 = y + (flip ? tilt : tilt);
    const mx = (x0 + x1) / 2, my = (y + y2) / 2 + (hash(seed, k, 4) - 0.5) * gap * 0.5;
    cur.push(x0 * C - y * N, x0 * N + y * C, mx * C - my * N, mx * N + my * C, x1 * C - y2 * N, x1 * N + y2 * C);
    flip = !flip;
    if (hash(seed, k, 9) < 0.03) { runs.push(cur); cur = []; }
  }
  if (cur.length) runs.push(cur);
  return runs;
}

// for big pictures: more points along the same line, corners stay corners
function dense(s: Shape, k: number): Shape {
  const p = s.p, n = p.length / 2, out: number[] = [], at = (i: number): number => (s.closed ? (i + n) % n : clamp(i, 0, n - 1));
  const sharp = (i: number): boolean => { const a = at(i - 1), b = at(i), c = at(i + 1), ax = p[b * 2] - p[a * 2], ay = p[b * 2 + 1] - p[a * 2 + 1], bx = p[c * 2] - p[b * 2], by = p[c * 2 + 1] - p[b * 2 + 1]; return (ax * bx + ay * by) / ((Math.hypot(ax, ay) || 1) * (Math.hypot(bx, by) || 1)) < 0.74; };
  for (let i = 0; i < (s.closed ? n : n - 1); i++) {
    const b = at(i), c = at(i + 1), a = sharp(i) ? b : at(i - 1), d = sharp(i + 1) ? c : at(i + 2);
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; for (const q of [0, 1]) out.push(0.5 * (2 * p[b * 2 + q] + (p[c * 2 + q] - p[a * 2 + q]) * t + (2 * p[a * 2 + q] - 5 * p[b * 2 + q] + 4 * p[c * 2 + q] - p[d * 2 + q]) * t2 + (3 * p[b * 2 + q] - p[a * 2 + q] - 3 * p[c * 2 + q] + p[d * 2 + q]) * t3)); }
  }
  if (!s.closed) out.push(p[n * 2 - 2], p[n * 2 - 1]);
  return { p: out, closed: s.closed };
}

export class Pen {
  fine = 1;
  seed = 0;
  amp = 0.5;        // how far lines boil, in local units
  halo = 0;         // > 0: lay down the bare paper the artist left around things
  hx = 0; hy = 0;   // and that gap was cut a little beside where it should be
  paper = '#fff';
  ink = '#17131f';
  mono = '';        // place 4: everything in this ink on white
  colourDx = 0; colourDy = 0;
  private n = 0;
  constructor(public ctx: Ctx) {}
  begin(seed: number): this { this.seed = seed; this.n = 0; return this; }
  private next(): number { return this.seed * 31 + (this.n++) * 17; }
  private lay(s: Shape, w: number, fill: boolean): void {
    if (this.fine > 1) s = dense(s, this.fine);
    const c = this.ctx, sd = this.next();
    trace(c, s, (sd * 7) | 0, this.halo * 0.4, this.hx, this.hy, 1 / this.fine);
    c.fillStyle = c.strokeStyle = this.paper; c.lineWidth = w + this.halo * 2; c.lineJoin = c.lineCap = 'round';
    c.stroke(); if (fill) c.fill();
  }
  fill(s: Shape, color: string, dx = 0, dy = 0): void {
    const sd = this.next();
    if (this.halo > 0) { this.n--; this.lay(s, 0, true); return; }
    const c = this.ctx; if (this.fine > 1) s = dense(s, this.fine);
    trace(c, s, sd, this.amp, dx + this.colourDx, dy + this.colourDy, 1 / this.fine);
    c.fillStyle = this.mono ? (color === this.ink || color === '#17131f' || color === '#3a3550' ? this.mono : this.paper) : color; c.fill();
  }
  line(s: Shape, w: number, color = this.ink, taper = 0.55, from = 0, to = 1): void {
    if (this.halo > 0) { this.lay(s, w, false); return; }
    const c = this.ctx; if (this.fine > 1) s = dense(s, this.fine);
    c.fillStyle = this.mono ? this.mono : color;
    ribbon(c, s.p, s.closed, w, this.next(), this.amp, taper, from, to, this.fine);
  }
  // colour, slightly beside its outline, then the outline
  shape(s: Shape, color: string, w: number, ink = this.ink, dx = -w * 0.35, dy = w * 0.3): void {
    if (this.halo > 0) { this.lay(s, w, true); return; }
    this.fill(s, color, dx, dy); this.line(s, w, ink);
  }
  scrib(s: Shape, color: string, w: number, gap: number, angle: number, miss = gap): void {
    if (this.halo > 0) return;
    const c = this.ctx, sd = this.next();
    c.strokeStyle = this.mono ? this.mono : color; c.lineWidth = w; c.lineJoin = c.lineCap = 'round';
    for (const r of zigzag(s, gap, angle, sd, miss)) {
      c.beginPath(); c.moveTo(r[0], r[1]);
      for (let i = 2; i < r.length; i += 2) c.lineTo(r[i], r[i + 1]);
      c.stroke();
    }
  }
  // a tube: a coloured noodle with an outline
  tube(s: Shape, w: number, color: string, lw: number, ink = this.ink): void {
    if (this.halo > 0) { this.lay(s, w + lw * 2, false); return; }
    const c = this.ctx, sd = this.next(); if (this.fine > 1) s = dense(s, this.fine);
    c.fillStyle = this.mono ? this.mono : ink; ribbon(c, s.p, false, (w + lw * 2) / 1.05, sd, this.amp, 0.9, 0, 1, this.fine);
    c.fillStyle = this.mono ? this.paper : color; ribbon(c, s.p, false, w / 1.05, sd, this.amp, 0.9, 0, 1, this.fine);
  }
}

// Finished pictures, oldest out first. Counted in bytes, because a phone counts in bytes; a picture that is thrown out gives its memory back at once.
export class Shelf<T extends { c: HTMLCanvasElement }> {
  private all = new Map<string, T>(); bytes = 0;
  constructor(public max: number, private keep: (key: string) => boolean = () => false) {} // keep: what is not thrown out as long as there is anything else
  private free(key: string, t: T): void { this.all.delete(key); this.bytes -= t.c.width * t.c.height * 4; t.c.width = t.c.height = 0; }
  get(key: string): T | undefined { const t = this.all.get(key); if (t) { this.all.delete(key); this.all.set(key, t); } return t; }
  has(key: string): boolean { return this.all.has(key); }
  put(key: string, t: T): T {
    const old = this.all.get(key); if (old) this.free(key, old); this.all.set(key, t); this.bytes += t.c.width * t.c.height * 4;
    for (const kept of [false, true]) for (const [k, q] of this.all) if (this.bytes > this.max && q !== t && this.keep(k) === kept) this.free(k, q);
    return t;
  }
  room(): number { let n = this.max - this.bytes; for (const [k, t] of this.all) if (!this.keep(k)) n += t.c.width * t.c.height * 4; return n; } // what is free, or could be
  drop(gone: (key: string) => boolean): void { for (const [k, t] of this.all) if (gone(k)) this.free(k, t); }
  clear(): void { this.drop(() => true); }
}

export function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c;
}
