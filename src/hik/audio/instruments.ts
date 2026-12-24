// Who can play something. Each takes a pitch in Hz. All of them are heard through a window, so what matters is
// how a note begins (lips, bow, tongue, felt), how it wavers, and what it is made of. Not how brilliant it is.
import { between, creak, mix, noise, sing, strike, through, unit as u, type Curve, type Modes } from './dsp';
import { body, tone } from './tone';

/** Instruments are rendered at a lower rate: they are on the other side of a wall. */
export const LO = 24000;
type Buf = Float32Array;
const mm = [280, 1080, 2250];
export type Inst = 'hik' | 'hum' | 'bom' | 'reed' | 'house' | 'still' | 'trumpet' | 'crack' | 'horn' | 'clarinet' | 'recorder' | 'squeal' | 'piano' | 'choir' | 'man' | 'cello' | 'pizz' | 'duck' | 'box' | 'glass' | 'saw' | 'whistler';
/** How quickly a note dies when it is let go: felt on a string, a room, a tongue. */
export const LETS_GO: Partial<Record<Inst, number>> = { piano: 0.07, pizz: 0.12, choir: 0.09, cello: 0.08, man: 0.06, hum: 0.06, recorder: 0.02, reed: 0.025 };

const hiss = (d: number, env: Curve, f: Curve, q = 1, grain = 0): Buf => u(noise(LO, d, env, f, q, grain));
const M = (...p: [Buf, number, number][]): Buf => u(mix(LO, p));

/** A trumpet with a cup in it, because it is late. bold: how loud he dares. */
function brass(f: number, d: number, bold: number, bend: number[]): Buf {
  const x = tone(LO, { d, f, bend, soft: (k) => Math.exp(-0.62 * (k - 1)), hard: (k) => Math.exp(-0.24 * (k - 1)),
    env: [0, 0, 0.018, 0.35, 0.055, 1, 0.16, 0.82, d * 0.6, 0.78, d - 0.06, 0.6, d, 0], shine: [0, 0.1, 0.05, bold, 0.18, bold * 0.6, d * 0.55, bold * 0.7, d, 0.1], vib: [5.1, 0.17, 0.42], loose: 0.14 });
  return M([body(LO, x, [[480, 2, 1.2], [1150, 5, 1.4], [2500, 3, 1.6], [4200, -8, 0.8]]), 0, 1], [hiss(0.05, [0, 0, 0.3, 1, 1, 0], [0, 1500, 1, 900], 1.2), 0, 0.1], [hiss(d, [0, 0, 0.05, 1, 0.9, 0.7, 1, 0], 2200, 0.8), 0, 0.018]);
}
/** Felt, two strings that were in tune with each other last spring, and a wooden box. */
function felt(f: number): Buf {
  const m: Modes = [], b = 0.00035 + f * 4e-7, apart = between(0.3, 0.7);
  for (let k = 1; k < 11 && k * f < 7000; k++) { const p = f * k * Math.sqrt(1 + b * k * k), a = Math.abs(Math.sin(k * 0.42)) / k ** 1.25; m.push([p, a, 5.2 / k ** 0.62], [p + apart, a * 0.6, 1.5 / k ** 0.5]); }
  const x = strike(LO, 2.2, m, 0.003), n = x.length, z = LO * 0.6; for (let i = 0; i < z; i++) x[n - 1 - i]! *= i / z;
  return M([body(LO, x, [[240, 2, 1], [560, 3, 1.4], [1900, -3, 1]]), 0, 1], [strike(LO, 0.09, [[118, 0.8, 0.06], [236, 1, 0.05], [410, 0.5, 0.03]], 0.002), 0, 0.09], [hiss(0.03, [0, 0.4, 0.3, 1, 1, 0], 900, 0.8), 0, 0.03]);
}
const reeds = (f: number): Buf => body(LO, tone(LO, { d: 1.9, f, reeds: [-5.5, 6], soft: (k) => 1 / k ** 1.15, hard: (k) => 1 / k ** 0.62,
  env: [0, 0, 0.022, 0.8, 0.09, 1, 0.5, 0.82, 1.7, 0.9, 1.9, 0], shine: [0, 0.2, 0.08, 0.6, 0.6, 0.35, 1.9, 0.5], loose: 0.03 }), [[340, 2, 1], [760, 5, 1.6], [1500, 3, 1.4], [3200, -7, 0.8]]);

