/** The box on his head. Everything that falls, joins, jumps and goes home. No drawing and no sound in here; what happened is told in events. */
export const W = 338, H = 446, GRAVITY = 1500, STEP = 1 / 240;
/** From a baby to Hik himself. Two of a kind become the next. */
export const SIZE = [15, 21, 28, 36, 45, 55, 66, 79, 94] as const;
export const HIK = SIZE.length - 1, MIME = 20, TRUMPET = 21, WAITER = 22, HELPERS = [MIME, TRUMPET, WAITER] as const;
export const sizeOf = (k: number): number => SIZE[k] ?? 26;
export const LIVES = 3, HOLD = 1.35;
export interface Ball { id: number; x: number; y: number; vx: number; vy: number; r: number; k: number; t: number; a: number; high: number; hit: number; met: number }
export type Ev =
  | { t: 'drop'; k: number } | { t: 'join'; x: number; y: number; k: number; gain: number; run: number; first: boolean; id: number; from: [Ball, Ball] }
  | { t: 'hic'; power: number; lean: number; own: boolean } | { t: 'nothing' } | { t: 'out'; ball: Ball; left: number }
  | { t: 'toot'; x: number; y: number } | { t: 'tray'; x: number; y: number; who: Ball[]; gain: number }
  | { t: 'house'; x: number; y: number } | { t: 'enters'; ball: Ball; gain: number; n: number } | { t: 'left'; night: number }
  | { t: 'phew' } | { t: 'over'; why: 'full' | 'out' };
export interface Kept { balls: number[][]; score: number; next: number; after: number; air: number; lives: number; night: number; drops: number; since: number; top: number }
export type Rand = () => number;

export class Box {
  balls: Ball[] = []; score = 0; next = 0; after = 1; air = 0; lives = LIVES; night = 1; drops = 0; top = 0; since = 0; over = false;
  cool = 0; held = -1; lean = 0; tilt = 0; quiet = 9; run = 0; runT = 9; house: { x: number; y: number; t: number; n: number } | undefined; ev: Ev[] = [];
  private rest = 0; private id = 0; private skip = 0; private warn = 0;
  constructor(public rand: Rand = Math.random) {}
  /** How much air makes him go by himself. Less every night. */
  get full(): number { return Math.max(6, 11 - this.night); }
  get busy(): boolean { return !!this.house || this.over; }
  /** 0 to 1: how big it would be if he let go now. */
  get power(): number { return this.held < 0 ? 0 : Math.min(Math.max(0.2, this.air / this.full), 0.2 + 0.8 * Math.min(1, this.held / 0.9)); }

  private draw(): number { this.since++; if (this.drops > 22 && this.since > 13 && this.rand() < 0.2) { this.since = 0; return HELPERS[Math.floor(this.rand() * HELPERS.length)]!; } return Math.floor(this.rand() * this.rand() * 5); }
  clamp(x: number, k = this.next): number { const r = sizeOf(k) + 1; return Math.max(r, Math.min(W - r, x)); }
  drop(x: number): boolean {
    if (this.busy || this.cool > 0 || this.held >= 0) return false; const k = this.next, r = sizeOf(k); this.add(this.clamp(x) + (this.rand() - 0.5) * 0.6, -34 - r, k, 60);
    this.next = this.after; this.drops++; this.after = this.draw(); this.cool = 0.42; this.air = Math.min(this.full, this.air + 1); this.warn = 0; this.ev.push({ t: 'drop', k }); return true;
  }
  add(x: number, y: number, k: number, vy = 0, r = sizeOf(k)): Ball { const b: Ball = { id: ++this.id, x, y, vx: 0, vy, r, k, t: 0, a: 0, high: 0, hit: 9, met: -1 }; this.balls.push(b); return b; }
  /** He holds his breath. Lean is -1 to 1. */
  hold(lean = 0): void { if (this.busy) return; if (this.held < 0) this.held = 0; this.lean = Math.max(-1, Math.min(1, lean)); }
  letGo(): void { if (this.held < 0) return; const p = this.power; this.held = -1; if (this.air < 2) { this.ev.push({ t: 'nothing' }); return; } this.air = Math.max(0, this.air - Math.max(2, Math.round(p * this.full))); this.hiccup(p, this.lean, false); }
  private hiccup(p: number, lean: number, own: boolean): void {
    this.quiet = 0; for (const b of this.balls) { const deep = Math.max(0.5, Math.min(1, 0.65 + 0.35 * (b.y / H))); b.vy -= (210 + 330 * p) * deep * (0.8 + this.rand() * 0.4); b.vx += (this.rand() - 0.5) * 230 * p + lean * 290 * (0.35 + 0.65 * p); b.hit = 0; } this.ev.push({ t: 'hic', power: p, lean, own });
  }

