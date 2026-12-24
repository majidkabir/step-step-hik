// The hiccup. Small ones are a jerk of the body, short and dry, because there are three hundred of them in an evening.
// The joke is in the long holds: what comes out then is one of many different animals, and nobody knows which. kinds.ts chooses.
import { between, creak, mix, noise, pick, rnd, sing as sung, strike, through, unit, type Curve, type Modes } from './dsp';
import { speak } from './voices';

/** Over on the other side of the street everything is the wrong way up: what goes up goes down. */
let over = false;
function sing(sr: number, v: Parameters<typeof sung>[1]): Float32Array {
  if (!over || typeof v.f0 === 'number') return sung(sr, v);
  const hz = v.f0.filter((_, i) => i % 2), turn = Math.min(...hz) * Math.max(...hz); return sung(sr, { ...v, f0: v.f0.map((x, i) => (i % 2 ? turn / x : x)) });
}

export type How = 'own' | 'let' | 'slip' | 'after' | 'house' | 'cone';

interface Mouth { name: string; f1: Curve; f2: Curve; tail: 'k' | 'p' | 'n' }
const MOUTHS: Mouth[] = [
  { name: 'hik', f1: [0, 480, 1, 380], f2: [0, 1700, 0.5, 2350, 1, 2500], tail: 'k' },
  { name: 'hup', f1: [0, 700, 1, 460], f2: [0, 1350, 1, 850], tail: 'p' },
  { name: 'hek', f1: [0, 620, 1, 640], f2: [0, 1650, 1, 2050], tail: 'k' },
  { name: 'hyuk', f1: [0, 330, 0.35, 420, 1, 520], f2: [0, 2500, 0.4, 1900, 1, 1000], tail: 'k' },
  { name: 'hunk', f1: [0, 760, 0.6, 600, 1, 320], f2: [0, 1500, 1, 1250], tail: 'n' },
];

const CHEST: Modes = [[165, 1, 0.09], [255, 0.8, 0.07], [430, 0.55, 0.05], [690, 0.25, 0.03]];
const PLASTIC: Modes = [[505, 1, 0.05], [1010, 0.7, 0.04], [1540, 0.5, 0.03], [2110, 0.35, 0.025], [2900, 0.2, 0.02]];
const HOUSE: Modes = [[118, 1, 0.3], [187, 1, 0.22], [298, 0.9, 0.16], [421, 0.9, 0.12], [563, 0.7, 0.1], [790, 0.5, 0.07], [1170, 0.3, 0.05]];

/** What the voice does on its way up: [x, share of the climb, x, share...], and how loud, on the same x. */
type Shape = 'leap' | 'crack' | 'flip' | 'stairs' | 'croak' | 'twice';
const SHAPES: Shape[] = ['leap', 'crack', 'flip', 'stairs', 'croak', 'twice'];
let bag: Shape[] = [], lastMouth = -1;
/** For measuring: the same seed gives the same hiccups again. */
export const forgetHiccups = (): void => { bag = []; lastMouth = -1; };
/** Every shape once before any comes back, so a hundred hiccups are never a sample being replayed. */
const nextShape = (): Shape => {
  if (!bag.length) { bag = [...SHAPES, 'leap', 'crack']; for (let i = bag.length; i--;) { const j = Math.floor(rnd() * (i + 1)), a = bag[i]!; bag[i] = bag[j]!; bag[j] = a; } }
  return bag.pop()!;
};

/** One gasp-leap-stop. Everything else is made of these. */
function gulp(sr: number, d: number, lo: number, hi: number, m: Mouth, size: number, press: number, breath: number, shape: Shape = 'crack'): Float32Array {
  const k = between(0.36, 0.55), h = (x: number): number => lo * (hi / lo) ** x;
  const [f0, a]: [number[], number[]] = {
    leap: [[0, h(0), 0.3, h(0.35), 0.8, h(1.04), 1, h(0.98)], [0, 0.05, 0.12, 0.85, 0.9, 1, 0.985, 0.15, 1, 0]],
    crack: [[0, h(0), k, h(0.42), k + 0.02, h(0.72), 0.86, h(1), 1, h(0.94)], [0, 0.05, 0.14, 0.8, k - 0.02, 1, k + 0.03, 0.5, k + 0.12, 1, 0.9, 1, 0.985, 0.15, 1, 0]],
    flip: [[0, h(0.15), 0.42, h(1.08), 0.55, h(1), 1, h(0.45)], [0, 0.1, 0.12, 1, 0.55, 1, 0.92, 0.8, 1, 0]],
    stairs: [[0, h(0), 0.28, h(0.08), 0.3, h(0.5), 0.55, h(0.55), 0.57, h(1), 1, h(1.03)], [0, 0.1, 0.1, 0.8, 0.27, 0.8, 0.3, 0.3, 0.38, 0.9, 0.54, 0.9, 0.57, 0.35, 0.66, 1, 0.97, 1, 1, 0]],
    croak: [[0, h(-0.55), 0.4, h(-0.5), 0.42, h(0.55), 0.9, h(1.02), 1, h(1)], [0, 0.4, 0.38, 0.7, 0.42, 0.4, 0.5, 1, 0.97, 1, 1, 0]],
    twice: [[0, h(0.1), 0.3, h(0.62), 0.32, h(0.2), 0.5, h(0.3), 0.88, h(1.06), 1, h(1)], [0, 0.2, 0.08, 0.8, 0.27, 0.8, 0.31, 0, 0.44, 0, 0.5, 0.9, 0.95, 1, 1, 0]],
  }[shape] as [number[], number[]];
  return unit(sing(sr, {
    d: shape === 'twice' || shape === 'croak' ? d * 1.4 : shape === 'stairs' ? d * 1.2 : d, f0, a,
    f: [scale(m.f1, size), scale(m.f2, size), 2950 * size, 3900 * size],
    bw: [90, 110, 170, 260], br: [0, 0.5 * breath, 0.2, 0.28 * breath, 0.9, 0.1, 1, 0], oq: press, tilt: 5200, jit: 0.02, drive: 1.6,
  }));
}
const scale = (c: Curve, k: number): Curve => (typeof c === 'number' ? c * k : c.map((v, i) => (i % 2 ? v * k : v)));