export const INST: Record<Inst, (f: number) => Buf> = {
  // ---- our own three, who are at the door
  // Hik, singing along. He slides up into every note because he is not sure of any of them, and lets go of it early.
  hik: (f) => sing(LO, { d: 1.1, f0: [0, f * 0.9, 0.09, f * 1.012, 0.5, f, 1, f * 0.95], a: [0, 0, 0.03, 0.5, 0.08, 1, 0.5, 0.7, 1, 0], f: [[0, 320, 0.07, 330, 0.14, 610, 0.6, 540, 1, 330], [0, 1250, 0.1, 1200, 0.2, 1080, 1, 1000], 3100], bw: [80, 130, 240], br: 0.045, vib: [4.2, 0.3], jit: 0.022, tilt: 2700, oq: 0.5 }),
  // The house. In tune, always.
  house: (f) => u(through(LO, sing(LO, { d: 2.4, f0: [0, f * 0.97, 0.05, f], a: [0, 0, 0.08, 1, 0.5, 0.8, 1, 0], f: [400, 900, 1700], bw: [90, 130, 220], oq: 0.34, tilt: 3000, vib: [3.4, 0.12] }), [[185, 0.2, 0.08], [370, 0.8, 0.08], [555, 1, 0.06], [742, 0.8, 0.05], [1130, 0.4, 0.04]], 0.3)),
  // The same note without a breath of vibrato: at the door she stands still, so that he can hear how far off he is.
  still: (f) => u(sing(LO, { d: 2.6, f0: f, a: [0, 0, 0.05, 1, 0.9, 0.9, 1, 0], f: [400, 900, 1700], bw: [90, 130, 220], oq: 0.34, tilt: 3000, jit: 0 })),

  // ---- the neighbours
  hum: (f) => sing(LO, { d: 1.5, f0: [0, f * 0.92, 0.06, f * 1.008, 0.12, f], a: [0, 0, 0.035, 1, 0.3, 0.8, 1, 0.6], f: mm, bw: [90, 160, 240], br: 0.02, vib: [5.1, 0.22], jit: 0.012, tilt: 2600, oq: 0.5 }),
  // A tuba, if a tuba were somebody saying "bom".
  bom: (f) => M([strike(LO, 0.05, [[430, 1, 0.03], [860, 0.4, 0.02]]), 0, 0.1],
    [u(sing(LO, { d: 0.6, f0: [0, f * 1.1, 0.08, f, 1, f * 0.985], a: [0, 0, 0.04, 1, 0.35, 0.65, 1, 0], f: [[0, 520, 0.3, 430, 0.6, 290], [0, 900, 0.5, 780, 1, 950], 2300], bw: [70, 110, 260], oq: 0.4, tilt: 1700 })), 0, 1]),
  // An accordion: two reeds that disagree by a hair, buttons, and a leak in the bellows.
  reed: (f) => M([u(reeds(f)), 0, 1], [strike(LO, 0.03, [[1450, 1, 0.012], [620, 0.8, 0.015]]), 0, 0.05], [hiss(1.7, [0, 0, 0.1, 1, 0.6, 0.6, 1, 0], [0, 700, 1, 1000], 0.8), 0, 0.03]),
  trumpet: (f) => brass(f, 1.8, 0.62, [0, -0.55, 0.05, 0.06, 0.1, 0]),
  // The note he never gets: it wobbles, breaks, falls off, and he takes the thing from his mouth.
  crack: (f) => M([brass(f, 0.2, 0.8, [0, -1.4, 0.08, 0.2, 0.2, -0.4]), 0, 0.7], [brass(f * 0.79, 0.12, 0.9, [0, 1, 0.12, -1]), 0.17, 1], [brass(f * 0.667, 0.17, 0.5, [0, 0, 0.17, -2.5]), 0.27, 0.6], [hiss(0.2, [0, 0, 0.2, 1, 1, 0], [0, 1500, 1, 500], 1.3), 0.42, 0.12]),
  horn: (f) => body(LO, tone(LO, { d: 1.1, f, soft: (k) => Math.exp(-0.75 * (k - 1)), hard: (k) => Math.exp(-0.42 * (k - 1)), env: [0, 0, 0.06, 1, 0.3, 0.8, 0.95, 0.6, 1.1, 0], shine: [0, 0, 0.07, 0.7, 0.4, 0.4], bend: [0, -0.4, 0.06, 0] }), [[340, 3, 1.5], [700, 3, 1.5]]),
  clarinet: (f) => M([body(LO, tone(LO, { d: 1.7, f, soft: (k) => (k % 2 ? 1 / k ** 1.5 : 0.03), hard: (k) => (k % 2 ? 1 / k ** 0.85 : 0.1 / k ** 0.3), env: [0, 0, 0.03, 0.9, 0.12, 1, 0.7, 0.75, 1.55, 0.6, 1.7, 0], shine: [0, 0.1, 0.06, 0.55, 0.5, 0.3, 1.7, 0.1], bend: [0, -0.3, 0.04, 0], vib: [5.8, 0.16, 0.2] }), [[1500, 4, 1.5], [3400, -4, 1]]), 0, 1],
    [hiss(1.6, [0, 0, 0.04, 1, 0.8, 0.5, 1, 0], 1900, 0.9), 0, 0.02]),
  // A child: she blows, then it is a note, and at the end she has no air left.
  recorder: (f) => M([tone(LO, { d: 1.7, f, soft: (k) => [0, 1, 0.05, 0.05, 0.01][k] ?? 0, hard: (k) => [0, 1, 0.22, 0.16, 0.05, 0.04][k] ?? 0, env: [0, 0, 0.02, 0.6, 0.06, 1, 0.5, 0.85, 1.6, 0.7, 1.7, 0], shine: [0, 0.9, 0.06, 0.35, 0.6, 0.3], bend: [0, 0.5, 0.03, -0.1, 0.12, 0, 1.1, 0, 1.7, -0.6], vib: [4.4, 0.06, 0.1], loose: 0.35 }), 0, 1],
    [hiss(0.05, [0, 0.3, 0.3, 1, 1, 0], f * 2.4, 2.5), 0, 0.22], [hiss(1.6, [0, 0, 0.05, 1, 1, 0.6], f * 1.02, 5), 0, 0.07]),
  squeal: (f) => u(tone(LO, { d: 0.26, f: f * 2.06, soft: (k) => [0, 1, 0.3, 0.3, 0.1][k] ?? 0, env: [0, 0, 0.02, 1, 0.15, 0.7, 0.26, 0], bend: [0, -2, 0.03, 0.4, 0.2, 0, 0.26, -4], loose: 1 })),
  piano: felt,
  choir: (f) => M(...[0.995, 1.002, 1.008].map((k, i): [Buf, number, number] => [u(sing(LO, { d: 1.9, f0: [0, f * k * 0.975, 0.05 + i * 0.015, f * k, 1, f * k * 0.998], a: [0, 0, 0.07, 0.8, 0.3, 1, 0.75, 0.85, 1, 0], f: [[0, 380, 0.12, 520, 1, 480], [0, 800, 0.15, 960, 1, 900], 2700], bw: [80, 110, 240], br: 0.05, vib: [4.7 + i * 0.5, 0.2], tilt: 2300, oq: 0.6 })), i * 0.022, 0.7])),
  man: (f) => u(sing(LO, { d: 2.2, f0: [0, f * 0.92, 0.05, f * 1.005, 0.12, f, 0.8, f, 1, f * 0.955], a: [0, 0, 0.03, 0.9, 0.35, 1, 0.75, 0.95, 0.92, 0.5, 1, 0], f: [[0, 420, 0.05, 640, 0.7, 600, 1, 420], [0, 850, 0.05, 1050, 1, 820], 2550, 3050], bw: [70, 90, 150, 170], br: 0.03, vib: [5.2, 0.42], tilt: 3000, oq: 0.42 })),
  // The one everybody forgives: hair on a string, wood, and no hurry.
  cello: (f) => M([body(LO, tone(LO, { d: 2, f, soft: (k) => 1 / k ** 1.5, hard: (k) => 1 / k ** 0.95, env: [0, 0, 0.05, 0.4, 0.13, 0.9, 0.5, 1, 1.4, 0.85, 1.85, 0.6, 2, 0], shine: [0, 0.8, 0.07, 0.5, 0.6, 0.65, 1.9, 0.2], bend: [0, -0.35, 0.09, 0], vib: [5.3, 0.17, 0.3], loose: 0.1 }), [[215, 3, 2], [430, 5, 2.2], [640, 4, 2.5], [1250, -5, 1], [2300, 4, 1.4], [4500, -8, 0.8]]), 0, 1],
    [hiss(1.9, [0, 0, 0.03, 1, 0.1, 0.4, 0.8, 0.4, 1, 0], [0, 2400, 1, 1900], 0.9, 260), 0, 0.045], [creak(LO, 0.07, f, [0, 0, 0.4, 1, 1, 0], [[640, 1, 0.01], [2300, 0.6, 0.006]], 0.3), 0, 0.15]),
  // The same, with a finger.
  pizz: (f) => M([body(LO, strike(LO, 0.9, Array.from({ length: 12 }, (_, i): [number, number, number] => [f * (i + 1), Math.abs(Math.sin((i + 1) * 0.7)) / (i + 1) ** 0.8, 0.95 / (i + 1) ** 0.6]), 0.002), [[215, 2, 1.5], [440, 5, 1.6], [700, 5, 1.6], [2600, -6, 1]]), 0, 1], [hiss(0.02, [0, 1, 1, 0], 900, 0.8), 0, 0.12]),

  // ---- who plays for one evening only (tonight.ts)
  // A duck who can sing. One quack to a note, and quite in tune, which is the worst thing about it.
  duck: (f) => u(sing(LO, { d: 0.34, f0: [0, f * 0.88, 0.12, f * 1.03, 0.3, f, 0.8, f * 0.99, 1, f * 0.84], a: [0, 0.2, 0.1, 1, 0.5, 0.75, 0.85, 0.7, 1, 0], f: [[0, 560, 0.2, 860, 1, 700], [0, 1250, 0.3, 1500, 1, 1300], 2500], bw: [90, 120, 260], oq: 0.24, drive: 3, tilt: 2600, tr: [31, 0.22], jit: 0.012 })),
  // A comb and a drum with pins in it. Somebody wound it up before he went to bed.
  box: (f) => M([strike(LO, 1.7, [[f, 1, 1.6], [f * 1.003, 0.35, 1.2], [f * 2.01, 0.16, 0.7], [f * 6.27, 0.1, 0.16]], 0.0025), 0, 1], [strike(LO, 0.05, [[930, 1, 0.02], [410, 0.6, 0.03]], 0.001), 0, 0.05]),
  // A wet finger on the edge of a glass: it takes a while to make up its mind.
  glass: (f) => M([tone(LO, { d: 2, f, soft: (k) => [0, 1, 0.07, 0.05][k] ?? 0, env: [0, 0, 0.05, 0.25, 0.17, 0.9, 0.6, 1, 1.5, 0.75, 2, 0], vib: [6.1, 0.05, 0.1], bend: [0, 0.12, 0.3, 0], loose: 0.03 }), 0, 1], [hiss(1.6, [0, 0, 0.1, 1, 0.7, 0.5, 1, 0], f * 2, 4, 90), 0, 0.03]),
  // A saw with a violin bow. The man who plays it looks at the moon.
  saw: (f) => tone(LO, { d: 2.1, f, soft: (k) => [0, 1, 0.09, 0.05, 0.015][k] ?? 0, env: [0, 0, 0.09, 0.8, 0.3, 1, 1.5, 0.8, 2.1, 0], bend: [0, -1.8, 0.17, 0.12, 0.26, 0], vib: [5.7, 0.38, 0.12], loose: 0.08 }),
  // On his way to work, hands in his pockets, and nobody up yet to mind.
  whistler: (f) => M([tone(LO, { d: 1.6, f, soft: (k) => [0, 1, 0.025][k] ?? 0, env: [0, 0, 0.03, 0.8, 0.1, 1, 0.6, 0.85, 1.4, 0.6, 1.6, 0], bend: [0, -1.3, 0.05, 0.1, 0.1, 0], vib: [5.4, 0.22, 0.25], loose: 0.16 }), 0, 1], [hiss(1.4, [0, 0.5, 0.05, 1, 0.8, 0.7, 1, 0], f * 1.05, 5), 0, 0.09]),
};