  tick(dt: number): void { this.rest += Math.min(dt, 0.05); while (this.rest >= STEP) { this.rest -= STEP; this.step(STEP); if (this.over) { this.rest = 0; return; } } }
  private step(h: number): void {
    if (this.over) return; if (this.house) { this.goHome(h); return; }
    this.quiet += h; this.runT += h; this.cool -= h; if (this.runT > 0.7) this.run = 0;
    if (this.held >= 0) { this.held += h; if (this.held > HOLD && this.air >= 2) { const p = this.power; this.held = -1; this.air = Math.max(0, this.air - Math.max(2, Math.round(p * this.full))); this.hiccup(Math.min(1, p * 1.15), (this.rand() - 0.5) * 1.6, true); } }
    else if (this.air >= this.full && this.cool < 0.1) { this.warn += h; if (this.warn > 0.55) { this.warn = 0; this.air = 0; this.hiccup(1, (this.rand() - 0.5) * 0.5, true); } }
    // he leans, or later in the night the box does: towards whoever is heaviest
    let want = this.held >= 0 ? this.lean * 0.16 : 0; if (this.night > 1 && this.balls.length > 3) { let m = 0, c = 0; for (const b of this.balls) { m += b.r * b.r; c += b.r * b.r * (b.x - W / 2); } want += Math.max(-0.075, Math.min(0.075, (c / m / W) * 0.5)); } this.tilt += (want - this.tilt) * Math.min(1, h * 9);
    if (this.skip > 0) { this.skip--; return; }
    const B = this.balls, gx = GRAVITY * this.tilt; for (const b of B) { b.vx += gx * h; b.vy += GRAVITY * h; b.vx *= 1 - 0.25 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += (b.vx / b.r) * 0.8 * h; b.t += h; b.hit += h; const R = sizeOf(b.k); if (b.r < R) b.r = Math.min(R, b.r + R * h * 5); }
    for (let it = 0; it < 4; it++) { for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (this.touch(B[i]!, B[j]!, i, j)) return; for (const b of B) this.wall(b); }
    this.helpers(h); this.watch(h);
  }
  /** Two that meet. True when they have become one. */
  private touch(a: Ball, c: Ball, i: number, j: number): boolean {
    const dx = c.x - a.x, m = a.r + c.r; if (dx >= m || dx <= -m) return false; const dy = c.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= m * m) return false;
    if (a.t > 0.02 && c.t > 0.02) { if (a.k === c.k && a.k <= HIK) { this.join(i, j, a.k + 1); return true; } const f = a.k === MIME ? c : c.k === MIME ? a : undefined; if (f && f.k < HIK) { this.join(i, j, f.k + 1); return true; } } if (a.met < 0) a.met = 0; if (c.met < 0) c.met = 0;
    const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d, ma = a.r * a.r, mc = c.r * c.r, f = mc / (ma + mc), o = (m - d) * 0.55; a.x -= nx * o * f; a.y -= ny * o * f; c.x += nx * o * (1 - f); c.y += ny * o * (1 - f);
    const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv < 0) { const im = -rv * (rv < -140 ? 1.12 : 1); a.vx -= nx * im * f; a.vy -= ny * im * f; c.vx += nx * im * (1 - f); c.vy += ny * im * (1 - f); const tv = (c.vx - a.vx) * -ny + (c.vy - a.vy) * nx, fr = Math.max(-im * 0.25, Math.min(im * 0.25, tv)); a.vx += -ny * fr * f; a.vy += nx * fr * f; c.vx -= -ny * fr * (1 - f); c.vy -= nx * fr * (1 - f); if (rv < -170) a.hit = c.hit = 0; }
    return false;
  }
  private wall(o: Ball): void {
    if (o.y > 0) { if (o.x > -o.r * 0.2 && o.x < o.r) { o.x = o.r; if (o.vx < 0) o.vx *= -0.2; } if (o.x < W + o.r * 0.2 && o.x > W - o.r) { o.x = W - o.r; if (o.vx > 0) o.vx *= -0.2; } }
    else for (const X of [0, W]) { const dx = o.x - X, dy = o.y, d = Math.hypot(dx, dy); if (d < o.r && d > 0) { const nx = dx / d, ny = dy / d; o.x = X + nx * o.r; o.y = ny * o.r; const v = o.vx * nx + o.vy * ny; if (v < 0) { o.vx -= v * nx; o.vy -= v * ny; } } }
    if (o.x > 0 && o.x < W && o.y > H - o.r) { o.y = H - o.r; if (o.met < 0) o.met = 0; if (o.vy > 0) o.vy *= o.vy > 150 ? -0.12 : 0; o.vx *= 0.985; }
  }
  private join(i: number, j: number, k: number): void {
    const B = this.balls, a = B[i]!, c = B[j]!, x = (a.x + c.x) / 2, y = (a.y + c.y) / 2; B.splice(j, 1); B.splice(i, 1); this.run++; this.runT = 0; this.skip = 3;
    if (k > HIK) { this.score += 200; this.house = { x, y, t: 0, n: 0 }; this.held = -1; this.ev.push({ t: 'house', x, y }); return; }
    const gain = ((k * (k + 1)) / 2) * this.run, first = k > this.top; this.top = Math.max(this.top, k); this.score += gain; const n = this.add(x, y, k, (a.vy + c.vy) / 2 - 60, Math.min(a.r, c.r) * 1.04); n.vx = (a.vx + c.vx) / 2; n.hit = 0;
    for (const o of B) { const d = Math.hypot(o.x - x, o.y - y), z = (sizeOf(k) + o.r) * 1.15; if (o !== n && d < z && d > 1) { o.vx += ((o.x - x) / d) * 90; o.vy += ((o.y - y) / d) * 90; } } this.ev.push({ t: 'join', x, y, k, gain, run: this.run, first, id: n.id, from: [a, c] });
  }
  private helpers(h: number): void {
    for (const b of this.balls) { if (b.k < MIME || b.met < 0) continue; b.met += h;
      if (b.k === TRUMPET && b.met > 0.7) { this.balls.splice(this.balls.indexOf(b), 1); for (const o of this.balls) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - (d - o.r) / 150); o.vx += (dx / d) * 430 * f; o.vy += (dy / d) * 430 * f - 120 * f; if (f > 0) o.hit = 0; } this.score += 10; this.ev.push({ t: 'toot', x: b.x, y: b.y }); return; }
      if (b.k === WAITER && b.met > 0.8) { const who = this.balls.filter((o) => o.k <= 1); this.balls = this.balls.filter((o) => o !== b && o.k > 1); const gain = 10 + who.length * 5; this.score += gain; this.ev.push({ t: 'tray', x: b.x, y: b.y, who, gain }); return; }
      if (b.k === MIME && b.met > 6) { this.balls.splice(this.balls.indexOf(b), 1); this.ev.push({ t: 'tray', x: b.x, y: b.y, who: [], gain: 0 }); return; } }
  }
  private watch(h: number): void {
    const B = this.balls; for (const b of B) { const was = b.high; if (b.y - b.r * 0.3 < 0 && Math.abs(b.vy) < 60 && b.t > 1 && this.quiet > 1.4 && b.k <= HIK) b.high += h; else b.high = Math.max(0, b.high - h * 2); if (was > 1 && b.high <= 1) this.ev.push({ t: 'phew' }); if (b.high > 2) { this.end('full'); return; } }
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i]!; if (b.y > 0 && (b.x < -b.r * 0.2 || b.x > W + b.r * 0.2)) { B.splice(i, 1); if (b.k > HIK) continue; this.lives--; this.ev.push({ t: 'out', ball: b, left: this.lives }); if (this.lives <= 0) { this.end('out'); return; } } }
  }
  /** Two Hiks: she comes, and everybody goes home. Smallest first, as it should be. */
  private goHome(h: number): void {
    const q = this.house!; q.t += h; q.x += (W / 2 - q.x) * h * 3; q.y += (H - q.y) * h * 3; for (const b of this.balls) { b.vy += GRAVITY * h * 0.4; b.vx *= 1 - 2 * h; b.x += b.vx * h; b.y += b.vy * h; this.wall(b); }
    if (q.t > 1.1 + q.n * 0.13 && this.balls.length) { const b = this.balls.sort((a, c) => a.k - c.k).shift()!; q.n++; const gain = (b.k > HIK ? 1 : b.k + 1) * 5 * this.night; this.score += gain; this.ev.push({ t: 'enters', ball: b, gain, n: q.n }); }
    if (!this.balls.length && q.t > 2.4 + q.n * 0.13) { this.house = undefined; this.night++; this.air = 0; this.cool = 0.5; this.lives = Math.min(LIVES, this.lives + 1); this.quiet = 9; this.ev.push({ t: 'left', night: this.night }); }
  }
  private end(why: 'full' | 'out'): void { this.over = true; this.held = -1; this.ev.push({ t: 'over', why }); }

  keep(): Kept | undefined { if (this.busy || !this.drops) return undefined; const n = (v: number): number => Math.round(v * 10) / 10; return { balls: this.balls.map((b) => [n(b.x), n(b.y), b.k]), score: this.score, next: this.next, after: this.after, air: this.air, lives: this.lives, night: this.night, drops: this.drops, since: this.since, top: this.top }; }
  static from(o: unknown, rand: Rand = Math.random): Box | undefined {
    const q = o as Kept, ok = (v: unknown, a: number, b: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b, kind = (v: unknown): boolean => ok(v, 0, HIK) || HELPERS.includes(v as never); if (!q || !Array.isArray(q.balls) || q.balls.length > 200 || !kind(q.next) || !kind(q.after) || !ok(q.score, 0, 1e9) || !ok(q.air, 0, 20) || !ok(q.lives, 1, LIVES) || !ok(q.night, 1, 999) || !ok(q.drops, 0, 1e7) || !q.balls.every((b) => Array.isArray(b) && ok(b[0], -200, W + 200) && ok(b[1], -400, H) && kind(b[2]))) return undefined;
    const b = new Box(rand); for (const [x, y, k] of q.balls) { const v = b.add(x!, y!, k!); v.t = 1; if (k! > HIK) v.met = 0; } b.score = q.score; b.next = q.next; b.after = q.after; b.air = Math.min(q.air, b.full); b.lives = q.lives; b.night = q.night; b.drops = q.drops; b.since = ok(q.since, 0, 1e6) ? q.since : 0; b.top = ok(q.top, 0, HIK) ? q.top : 0; return b;
  }
}
