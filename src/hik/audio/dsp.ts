// Small physical models that write straight into sample arrays. Nothing here knows about the game.
// Rendering sounds in script instead of building node graphs keeps the running cost to "play a buffer",
// and lets every hiccup be made fresh.

/** A number, or [x, value, x, value...] with x going 0..1 over the sound. */
export type Curve = number | number[];

let state = 0x2f6e2b1;
export const seedRnd = (s: number): void => { state = s | 0 || 1; };
export const rnd = (): number => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const between = (a: number, b: number): number => a + (b - a) * rnd();
export const pick = <T>(a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))]!;
export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export const at = (c: Curve, x: number): number => {
  if (typeof c === 'number') return c;
  if (x <= c[0]!) return c[1]!;
  for (let i = 2; i < c.length; i += 2) {
    if (x <= c[i]!) {
      const x0 = c[i - 2]!, v0 = c[i - 1]!;
      return v0 + ((c[i + 1]! - v0) * (x - x0)) / (c[i]! - x0 || 1e-9);
    }
  }
  return c[c.length - 1]!;
};

const STEP = 24; // samples between control updates

export interface Voice {
  d: number;            // seconds
  f0: Curve;            // Hz
  a: Curve;             // voicing 0..1
  f: Curve[];           // formants in Hz
  bw?: number[];        // their widths
  br?: Curve;           // breath through the same mouth
  oq?: number;          // how long the vocal folds stay open; small = pressed and buzzy
  tilt?: number;        // Hz, above which the voice gets darker
  jit?: number;         // roughness of pitch
  tr?: [number, number];   // lip or throat flutter: rate, depth 0..1
  vib?: [number, number];  // rate, semitones
  drive?: number;       // >0 squashes it, as in a small plastic tube
}

/** A throat (KLGLOTT88 pulse with band-limited closure) and a mouth (formants in series). */
export function sing(sr: number, v: Voice): Float32Array {
  const n = Math.max(8, Math.floor(v.d * sr)), out = new Float32Array(n);
  const nf = v.f.length, b1 = new Float64Array(nf), b2 = new Float64Array(nf), ga = new Float64Array(nf);
  const y1 = new Float64Array(nf), y2 = new Float64Array(nf);
  const oq = v.oq ?? 0.55, tk = 1 - Math.exp((-2 * Math.PI * (v.tilt ?? 3500)) / sr);
  let ph = rnd() * 0.3, amp = 0, br = 0, inc = 0, drift = 0, tilt = 0, lastA = at(v.a, 0), lastB = at(v.br ?? 0, 0), da = 0, dbr = 0;
  amp = lastA; br = lastB;
  const vp = rnd() * 6.28;
  for (let i = 0; i < n; i++) {
    if (i % STEP === 0) {
      const x = i / n, s = i / sr;
      drift += ((rnd() - 0.5) * 2 - drift) * 0.25;
      let f0 = at(v.f0, x) * (1 + drift * (v.jit ?? 0.01));
      if (v.vib) f0 *= 2 ** ((v.vib[1] * Math.min(1, s * 4) * Math.sin(vp + 6.283 * v.vib[0] * s)) / 12);
      inc = f0 / sr;
      let a = at(v.a, x);
      if (v.tr) a *= 1 - v.tr[1] * (0.5 + 0.5 * Math.sin(6.283 * v.tr[0] * s));
      const b = at(v.br ?? 0, x);
      da = (a - amp) / STEP; dbr = (b - br) / STEP;
      for (let k = 0; k < nf; k++) {
        // The first formant opens with the pitch, as a singer's jaw does; otherwise high notes die.
        const F = clamp(k === 0 ? Math.max(at(v.f[0]!, x), f0 * 1.04) : at(v.f[k]!, x), 60, sr * 0.45);
        const r = Math.exp((-Math.PI * (v.bw?.[k] ?? 60 + F * 0.05)) / sr);
        b2[k] = -r * r; b1[k] = 2 * r * Math.cos((6.28318 * F) / sr); ga[k] = 1 - b1[k]! - b2[k]!;
      }
    }
    amp += da; br += dbr;
    ph += inc; if (ph >= 1) ph -= 1;
    const u = ph / oq;
    let g = ph < oq ? 2 * u - 3 * u * u : 0;
    const q = (ph - oq) / inc; // the closure is a step; round it over two samples
    if (q > -1 && q < 0) g += 0.5 * (1 + q) * (1 + q); else if (q >= 0 && q < 1) g -= 0.5 * (1 - q) * (1 - q);
    let s = g * amp + (rnd() * 2 - 1) * br * (ph < oq ? 1 : 0.45);
    tilt += (s - tilt) * tk; s = tilt;
    for (let k = 0; k < nf; k++) {
      const y = ga[k]! * s + b1[k]! * y1[k]! + b2[k]! * y2[k]!;
      y2[k] = y1[k]!; y1[k] = y; s = y;
    }
    out[i] = v.drive ? Math.tanh(s * v.drive) : s;
  }
  return edge(out, sr);
}