function stop(sr: number, tail: Mouth['tail'], size: number): Float32Array {
  if (tail === 'k') return unit(noise(sr, 0.034, [0, 1, 0.25, 0.7, 1, 0], [0, 2300 * size, 1, 1500 * size], 2.2));
  if (tail === 'p') return unit(mix(sr, [[unit(strike(sr, 0.05, [[520 * size, 1, 0.03], [980 * size, 0.6, 0.02]])), 0, 1], [unit(noise(sr, 0.02, [0, 1, 1, 0], 900, 0.8)), 0, 0.5]]));
  return unit(sing(sr, { d: 0.09, f0: [0, 300 * size, 1, 210 * size], a: [0, 0.8, 1, 0], f: [270 * size, 1100 * size, 2300 * size], tilt: 1800 }));
}

/** The ordinary one, with a pop of the cheeks in front if they were full. Returns when the throat shuts, too. */
function plain(sr: number, p: number, shape: Shape = nextShape(), size = between(1, 1.16)): { parts: Part[]; end: number; hi: number } {
  let i = Math.floor(rnd() * MOUTHS.length);
  if (i === lastMouth) i = (i + 1) % MOUTHS.length;
  lastMouth = i;
  // The big ones leap well over an octave.
  const m = MOUTHS[i]!, lo = (215 + 40 * p) * between(0.86, 1.12), hi = (440 + 520 * p) * between(0.88, 1.12), d = (0.115 + 0.085 * p) * between(0.8, 1.25);
  const b = 0.022 + 0.02 * p, t = b * 0.8 + 0.016, main = gulp(sr, d, lo, hi, m, size, 0.5 - 0.12 * p, between(0.6, 1.6), shape), end = t + main.length / sr;
  return { hi, end, parts: [
    [unit(noise(sr, b, [0, 0.3, 0.2, 1, 1, 0], [0, 500, 1, 1300], 1.2)), 0, 0.35 + 0.25 * p], [unit(noise(sr, 0.03, [0, 0, 0.5, 1, 1, 0], [0, 900, 1, 1900], 1.4)), b * 0.8, 0.3],
    [main, t, 1], [unit(strike(sr, 0.14, CHEST, 0.0015)), t + d * 0.1, 0.35 + 0.4 * p], [stop(sr, m.tail, 1.05), end + between(0.006, 0.02), 0.5]] };
}
type Part = [Float32Array, number, number];
type Buf = Float32Array;

/** Something shuts in the throat and the chest gives a jerk. This is what happens when nobody has saved anything up.
 *  No ring to it and nothing to remember, but all of it where a small loudspeaker can push air, so that it is felt. */
function small(sr: number): Buf {
  const f = between(215, 330), way = Math.floor(rnd() * 5), tick = (at: number, g = 0.6): Part => [unit(noise(sr, 0.018, [0, 1, 0.3, 0.6, 1, 0], between(1000, 2000), 1.6)), at, g];
  const k = between(0.92, 1.15), chest: Part = [unit(strike(sr, 0.12, [[228 * k, 0.5, 0.07], [415 * k, 1, 0.075], [640 * k, 0.75, 0.06], [905 * k, 0.4, 0.04]], 0.003)), 0.028, 0.7];
  const mouth = (d: number, up: number, br: number): Buf => unit(sing(sr, { d, f0: [0, f, 0.7, f * up, 1, f * up * 0.96], a: [0, 0.3, 0.2, 1, 0.85, 0.9, 1, 0], f: [[0, 380, 1, 520], [0, 1050, 1, 1300], 2300], tilt: 1900, oq: 0.5, br }));
  if (way === 0) return mix(sr, [tick(0), chest, [mouth(0.05, 1.1, 0.3), 0.02, 0.45]]);         // the throat
  if (way === 1) return mix(sr, [[mouth(0.075, 1.4, 0.1), 0, 1], chest, tick(0.075, 0.35)]);     // mouth shut
  if (way === 2) return mix(sr, [[unit(noise(sr, 0.05, [0, 0, 0.7, 1, 1, 0], [0, 800, 1, 1700], 2)), 0, 0.4], tick(0.048), chest, [mouth(0.05, 1.25, 0.2), 0.045, 0.6]]); // a sip of air
  if (way === 3) return mix(sr, [chest, [mouth(0.065, 0.78, 0.2), 0.012, 0.8]]);                 // stomach
  return mix(sr, [tick(0, 0.4), [mouth(0.085, 1.75, 0.05), 0.008, 0.9], chest]);                 // nearly a hic
}

