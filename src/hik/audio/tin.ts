// What lids are made of. lids.ts plays on them.
import { between, mix, noise, sing, strike, unit as u, type Modes } from './dsp';
import { tone } from './tone';

const SR = 44100;
type Buf = Float32Array;
export type Lid = 'bin' | 'plank' | 'cone' | 'bed' | 'tick';
const HOLLOW: Modes = [[196, 0.7, 0.09], [285, 0.9, 0.08], [431, 1, 0.07], [668, 0.7, 0.045], [1030, 0.4, 0.03]];
/** The part of it that has a pitch. What rattles comes on top, and is different every time. */
export const LIDS: Record<Lid, (f: number) => Buf> = {
  // A big tin drum with a spring in it: boi-oing, but in tune
  bin: (f) => mix(SR, [[u(tone(SR, { d: 0.75, f, soft: (k) => [0, 1, 0.34, 0.06][k] ?? 0, hard: (k) => [0, 1, 0.7, 0.45, 0.2, 0.16, 0.08][k] ?? 0, env: [0, 0, 0.003, 1, 0.09, 0.62, 0.3, 0.24, 0.75, 0], shine: [0, 1, 0.05, 0.5, 0.2, 0], bend: [0, -1.6, 0.035, 0.35, 0.07, -0.25, 0.105, 0.16, 0.14, -0.08, 0.18, 0], loose: 0 })), 0, 1],
    [u(strike(SR, 0.16, HOLLOW, 0.001)), 0, 0.5], [u(strike(SR, 0.3, [[f * 2.99, 1, 0.2], [f * 4.13, 0.5, 0.1]], 0.001)), 0, 0.12]]),
  // A plank that is held at one end. The other end goes on for a while
  plank: (f) => { const x = u(strike(SR, 0.6, [[f, 1, 0.42], [f * 2, 0.22, 0.2], [f * 3.93, 0.4, 0.09], [f * 9.2, 0.15, 0.03]], 0.0008)); for (let i = 0; i < x.length; i++) { const s = i / SR; x[i]! *= 1 - 0.55 * Math.min(1, s * 14) * (0.5 - 0.5 * Math.cos(6.283 * (19 + 26 * s) * s)); } return mix(SR, [[x, 0, 1], [u(strike(SR, 0.1, [[345, 1, 0.07], [520, 0.8, 0.05], [810, 0.5, 0.03]])), 0, 0.42]]); },
  // Rubber lips: bup
  cone: (f) => mix(SR, [[u(sing(SR, { d: 0.26, f0: [0, f * 0.6, 0.2, f * 1.05, 0.34, f, 1, f * 0.985], a: [0, 0, 0.06, 1, 0.35, 0.7, 1, 0], f: [[0, 420, 0.2, 1000, 1, 640], [0, 900, 0.25, 1700, 1, 1100], 2900], bw: [80, 130, 220], oq: 0.4, tilt: 3800, jit: 0.002, drive: 2 })), 0, 1], [u(tone(SR, { d: 0.4, f, soft: (k) => [0, 1, 0.2][k] ?? 0, env: [0, 0, 0.03, 0.8, 0.12, 0.45, 0.4, 0], bend: [0, -5, 0.045, 0.3, 0.08, 0], loose: 0 })), 0, 0.6], [u(strike(SR, 0.07, [[505, 1, 0.04], [1010, 0.7, 0.03], [1540, 0.5, 0.02]])), 0, 0.45]]),
  // Preben's hammock: two ropes, and a branch that gives
  bed: (f) => mix(SR, [[u(tone(SR, { d: 0.85, f, soft: (k) => [0, 1, 0.4, 0.12][k] ?? 0, env: [0, 0, 0.02, 1, 0.3, 0.5, 0.85, 0], bend: [0, -7, 0.1, 1.2, 0.22, -0.8, 0.36, 0.4, 0.5, 0], loose: 0 })), 0, 1], [u(noise(SR, 0.2, [0, 0, 0.3, 1, 1, 0], [0, 600, 1, 1500], 0.8)), 0, 0.45]]),
  // The red pencil, counting. Dry, but it remembers which stairs they were
  tick: (f) => mix(SR, [[u(strike(SR, 0.05, [[f, 1, 0.03], [f * 2.7, 0.7, 0.012], [f * 5.1, 0.3, 0.006]], 0.0005)), 0, 1], [u(noise(SR, 0.03, [0, 1, 0.3, 0.5, 1, 0], [0, 3400, 1, 2500], 1.5, 700)), 0, 0.5]]),
};
/** What rattles afterwards. */
export const RATTLES = {
  lidBin: (): Buf => { const k = between(0.92, 1.1), t = between(0.12, 0.2); return mix(SR, [[u(strike(SR, 0.14, [[720 * k, 1, 0.06], [1130 * k, 0.8, 0.05], [1910 * k, 0.5, 0.03], [2870 * k, 0.3, 0.02]])), 0, 0.55], ...[[t, 1], [t * 1.45, 0.55], [t * 1.7, 0.3], [t * 1.86, 0.16]].map(([at, g]): [Buf, number, number] => [u(strike(SR, 0.09, [[690 * k, 1, 0.035], [1240 * k, 0.8, 0.025], [2050 * k, 0.5, 0.015]])), at!, g!])]); },
  lidPlank: (): Buf => { const k = between(0.95, 1.2); return mix(SR, [0, 0.045, 0.083, 0.115, 0.143, 0.168].map((t, i): [Buf, number, number] => [u(strike(SR, 0.05, [[620 * k * (1 + i * 0.05), 1, 0.02], [1480 * k, 0.6, 0.012]])), t, 0.6 * 0.72 ** i])); },
  lidCone: (): Buf => { const f = between(900, 1200); return u(sing(SR, { d: 0.09, f0: [0, f, 0.6, f * 1.7, 1, f * 1.5], a: [0, 0, 0.3, 0.8, 1, 0], f: [1400, 2600], br: 0.25, oq: 0.6 })); },
};
