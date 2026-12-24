// The end of docs/FUN.md 3.3, as sound: a key that finds its lock, a door, and the G that nobody has ever played.
import { between, creak, mix, noise, sing, strike, unit as u, hz, type Modes } from './dsp';
import { body } from './tone';

const SR = 44100;
type Buf = Float32Array;
const M = (...p: [Buf, number, number][]): Buf => mix(SR, p), hit = (d: number, m: Modes, soft = 0.0008): Buf => u(strike(SR, d, m, soft)), air = (d: number, a: number[], f: number[], q = 1, grain = 0): Buf => u(noise(SR, d, a, f, q, grain));
const WOOD: Modes = [[128, 0.8, 0.12], [214, 1, 0.12], [341, 0.8, 0.1], [523, 0.5, 0.07], [806, 0.25, 0.05]];

/** A room with a wooden floor and somebody's coat in it. Each ear gets its own. */
function room(x: Buf, seconds: number, wet: number, side: number): Buf {
  const n = x.length, out = new Float32Array(n), y = new Float32Array(n), pre = Math.floor(0.021 * SR);
  for (const [ms, g] of [[31.7, 1], [37.1, 1], [41.9, 1], [45.3, 1], [52.7, 0.9], [61.1, 0.8]] as const) {
    const d = Math.floor((ms + side * 1.3) * 0.001 * SR), line = new Float32Array(d), back = 10 ** ((-3 * d) / SR / seconds); let k = 0, low = 0;
    for (let i = 0; i < n; i++) { const o = line[k]!; low += (o - low) * 0.32; line[k] = (i >= pre ? x[i - pre]! : 0) + low * back; y[i]! += o * g; if (++k === d) k = 0; }
  }
  for (const ms of [5.3, 1.7]) { const d = Math.floor((ms + side * 0.4) * 0.001 * SR), line = new Float32Array(d); let k = 0; for (let i = 0; i < n; i++) { const o = line[k]!, v = y[i]! + o * 0.6; line[k] = v; y[i] = o - v * 0.6; if (++k === d) k = 0; } }
  for (let i = 0; i < n; i++) out[i] = x[i]! + y[i]! * wet * 0.16;
  return out;
}

/** One key, pressed slowly on an old upright with the pedal down. Three strings that have not been in tune with each other for some time,
 *  and all the others, which nobody has touched, and which know what this note is. */
function theG(side: number): Buf {
  const f = hz(67) * 2 ** (-3 / 1200), d = 10.5, at = 0.3, m: Modes = [], b = 0.00042;
  for (let k = 1; k <= 13; k++) {
    const p = f * k * Math.sqrt(1 + b * k * k), a = (Math.abs(Math.sin(k * 0.44)) * Math.exp(-0.38 * (k - 1))) / k ** 0.35;
    for (const [apart, g, slow] of [[-0.1, 0.42, 1], [0, 1, 0.85], [0.17, 0.34, 0.9]] as const) m.push([p + apart * k ** 0.6, a * g, (18 * slow) / k ** 0.72]);
  }
  const strings = u(strike(SR, d - at, m, 0.006)); // felt that has gone soft
  // G below, D, G and B above: they were lying there with the damper off
  const others = u(strike(SR, d - at, [[f / 2, 0.5, 9], [f * 1.4983, 0.5, 11], [f * 2.002, 0.4, 9], [f * 2.52, 0.22, 8], [f * 2.9966, 0.2, 7]], 0.5));
  const dry = M([hit(0.14, [[74, 0.7, 0.09], [118, 1, 0.08], [193, 0.6, 0.05]], 0.006), 0, 0.07], [air(0.12, [0, 0, 0.4, 1, 1, 0], [0, 500, 1, 900], 0.8), 0, 0.012], // the pedal, and somebody who breathes in
    [strings, at, 1], [others, at + 0.05, 0.075], [hit(0.1, [[96, 0.8, 0.06], [171, 1, 0.05], [302, 0.5, 0.03]], 0.004), at, 0.12], [air(0.05, [0, 0.4, 0.3, 1, 1, 0], [0, 700, 1, 400], 0.8), at, 0.02]);
  const x = room(body(SR, dry, [[230, 2.5, 1], [470, 2, 1.2], [1500, -3, 0.9], [3200, -7, 0.7]]), 3.4, 0.55, side), n = x.length, out = Math.floor(1.6 * SR);
  for (let i = 0; i < out; i++) x[n - 1 - i]! *= (i / out) ** 1.5; // the pedal comes up, very slowly
  return x;
}