/** The biggest there is: held until he stood quite still, and then all of it at once. What happens to so much air afterwards, nobody can say. */
export const HUGE = 7;
function huge(sr: number, n: number): Buf {
  const k = between(0.93, 1.08), d = between(0.24, 0.32), size = between(0.92, 1.02), m = MOUTHS[Math.floor(rnd() * MOUTHS.length)]!, up = gulp(sr, d, 185 * k, 1080 * k, m, size, 0.36, 1.2, n === 4 ? 'leap' : pick(['leap', 'crack', 'stairs'] as const)), e = 0.03 + up.length / sr;
  const hat = PLASTIC.map(([f, g, t]): [number, number, number] => [f * 0.7, g, t * 2.2]), all: Part[] = [
    [unit(noise(sr, 0.05, [0, 0.2, 0.2, 1, 1, 0], [0, 400, 1, 1500], 1.1)), 0, 0.4], [up, 0.03, 1], [unit(sing(sr, { d, f0: [0, 118 * k, 0.8, 330 * k, 1, 300 * k], a: [0, 0.3, 0.1, 1, 0.9, 1, 1, 0], f: [[0, 420, 1, 700], [0, 900, 1, 1300], 2400], oq: 0.35, tilt: 3600, drive: 2 })), 0.03, 0.6],
    [unit(strike(sr, 0.3, CHEST.map(([f, g, t]) => [f * 1.3, g, t * 1.8]), 0.001)), 0.03, 0.9], [unit(through(sr, mix(sr, [[up, 0, 1], [new Float32Array(9000), up.length / sr, 0]]), hat)), 0.03, 0.4], [stop(sr, m.tail, 0.85), e, 0.7]];
  const hic = (h: number, len = 0.1): Buf => gulp(sr, len, 260 * h, 640 * h, m, 1.1, 0.45, 1, 'leap');
  if (n === 0) [0.34, 0.74, 1.2].forEach((t, i) => all.push([unit(through(sr, up.slice(), [[500 - i * 70, 1, 0.03], [880 - i * 160, 0.8, 0.03]], 0.02)), e + t, 0.42 * 0.62 ** i]));           // over the roofs, and over the next ones
  if (n === 1) { const f = pick([466, 523, 554]); all.push([voice(sr, 1.0, [0, 1000, 0.07, f, 0.9, f * 1.01, 1, f * 1.1], [0, 520, 0.2, 780, 1, 700], [0, 1700, 0.2, 1220, 1, 1150], { vib: [5.7, 0.8], tilt: 4400, a: [0, 0, 0.05, 1, 0.8, 1, 1, 0] }), e + 0.01, 0.8], [speak('hik', [['m', 6, 11, 0.16]]), e + 1.22, 0.3]); } // a tenor, who is surprised himself
  if (n === 2) { let t = 0.2, g = 0.27; for (let i = 0; i < 8; i++) { all.push([hic(1.5 - i * 0.07, 0.09 - i * 0.006), e + t, 0.7 * 0.8 ** i]); t += g; g *= 0.74; } }                         // it falls down and bounces
  if (n === 3) all.push([voice(sr, 0.95, [0, 1120, 0.1, 1060, 1, 150], [0, 760, 1, 330], [0, 1800, 1, 700], { vib: [7, 0.5] }), e, 0.8], [unit(strike(sr, 0.14, CHEST.map(([f, g, t]) => [f * 1.5, g, t]))), e + 0.99, 0.8], [hic(0.8, 0.06), e + 1.24, 0.3]); // up, and all the way down
  if (n === 4) { const f = between(330, 370); [1, 1.5, 1.25, 2, 1.68, 2.52].forEach((h, i) => all.push([voice(sr, i === 5 ? 0.4 : 0.1, [0, f * h * 0.96, 0.2, f * h, 1, f * h * (i === 5 ? 0.8 : 1)], i % 2 ? 430 : 720, i % 2 ? 2000 : 1250), e + i * 0.105, 0.8])); }  // from one mountain to the next
  if (n === 5) all.push([unit(through(sr, sing(sr, { d: 0.95, f0: [0, 128, 0.1, 139, 0.9, 139, 1, 120], a: [0, 0, 0.08, 1, 0.85, 1, 1, 0], f: [440, 880, 1900], oq: 0.25, tilt: 4000, drive: 3 }), [[417, 1, 0.08], [695, 0.8, 0.06], [973, 0.5, 0.05]], 0.3)), e + 0.04, 0.75], [hic(1.6, 0.06), e + 1.18, 0.28]); // a ship leaves the harbour
  if (n === 6) { const r = up.slice().reverse(); all.push([r, e + 0.12, 0.5], [stop(sr, 'p', 0.8), e + 0.1 + r.length / sr, 0.5], [gulp(sr, 0.2, 300, 1500, MOUTHS[0]!, 1, 0.4, 1, 'leap'), e + 0.28 + r.length / sr, 1]); } // he gets it back. For a moment
  return mix(sr, all.map(([x, t, g]): Part => [x, t, t > e + 0.001 ? g * 1.4 : g]));
}