/** Moving air or friction: noise through a sliding band. grain = roughness of the surface in Hz. */
export function noise(sr: number, d: number, env: Curve, f: Curve, q = 1, grain = 0): Float32Array {
  const n = Math.max(8, Math.floor(d * sr)), out = new Float32Array(n);
  let lo = 0, bp = 0, c = 0, e = at(env, 0), de = 0, g = 1, gt = 1, next = 0;
  const damp = 1 / q;
  for (let i = 0; i < n; i++) {
    if (i % STEP === 0) {
      c = 2 * Math.sin((Math.PI * clamp(at(f, i / n), 40, sr * 0.16)) / sr);
      de = (at(env, i / n) - e) / STEP;
    }
    if (grain && i >= next) { gt = rnd() ** 2 * 1.8; next = i + (sr / grain) * between(0.5, 1.5); }
    g += (gt - g) * 0.05; e += de;
    lo += c * bp; bp += c * (rnd() * 2 - 1 - lo - damp * bp);
    out[i] = bp * e * g;
  }
  return edge(out, sr);
}

/** Things that ring: [Hz, loudness, seconds to fade 60 dB]. */
export type Modes = [number, number, number][];

export function strike(sr: number, d: number, m: Modes, soft = 0.0004): Float32Array {
  const n = Math.floor(d * sr), out = new Float32Array(n);
  for (const [f, a, t] of m) {
    if (f > sr * 0.45) continue;
    const r = Math.exp(-6.9 / (t * sr)), c = 2 * r * Math.cos((6.28318 * f) / sr);
    let s1 = 0, s2 = -a * Math.sin((6.28318 * f) / sr) / r;
    for (let i = 0; i < n; i++) { const y = c * s1 - r * r * s2; s2 = s1; s1 = y; out[i]! += y; }
  }
  const k = Math.min(n, Math.floor(soft * sr));
  for (let i = 0; i < k; i++) out[i]! *= i / k;
  return edge(out, sr);
}

/** Runs any sound through a ringing body. */
export function through(sr: number, x: Float32Array, m: Modes, dry = 0): Float32Array {
  const out = new Float32Array(x.length);
  for (const [f, a, t] of m) {
    const r = Math.exp(-6.9 / (t * sr)), c = 2 * r * Math.cos((6.28318 * f) / sr), g = a * (1 - r) * 2;
    let s1 = 0, s2 = 0;
    for (let i = 0; i < x.length; i++) { const y = g * x[i]! + c * s1 - r * r * s2; s2 = s1; s1 = y; out[i]! += y; }
  }
  if (dry) for (let i = 0; i < x.length; i++) out[i]! += x[i]! * dry;
  return edge(out, sr);
}

/** Stick and slip: hinges, bent lamp posts, leaning streets. rate = slips per second. */
export function creak(sr: number, d: number, rate: Curve, env: Curve, m: Modes, jitter = 0.25): Float32Array {
  const n = Math.floor(d * sr), ex = new Float32Array(n);
  let next = 0;
  while (next < n) {
    const i = Math.floor(next), x = i / n, a = at(env, x) * between(0.6, 1);
    for (let k = 0; k < 14 && i + k < n; k++) ex[i + k]! += a * (1 - k / 14) * (rnd() * 0.6 + 0.4);
    next += (sr / Math.max(4, at(rate, x))) * (1 + (rnd() - 0.5) * 2 * jitter);
  }
  return through(sr, ex, m);
}

/** Lay sounds on top of each other: [sound, start in seconds, gain]. */
export function mix(sr: number, parts: [Float32Array, number, number][]): Float32Array {
  let n = 0;
  for (const [b, t] of parts) n = Math.max(n, Math.floor(t * sr) + b.length);
  const out = new Float32Array(n);
  for (const [b, t, g] of parts) { const o = Math.floor(t * sr); for (let i = 0; i < b.length; i++) out[o + i]! += b[i]! * g; }
  return out;
}

/** Peak 1, so parts can be balanced against each other by eye. */
export function unit(b: Float32Array): Float32Array {
  let p = 1e-9;
  for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i]!));
  for (let i = 0; i < b.length; i++) b[i]! /= p;
  return b;
}

/** No sound may begin or end on a step. */
function edge(b: Float32Array, sr: number): Float32Array {
  const n = b.length, i0 = Math.min(n >> 2, Math.floor(sr * 0.0006)), i1 = Math.min(n >> 1, Math.floor(sr * 0.008));
  for (let i = 0; i < i0; i++) b[i]! *= i / i0;
  for (let i = 0; i < i1; i++) b[n - 1 - i]! *= i / i1;
  return b;
}

/** Same loudness for everything as a phone speaker hears it: the loudest 100 ms above about 350 Hz becomes -20 dBFS. */
export function level(b: Float32Array, sr: number): Float32Array {
  const k = Math.exp((-2 * Math.PI * 350) / sr), w = Math.floor(sr * 0.1), h = Math.max(1, w >> 2);
  let l1 = 0, l2 = 0, x1 = 0, x2 = 0, e = 0, best = 1e-12;
  const sums: number[] = [];
  for (let i = 0; i < b.length; i++) {
    const x = b[i]!; l1 = k * (l1 + x - x1); x1 = x; l2 = k * (l2 + l1 - x2); x2 = l1;
    e += l2 * l2;
    if (i % h === h - 1 || i === b.length - 1) { sums.push(e); e = 0; if (sums.length > 4) sums.shift(); let s = 0; for (const v of sums) s += v; best = Math.max(best, s / w); }
  }
  let g = 0.1 / Math.sqrt(best), p = 0;
  for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i]!));
  if (p * g > 0.42) g = 0.42 / p; // very short knocks would need absurd peaks
  for (let i = 0; i < b.length; i++) b[i]! *= g;
  return b;
}
