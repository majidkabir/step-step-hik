// Things that are blown, bowed or squeezed. A waveform that gets brighter as it gets louder, a pitch that is never quite still, and a body to stand in.
import { at, between, rnd, type Curve } from './dsp';

const SIZE = 2048, STEP = 24;
/** One turn of a waveform, from how strong each overtone is. The phases are spread, so that it is a tone and not a row of clicks. */
function wave(sr: number, f: number, strong: (k: number, hz: number) => number): Float32Array {
  const w = new Float32Array(SIZE + 1); let sum = 0;
  for (let k = 1; k <= 30 && k * f < sr * 0.44; k++) {
    const a = strong(k, k * f); if (a < 0.0005) continue;
    sum += a * a; const p = k * k * 0.61;
    for (let i = 0; i <= SIZE; i++) w[i]! += a * Math.sin((6.283185 * k * i) / SIZE + p);
  }
  const g = 1 / Math.sqrt(sum || 1); for (let i = 0; i <= SIZE; i++) w[i]! *= g;
  return w;
}

export interface Tone {
  d: number;                                   // seconds. All curves here are in seconds, too
  f: number;
  soft: (k: number, hz: number) => number;     // overtones when it is played softly
  hard?: (k: number, hz: number) => number;    // and loudly
  env: Curve; shine?: Curve;                   // how loud; how much of `hard`, 0..1
  vib?: [rate: number, semitones: number, after: number];
  bend?: Curve;                                // semitones away from the note
  loose?: number;                              // semitones that it wanders
  reeds?: number[];                            // several of them, so many cents apart
}
export function tone(sr: number, v: Tone): Float32Array {
  const n = Math.floor(v.d * sr), out = new Float32Array(n), soft = wave(sr, v.f, v.soft), hard = v.hard ? wave(sr, v.f, v.hard) : soft;
  const reeds = v.reeds ?? [0], ph = reeds.map(() => rnd()), inc = reeds.map(() => 0), turn = rnd() * 6.28, rate = (v.vib?.[0] ?? 5) * between(0.94, 1.06);
  let e = 0, de = 0, m = at(v.shine ?? 0, 0), dm = 0, drift = 0, breath = 1;
  for (let i = 0; i < n; i++) {
    if (i % STEP === 0) {
      const s = i / sr, vib = v.vib ? v.vib[1] * Math.min(1, Math.max(0, (s - v.vib[2]) * 3)) : 0;
      drift += (rnd() - 0.5) * 0.16 - drift * 0.03; breath += (rnd() - 0.5) * 0.02 - (breath - 1) * 0.04;
      const bend = at(v.bend ?? 0, s) + drift * (v.loose ?? 0.12) + vib * Math.sin(turn + 6.283 * rate * s);
      reeds.forEach((c, j) => { inc[j] = (v.f * 2 ** ((bend + c / 100) / 12)) / sr; });
      de = (at(v.env, s) * breath * (1 + vib * 0.35 * Math.sin(turn + 6.283 * rate * s)) - e) / STEP; dm = (at(v.shine ?? 0, s) - m) / STEP;
    }
    e += de; m += dm; let y = 0;
    for (let j = 0; j < ph.length; j++) {
      let p = ph[j]! + inc[j]!; if (p >= 1) p -= 1; ph[j] = p;
      const x = p * SIZE, k = x | 0, r = x - k; y += (soft[k]! + (soft[k + 1]! - soft[k]!) * r) * (1 - m) + (hard[k]! + (hard[k + 1]! - hard[k]!) * r) * m;
    }
    out[i] = y * e;
  }
  const z = Math.min(n >> 1, Math.floor(sr * 0.008)); for (let i = 0; i < z; i++) out[n - 1 - i]! *= i / z;
  return out;
}

/** The box it is played in: [Hz, dB, how narrow]. */
export function body(sr: number, x: Float32Array, peaks: [number, number, number][]): Float32Array {
  for (const [f, db, q] of peaks) {
    const A = 10 ** (db / 40), w = (6.283185 * f) / sr, a = Math.sin(w) / (2 * q), c = -2 * Math.cos(w), n = 1 + a / A;
    const b0 = (1 + a * A) / n, b1 = c / n, b2 = (1 - a * A) / n, a2 = (1 - a / A) / n;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const s = x[i]!, y = b0 * s + b1 * x1 + b2 * x2 - b1 * y1 - a2 * y2; x2 = x1; x1 = s; y2 = y1; y1 = y; x[i] = y; }
  }
  return x;
}