const far = (sr: number, x: Buf): Buf => unit(through(sr, x, [[520, 1, 0.02], [860, 0.8, 0.02], [1350, 0.4, 0.015]], 0.02));
const voice = (sr: number, d: number, f0: Curve, f1: Curve, f2: Curve, more = {}): Buf =>
  unit(sing(sr, { d, f0, a: [0, 0, 0.1, 1, 0.6, 0.8, 1, 0], f: [f1, f2, 2700], br: 0.05, tilt: 2700, jit: 0.02, ...more }));

/** How it starts is as much of the character as how it ends, so nearly every kind brings its own opening. */
function start(sr: number, lo: number, hi: number, d: number, mouth: number, size: number, shape: Shape, tail: Mouth['tail'] = 'k'): { parts: Part[]; end: number } {
  const k = between(0.93, 1.08), x = gulp(sr, d, lo * k, hi * k, MOUTHS[mouth]!, size, 0.45, 1, shape), end = 0.01 + x.length / sr;
  return { end, parts: [[x, 0.01, 1], [unit(strike(sr, 0.1, CHEST, 0.0015)), 0.02, 0.5], [stop(sr, tail, size), end + 0.008, 0.45]] };
}

/** What a long hold may turn into. Different animals, not different sizes of one. */
const KINDS = {
  /** The honest one. */
  plain: (sr) => mix(sr, plain(sr, 0.85).parts),
  /** All that air, through a hole the size of a pin. */
  squeak: (sr) => { const f = between(1250, 1700); return mix(sr, [[unit(noise(sr, 0.05, [0, 0, 0.8, 1, 1, 0], 700, 1)), 0, 0.3], [voice(sr, 0.13, [0, f * 0.62, 0.7, f, 1, f * 1.12], 1500, 2900, { oq: 0.75, tilt: 5000 }), 0.045, 1], [stop(sr, 'k', 1.3), 0.18, 0.2]]); },
  /** One, and then the one behind it, which was in a hurry. */
  double: (sr) => { const a = plain(sr, 0.45, 'leap'), b = plain(sr, 1, 'leap'), at = a.end + between(0.05, 0.09); return mix(sr, [...a.parts, ...b.parts.map(([x, t, g]): Part => [x, t + at, g])]); },
  /** Back down again at the last moment. */
  swallowed: (sr) => { const f = between(330, 400); return mix(sr, [[voice(sr, 0.16, [0, f, 0.3, f * 1.25, 1, f * 0.42], [0, 420, 1, 260], [0, 1000, 1, 700], { tilt: 1500 }), 0, 1],
    [voice(sr, 0.09, [0, 170, 0.6, 330, 1, 420], [0, 280, 1, 620], 1300, { oq: 0.8 }), 0.2, 0.75], [unit(strike(sr, 0.12, CHEST, 0.003)), 0.19, 0.8], [voice(sr, 0.24, [0, 250, 1, 205], 280, 1050, { tilt: 1300 }), 0.42, 0.3]]); },
  /** Out of the bottle. The cork goes first, and then a little sigh from the neck. */
  cork: (sr) => mix(sr, [[unit(strike(sr, 0.12, [[540, 1, 0.055], [1090, 0.5, 0.03], [1720, 0.25, 0.015]], 0.0008)), 0, 1], [unit(noise(sr, 0.02, [0, 1, 1, 0], 1400, 1)), 0, 0.4],
    [unit(noise(sr, 0.36, [0, 0, 0.1, 1, 0.5, 0.35, 1, 0], [0, 900, 1, 2200], 1.6)), 0.03, 0.3]]),
  /** Between the teeth: it leaves as a whistle. */
  whistle: (sr) => { const f = between(1150, 1500), n = Math.floor(sr * 0.46), w = new Float32Array(n); let ph = 0;
    for (let i = 0; i < n; i++) { const x = i / n; ph += (f * (0.62 + 0.75 * Math.sin(x * 2.5))) / sr; w[i] = Math.sin(6.28318 * ph) * Math.min(1, x * 20) * (1 - x) ** 0.6; }
    return mix(sr, [[unit(noise(sr, 0.07, [0, 0, 0.7, 1, 1, 0.2], [0, 2600, 1, 3600], 1.6)), 0, 0.5], [unit(w), 0.055, 1], [unit(noise(sr, 0.42, [0, 0.6, 0.1, 1, 1, 0], f * 1.6, 5)), 0.055, 0.2], [unit(strike(sr, 0.1, CHEST, 0.002)), 0.05, 0.4]]); },
  /** He wanted to say something about it. */
  words: (sr) => { const a = start(sr, 250, 390, 0.09, 1, 1.1, 'leap', 'p'), s = between(-1, 3); return mix(sr, [...a.parts, [pick([
    () => speak('hik', [['ho', 9 + s, 12 + s, 0.13], ['nø', 7 + s, 6 + s, 0.12], ['ho', 9 + s, 2 + s, 0.26]]), () => speak('hik', [['na', 4 + s, 4 + s, 0.1], ['na', 7 + s, 7 + s, 0.1], ['na', 11 + s, 5 + s, 0.3]]),
    () => speak('hik', [['hø', 2 + s, 2 + s, 0.17], ['jo', 5 + s, 5 + s, 0.09, 0.6], ['jo', 5 + s, -3 + s, 0.24]]), () => speak('hik', [['o', 12 + s, 12 + s, 0.09], ['ho', 3 + s, 4 + s, 0.12], ['o', 12 + s, 8 + s, 0.2]])])(), a.end + 0.05, 1]]); },
  /** It went up instead of out, and rattled about in the hat. */
  inhat: (sr) => { const x = mix(sr, plain(sr, 0.7).parts), hat = unit(through(sr, x, PLASTIC.map(([f, g, t]) => [f * 0.8, g, t * 1.4]))); return mix(sr, [[hat, 0, 1],
    ...[0.05, 0.13, 0.2, 0.25, 0.285].map((t, i): Part => [unit(strike(sr, 0.05, PLASTIC.map(([f, g, d]) => [f * (1 + i * 0.05), g, d * 0.5]))), x.length / sr + t - 0.05, 0.4 - i * 0.06])]); },
  /** As if there was nobody in there. */
  hollow: (sr) => { const f = between(150, 185), x = voice(sr, 0.2, [0, f, 0.8, f * 1.7, 1, f * 1.5], [0, 380, 1, 460], [0, 700, 1, 900], { br: 0.3, oq: 0.7 }), room = unit(through(sr, mix(sr, [[x, 0, 1], [new Float32Array(Math.floor(sr * 0.5)), 0.2, 0]]), [[262, 0.7, 0.3], [524, 1, 0.34], [790, 0.7, 0.26], [1050, 0.4, 0.2]]));
    return mix(sr, [[room, 0, 1], [x, 0, 0.35]]); },
  /** His voice cannot decide where to live. */
  yodel: (sr) => { const f = between(290, 340), g = f * pick([1.5, 1.68, 2]); return mix(sr, [...[f, g, f, g].map((h, i): Part => [voice(sr, i === 3 ? 0.24 : 0.085, [0, h * 0.97, 0.2, h, 1, h * (i === 3 ? 0.86 : 1)], i % 2 ? 420 : 700, i % 2 ? 2000 : 1200, { br: 0.02 }), i * 0.088, 1])]); },
  /** An enormous breath, a pause in which everybody waits, and then this. */
  tiny: (sr) => mix(sr, [[unit(noise(sr, 0.3, [0, 0, 0.8, 1, 1, 0], [0, 500, 1, 2300], 1.8)), 0, 0.5], [voice(sr, 0.04, [0, 620, 1, 900], 700, 2300), 0.52, 0.34], [stop(sr, 'k', 1.3), 0.56, 0.12]]),
  /** A frog he has not mentioned. */
  croak: (sr) => mix(sr, [[unit(creak(sr, 0.3, [0, 46, 0.6, 72, 1, 118], [0, 0, 0.1, 1, 0.8, 1, 1, 0], [[330, 1, 0.012], [620, 1, 0.012], [1150, 0.7, 0.01], [2300, 0.3, 0.006]], 0.06)), 0, 1], [stop(sr, 'p', 0.9), 0.3, 0.6]]),
  /** The machine did not start. It started. */
  stutter: (sr) => { const k = pick([3, 4, 5]), a = start(sr, 290, 560, 0.07, 2, 1.1, 'leap'), gap = between(0.085, 0.11); return mix(sr, [...Array.from({ length: k }, (_, i): Part => [mix(sr, [[unit(noise(sr, 0.03, [0, 0, 0.5, 1, 1, 0], 1300 + i * 120, 1.5)), 0, 0.5], [voice(sr, 0.035, [0, 260 + i * 25, 1, 330 + i * 30], 560, 1700), 0.018, 0.7]]), i * gap, 0.6 + i * 0.05]), ...a.parts.map(([x, t, g]): Part => [x, t + k * gap, g])]); },
  /** Everybody thought it was a sneeze. So did he. */
  sneeze: (sr) => { const a = start(sr, 380, 760, 0.06, 0, 1.05, 'flip'), ah = (f: number, d: number): Buf => voice(sr, d, [0, f, 1, f * 1.3], 720, 1300, { br: 0.35 }); return mix(sr, [[ah(290, 0.13), 0, 0.4], [ah(350, 0.16), 0.24, 0.55], ...a.parts.map(([x, t, g]): Part => [x, t + 0.5, g]), [unit(noise(sr, 0.14, [0, 1, 0.3, 0.5, 1, 0], [0, 4200, 1, 2600], 0.9)), 0.5 + a.end, 0.35]]); },
  /** Down the stairs, on its behind. */
  slide: (sr) => { const f = between(880, 1050); return mix(sr, [[unit(noise(sr, 0.03, [0, 1, 1, 0], 1500, 1.2)), 0, 0.4], [voice(sr, 0.85, [0, f * 0.8, 0.07, f, 0.2, f * 0.98, 1, f * 0.2], [0, 600, 1, 320], [0, 1900, 1, 700], { br: 0.05, vib: [6.5, 0.6] }), 0.015, 1], [unit(strike(sr, 0.12, CHEST, 0.002)), 0.86, 0.7]]); },
  /** Sucked in, not let out. */
  backwards: (sr) => { const x = mix(sr, plain(sr, 0.75, 'leap').parts).reverse(); for (let i = 0; i < 60; i++) x[i]! *= i / 60; return mix(sr, [[unit(x), 0, 1], [unit(strike(sr, 0.1, CHEST, 0.002)), x.length / sr - 0.02, 0.7]]); },
  /** Somebody else's door needs oil. */
  hinge: (sr) => mix(sr, [[unit(creak(sr, 0.26, [0, 90, 0.5, 260, 1, 620], [0, 0, 0.15, 0.7, 0.9, 1, 1, 0], [[640, 1, 0.02], [1180, 0.9, 0.02], [1900, 0.6, 0.015]], 0.08)), 0, 0.9], [voice(sr, 0.09, [0, 480, 1, 900], 600, 2100), 0.2, 0.7], [stop(sr, 'k', 1), 0.29, 0.5]]),
  /** Lips only. A horse would understand. */
  horse: (sr) => mix(sr, [[voice(sr, 0.4, [0, 230, 0.2, 290, 1, 170], [0, 420, 1, 360], [0, 1000, 1, 850], { tr: [between(21, 27), 0.97], br: 0.35 }), 0, 1], [unit(noise(sr, 0.36, [0, 0, 0.2, 1, 1, 0], 800, 0.9, 60)), 0.02, 0.3]]),

  // ---------- the street has an opinion
  /** It comes back from the end of the road, twice, and each time it is less sure. */
  echo: (sr) => { const f = between(300, 360), x = mix(sr, [[voice(sr, 0.09, [0, f * 0.95, 1, f], 700, 1200), 0, 0.9], [voice(sr, 0.17, [0, f * 1.95, 0.8, f * 2, 1, f * 1.8], 460, 1900), 0.1, 1], [stop(sr, 'k', 1), 0.275, 0.4]]), y = far(sr, x.slice()); return mix(sr, [[x, 0, 1], [y, 0.62, 0.36], [y, 1.22, 0.17]]); },
  /** A window: shh. And it is shut. */
  window: (sr) => { const a = plain(sr, 1, 'crack', 0.92); return mix(sr, [...a.parts, [unit(noise(sr, 0.42, [0, 0, 0.1, 1, 0.7, 0.8, 1, 0], [0, 2700, 1, 3200], 1.1)), a.end + 0.42, 0.24], [far(sr, strike(sr, 0.2, HOUSE.map(([f, g, d]) => [f * 1.7, g, d * 0.5]))), a.end + 1.0, 0.24]]); },
  /** A dog, some gardens away. */
  dog: (sr) => { const a = start(sr, 165, 390, 0.13, 1, 0.82, 'leap', 'p'), wof = (k: number): Buf => far(sr, sing(sr, { d: 0.12, f0: [0, 210 * k, 0.3, 390 * k, 1, 230 * k], a: [0, 0.3, 0.2, 1, 1, 0], f: [[0, 500, 0.4, 820, 1, 480], 1350, 2500], oq: 0.35, drive: 4, br: 0.2, jit: 0.05 })), k = between(0.85, 1.25);
    return mix(sr, [...a.parts, [wof(k), a.end + 0.5, 0.27], [wof(k * 1.04), a.end + 0.76, 0.3], ...(rnd() < 0.4 ? [[wof(k * 0.95), a.end + 1.4, 0.18] as Part] : [])]); },
  /** A cat, who was asleep. */
  cat: (sr) => { const a = start(sr, 480, 830, 0.12, 3, 1.35, 'flip', 'n'), f = between(520, 640); return mix(sr, [...a.parts, [far(sr, sing(sr, { d: 0.55, f0: [0, f * 0.8, 0.35, f * 1.25, 1, f * 0.7], a: [0, 0, 0.12, 0.7, 0.4, 1, 1, 0], f: [[0, 330, 0.4, 950, 1, 420], [0, 2300, 0.45, 1500, 1, 900], 3100], oq: 0.35, tilt: 5000 })), a.end + 0.5, 0.3]]); },
  /** One of the bicycles took it personally. */
  bell: (sr) => { const a = start(sr, 420, 900, 0.055, 0, 1.25, 'leap'), f = pick([1320, 1480, 1760]); const d = (at: number, g: number): Part => [unit(strike(sr, 0.7, [[f, 1, 0.7], [f * 1.004, 0.6, 0.5], [f * 2.76, 0.4, 0.2]])), at, g]; return mix(sr, [...a.parts, d(a.end + 0.38, 0.2), d(a.end + 0.5, 0.16)]); },

  // ---------- once in a long while
  /** It turned into a note, and he decided to stay on it. */
  opera: (sr) => { const a = start(sr, 230, 700, 0.1, 2, 0.95, 'leap', 'n'), f = pick([466, 494, 554]); return mix(sr, [...a.parts, [voice(sr, 1.25, [0, 700, 0.06, f, 0.85, f, 1, f * 1.06], [0, 480, 0.2, 760, 1, 720], [0, 1500, 0.2, 1200, 1, 1150], { vib: [5.6, 0.75], tilt: 4200, a: [0, 0, 0.05, 1, 0.8, 1, 1, 0] }), a.end + 0.02, 0.75]]); },
  /** Three windows have caught it. */
  street: (sr) => { const a = plain(sr, 1, 'twice'), o = (k: number): Buf => far(sr, gulp(sr, 0.13, 240 * k, 620 * k, pick(MOUTHS), k, 0.45, 1, 'leap')); return mix(sr, [...a.parts, [o(0.72), a.end + 0.45, 0.34], [o(1.5), a.end + 0.86, 0.26], [o(1), a.end + 1.1, 0.22]]); },
  /** Nothing. Nothing at all. And then, when it is quite safe: */
  late: (sr) => { const a = plain(sr, 0.35); return mix(sr, [[unit(noise(sr, 0.12, [0, 0, 0.3, 1, 1, 0], [0, 900, 1, 500], 1)), 0, 0.25], ...a.parts.map(([x, t, g]): Part => [x, t + 0.78, g * 0.55]), [speak('hik', [['m', 7, 3, 0.14]]), 1.15, 0.25]]); },
  /** A lorry reverses in it. Three polite beeps, for safety. */
  beeps: (sr) => { const a = start(sr, 130, 260, 0.2, 4, 0.8, 'croak', 'p'), n = Math.floor(sr * 0.13); const b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = Math.sin((6.28318 * 990 * i) / sr) * Math.min(1, i / 200, (n - i) / 400); return mix(sr, [...a.parts, ...[0.3, 0.56, 0.82].map((t): Part => [b, a.end + t, 0.16])]); },
  /** And somebody claps, once or twice, and is embarrassed. */
  applause: (sr) => { const a = start(sr, 260, 1150, 0.3, 0, 1.05, 'stairs'), clap = (): Buf => far(sr, noise(sr, 0.03, [0, 1, 0.3, 0.4, 1, 0], between(1000, 1500), 1.2)); return mix(sr, [...a.parts, ...[0.55, 0.76, 0.95, 1.2].map((t, i): Part => [clap(), a.end + t, 0.3 - i * 0.05])]); },
} satisfies Record<string, (sr: number) => Buf>;