export const LAST = {
  g0: () => theG(0), g1: () => theG(1),
  /** The teeth of the key go over the pins: three, two, one. */
  pin: () => M([hit(0.05, [[between(2300, 2500), 1, 0.018], [3900, 0.5, 0.01], [1180, 0.5, 0.015]]), 0, 1], [air(0.05, [0, 0, 0.3, 1, 1, 0], [0, 2600, 1, 3400], 1.5), 0, 0.1]),
  /** And zero. Brass, and behind it the whole door. */
  click: () => M([hit(0.05, [[1720, 1, 0.02], [2650, 0.7, 0.014], [3900, 0.4, 0.008]]), 0, 0.7], [hit(0.22, [[142, 0.9, 0.13], [236, 1, 0.11], [414, 0.7, 0.07], [640, 0.6, 0.05], [1090, 0.35, 0.03]], 0.001), 0.034, 1], [hit(0.05, [[1410, 1, 0.022], [2230, 0.6, 0.014]]), 0.036, 0.5]),
  /** He has been holding that one for a long time. */
  exhale: () => M([air(1.25, [0, 0, 0.12, 1, 0.45, 0.5, 1, 0], [0, 1500, 0.4, 950, 1, 520], 1.2), 0, 1], [u(sing(SR, { d: 0.8, f0: [0, 262, 1, 196], a: [0, 0, 0.3, 0.5, 1, 0], f: [[0, 480, 1, 330], 950, 2300], br: 0.5, tilt: 1200 })), 0.12, 0.16]),
  handle: () => M([u(creak(SR, 0.16, [0, 90, 1, 150], [0, 0, 0.5, 1, 1, 0], [[640, 1, 0.03], [1180, 0.7, 0.02]], 0.15)), 0, 0.5], [hit(0.08, [[880, 1, 0.03], [1620, 0.6, 0.02], [310, 0.8, 0.04]]), 0.15, 0.8]),
  /** Old hinges that would not wake anybody. */
  opens: () => u(creak(SR, 0.62, [0, 21, 0.4, 44, 1, 27], [0, 0, 0.25, 1, 0.7, 0.7, 1, 0], [[330, 1, 0.05], [560, 0.8, 0.05], [905, 0.5, 0.03]], 0.3)),
  floor: () => M([hit(0.18, WOOD.map(([f, a, t]) => [f * between(0.95, 1.08), a, t]), 0.004), 0, 1], [air(0.06, [0, 0, 0.3, 1, 1, 0], [0, 800, 1, 500], 0.8), 0.02, 0.2]),
  shuts: () => M([air(0.12, [0, 0, 0.8, 1, 1, 0], [0, 350, 1, 600], 0.8), 0, 0.2], [hit(0.4, WOOD.map(([f, a, t]) => [f * 0.86, a, t * 1.6]), 0.003), 0.11, 1], [hit(0.06, [[1330, 1, 0.022], [2140, 0.5, 0.014]]), 0.15, 0.3]),
  switch: () => M([hit(0.025, [[1850, 1, 0.009], [2900, 0.6, 0.006], [760, 0.5, 0.01]]), 0, 1], [hit(0.02, [[1500, 1, 0.007]]), 0.018, 0.4]),
  bed: () => M([u(creak(SR, 0.5, [0, 30, 0.5, 70, 1, 24], [0, 0, 0.3, 1, 1, 0], [[520, 1, 0.04], [980, 0.6, 0.03]], 0.4)), 0, 0.6], [air(0.5, [0, 0, 0.3, 1, 1, 0], [0, 900, 1, 500], 0.8), 0.1, 0.7]),
  /** Air that is not going anywhere. */
  night: () => { const x = u(noise(SR, 6, [0, 0, 0.35, 1, 0.65, 1, 1, 0], [0, 420, 0.5, 620, 1, 430], 0.7)); return x; },
  bag: () => M([air(0.3, [0, 0, 0.2, 1, 0.5, 0.3, 0.7, 0.8, 1, 0], [0, 2300, 1, 3400], 0.8, 130), 0, 0.7], [hit(0.12, [[180, 1, 0.07], [330, 0.7, 0.05]], 0.005), 0.26, 0.8], [hit(0.1, [[2100, 1, 0.07]]), 0.3, 0.15]),
} satisfies Record<string, () => Buf>;
export type Last = keyof typeof LAST;