export type Kind = keyof typeof KINDS;
export const RARE: readonly Kind[] = ['opera', 'street', 'late', 'beeps', 'applause'];
export const COMMON: readonly Kind[] = (Object.keys(KINDS) as Kind[]).filter((k) => !RARE.includes(k));

/** With '~' in front: from the other side of the street, upside down. 'small', 'mid', 'huge0' to 'huge6', 'slip', 'cone', 'itself' (the house's own), 'answer1' to 'answer6' (what she says to his) or one of the kinds. */
export function hiccup(sr: number, what: string): Float32Array {
  if (what[0] === '~') { over = true; try { return unit(through(sr, hiccup(sr, what.slice(1)), [[480, 1, 0.02], [900, 0.8, 0.02], [1500, 0.5, 0.015]], 0.08)); } finally { over = false; } }
  if (what === 'small') return small(sr);
  if (what.startsWith('huge')) return huge(sr, Number(what[4]));
  if (what === 'mid') return mix(sr, plain(sr, 0.35).parts);
  if (what === 'slip') { // between the lips: a leak that flutters, and then it goes round with him
    const l = between(0.13, 0.18), a = plain(sr, 0.5, 'croak');
    return mix(sr, [[voice(sr, l, [0, 340, 1, 470], 420, 1150, { a: [0, 0.2, 0.7, 1, 1, 0.3], br: 0.3, tr: [between(26, 34), 0.95] }), 0, 0.5], ...a.parts.map(([x, t, g]): Part => [x, t + l, g]),
      [voice(sr, 0.5, [0, 620, 1, 330], [0, 420, 1, 330], [0, 900, 1, 720], { tr: [between(6, 9), 0.85] }), l + a.end + 0.05, 0.28]]);
  }
  if (what === 'cone') return coneHic(sr);
  if (what === 'itself') return houseHic(sr);
  // She is close, and answers: a board, a door, a pane. All of her windows only now and then.
  const wood = (k: number, d = 1): Buf => unit(strike(sr, 0.4, HOUSE.map(([f, g, t]) => [f * k, g, t * d]), 0.003));
  if (what === 'answer1') return mix(sr, [[wood(1.1), 0, 1], [wood(1.35, 0.6), between(0.1, 0.18), 0.6]]);
  if (what === 'answer2') return unit(creak(sr, 0.4, [0, 80, 1, 28], [0, 0, 0.1, 1, 1, 0], HOUSE.map(([f, g]) => [f * 2.4, g, 0.04])));
  if (what === 'answer3') return mix(sr, [[wood(0.9), 0, 1], ...[0.2, 0.31, 0.38, 0.43].map((t, i): Part => [unit(strike(sr, 0.09, [[1500 + i * 210, 1, 0.05], [710, 0.5, 0.02]])), t, 0.4 - i * 0.06])]);
  if (what === 'answer4') return mix(sr, [[wood(1), 0, 1], ...Array.from({ length: 9 }, (_, i): Part => [unit(strike(sr, 0.09, [[pick([1870, 2240, 2610, 3150]), 1, 0.05], [710, 0.55, 0.02]])), 0.05 + i * 0.045 + i * i * 0.002, 0.45 * 0.85 ** i])]);
  if (what === 'answer5') return mix(sr, [[wood(0.95, 0.7), 0, 0.8], ...[0.16, 0.29, 0.39, 0.46, 0.5].map((t, i): Part => [unit(strike(sr, 0.16, [[940 + (i % 2) * 130, 1, 0.12], [2310, 0.3, 0.04]], 0.002)), t, 0.5 - i * 0.07])]); // the cups in the cupboard
  if (what === 'answer6') return mix(sr, [[unit(creak(sr, 0.3, [0, 30, 0.5, 62, 1, 40], [0, 0, 0.3, 1, 1, 0], HOUSE.map(([f, g]) => [f * 1.7, g, 0.04]), 0.3)), 0, 0.7], [wood(0.8), 0.3, 1], [unit(noise(sr, 0.2, [0, 0, 0.2, 1, 1, 0], [0, 900, 1, 500], 1)), 0.33, 0.25]]); // she sits down
  return KINDS[what as Kind](sr);
}

function houseHic(sr: number): Float32Array {
  // Same five parts, but the mouth is a front door and the throat is a staircase.
  const f = between(0.94, 1.06), parts: [Float32Array, number, number][] = [];
  parts.push([unit(noise(sr, 0.11, [0, 0, 0.7, 1, 1, 0], [0, 260, 1, 620], 2)), 0, 0.4]);
  parts.push([unit(sing(sr, {
    d: 0.23, f0: [0, 92 * f, 0.42, 128 * f, 0.44, 158 * f, 0.88, 232 * f, 1, 205 * f],
    a: [0, 0.1, 0.12, 0.9, 0.42, 1, 0.46, 0.5, 0.56, 1, 0.95, 1, 1, 0],
    f: [[0, 330, 1, 430], [0, 820, 1, 1180], 1650, 2300], bw: [70, 90, 120, 200], oq: 0.42, br: 0.08, tilt: 3800, jit: 0.02, drive: 2,
  })), 0.08, 1]);
  parts.push([unit(strike(sr, 0.45, HOUSE, 0.001)), 0.09, 0.6]);
  parts.push([unit(strike(sr, 0.4, HOUSE.map(([a, b, c]) => [a * 1.13, b, c * 0.8]), 0.0004)), 0.325, 0.95]); // the door slams on it
  parts.push([unit(noise(sr, 0.05, [0, 1, 1, 0], 1100, 1)), 0.325, 0.35]);
  let t = 0.37, gap = between(0.03, 0.036), a = 0.42;
  for (let i = 0; i < 13; i++) { // windows, each pane with its own pitch, slowing down as they settle
    const g = pick([1870, 2240, 2610, 3150]) * between(0.98, 1.02);
    parts.push([unit(strike(sr, 0.09, [[g, 1, 0.05], [g * 1.63, 0.5, 0.03], [710, 0.55, 0.02]])), t, a]);
    t += gap * between(0.75, 1.25); gap *= 1.09; a *= 0.86;
  }
  parts.push([unit(strike(sr, 0.12, [[610, 1, 0.05], [1320, 0.7, 0.04], [2050, 0.4, 0.03]])), t + 0.09, 0.26]); // letter box, last
  return mix(sr, parts);
}

function coneHic(sr: number): Float32Array {
  const f = between(0.92, 1.1), d = between(0.06, 0.08), m = rnd() < 0.5 ? MOUTHS[0]! : MOUTHS[1]!;
  return mix(sr, [
    [gulp(sr, d, 520 * f, 1240 * f, m, 1.5, 0.35, 0.7), 0, 0.8],
    [unit(sing(sr, { d, f0: [0, 505, 1, 1010], a: [0, 0.3, 0.5, 1, 1, 0], f: [1010, 2020, 3030], bw: [60, 80, 120], drive: 6, oq: 0.25 })), 0, 0.35],
    [unit(strike(sr, 0.1, PLASTIC.map(([a, b, c]) => [a * f, b, c]))), d + 0.004, 0.75],
    [unit(strike(sr, 0.06, PLASTIC.map(([a, b, c]) => [a * f * 1.12, b, c * 0.6]))), d + 0.075, 0.25],
  ]);
}
