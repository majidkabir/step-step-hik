// Everybody who can speak. Nobody says a word, so nothing needs translating: they have a pitch, a mouth and a rhythm.
import { between, creak, mix, noise, pick, rnd, sing, strike, through, unit, type Modes } from './dsp';

const SR = 44100;
type Buf = Float32Array;

/** One throat each. size: 1 is a grown-up's mouth, larger is a smaller mouth. base: where the voice rests, in Hz. */
interface Person { base: number; size: number; oq: number; tilt: number; br: number; jit: number; drive?: number }
const WHO = {
  hik: { base: 262, size: 1.2, oq: 0.52, tilt: 2300, br: 0.05, jit: 0.022 },      // mostly o, ø and m: he does not open his mouth more than he has to
  proper: { base: 293.7, size: 1.2, oq: 0.42, tilt: 4200, br: 0.008, jit: 0.001 }, // the same man, cured. a, e, i, and every syllable the same length
  house: { base: 185, size: 0.72, oq: 0.3, tilt: 3600, br: 0.02, jit: 0.008 },    // o, u and m, slowly, through wood
  preben: { base: 104, size: 0.86, oq: 0.4, tilt: 2300, br: 0.07, jit: 0.015 },    // ø and a, warm, never in a hurry
  jogger: { base: 370, size: 1.12, oq: 0.42, tilt: 4300, br: 0.05, jit: 0.008 }, // o, e, i, on the beat of her own feet
  cone: { base: 1175, size: 1.85, oq: 0.3, tilt: 6000, br: 0.03, jit: 0.01, drive: 4 }, // i and e, in threes
} satisfies Record<string, Person>;

const MOUTH: Record<string, [number, number]> = {
  a: [740, 1250], o: [470, 830], 'ø': [430, 1450], u: [320, 760], i: [290, 2250], e: [440, 1900], '3': [500, 1300],
  m: [270, 1050], n: [270, 1500], l: [340, 1200], b: [260, 800], d: [260, 1700], h: [500, 1400], j: [280, 2100], v: [300, 1000],
};
const LOUD: Record<string, number> = { m: 0.55, n: 0.5, l: 0.6, b: 0.05, d: 0.06, h: 0.05, j: 0.6, v: 0.45 };

/** [sounds, from semitone, to semitone, seconds, loudness] */
type Syl = [string, number, number, number, number?];

/** Joins syllables in one breath: the mouth slides from each shape to the next, as mouths do. */
export function speak(who: keyof typeof WHO, line: Syl[], more: { tr?: [number, number]; vib?: [number, number] } = {}): Buf {
  const p: Person = WHO[who], total = line.reduce((s, l) => s + l[3], 0), f0: number[] = [], a: number[] = [0, 0], f1: number[] = [], f2: number[] = [], br: number[] = [];
  let t = 0;
  for (const [text, from, to, d, loud = 1] of line) {
    const cs = [...text], hum = cs.every((c) => LOUD[c] !== undefined), soft = hum ? 0 : cs.filter((c) => LOUD[c] !== undefined).length, c0 = Math.min(0.045, d * 0.28), rest = d - soft * c0;
    f0.push(t / total, p.base * 2 ** (from / 12), (t + d * 0.9) / total, p.base * 2 ** (to / 12));
    for (const c of cs) {
      const isSoft = !hum && LOUD[c] !== undefined, len = isSoft ? c0 : rest / Math.max(1, cs.length - soft), [x, y] = MOUTH[c]!;
      for (const k of [0.3, 0.75]) {
        const at = (t + len * k) / total;
        a.push(at, (LOUD[c] ?? 1) * loud); f1.push(at, x * p.size); f2.push(at, y * p.size); br.push(at, c === 'h' ? 0.5 : p.br);
      }
      t += len;
    }
    a.push((t - 0.006) / total, 0.25 * loud); // syllables have edges
  }
  a.push(1, 0);
  return unit(sing(SR, { d: total, f0, a, f: [f1, f2, 2600 * p.size, 3600 * p.size], br, oq: p.oq, tilt: p.tilt, jit: p.jit, ...(p.drive ? { drive: p.drive } : {}), ...more }));
}
const M = (...p: [Buf, number, number][]): Buf => mix(SR, p);
const TIMBER: Modes = [[185, 0.12, 0.08], [370, 1, 0.1], [555, 1, 0.08], [742, 0.9, 0.06], [1130, 0.7, 0.05]]; // little below 300 Hz: a phone cannot say it
const HINGE: Modes = [[430, 1, 0.05], [780, 0.9, 0.05], [1240, 0.6, 0.04]];
/** She is a house: a board gives before she speaks, and the whole front room speaks with her. */
const house = (line: Syl[]): Buf => M(
  [unit(creak(SR, 0.16, [0, 40, 1, 75], [0, 0, 0.5, 1, 1, 0], HINGE)), 0, 0.3], [unit(through(SR, speak('house', line, { vib: [3.2, 0.1] }), TIMBER, 0.12)), 0.09, 1]);
/** One of the ways of saying it, a few semitones and 15 % away from the last time. */
const home = (ways: Syl[][]): Buf => {
  const k = between(-3, 1), end = between(-1.5, 0.5), s = between(0.85, 1.15), way = pick(ways);
  return house(way.map(([x, a, b, d, l], i): Syl => [x, a + k, b + k + (i === way.length - 1 ? end : 0), d * s, l ?? 1]));
};
const breath = (d: number, from: number, to: number, q = 1.5): Buf => unit(noise(SR, d, [0, 0, 0.4, 1, 1, 0], [0, from, 1, to], q));

/** Talking to himself. Limping: a long one, a short one. The end falls, or asks. */
function mumble(): Buf {
  const beat = pick([[0.2, 0.1, 0.24], [0.12, 0.1, 0.2, 0.26], [0.26, 0.11, 0.11, 0.2], [0.1, 0.1, 0.1, 0.28], [0.3, 0.34], [0.16, 0.09, 0.18, 0.09, 0.24]] as const);
  let st = between(1, 5);
  return speak('hik', beat.map((d, i): Syl => {
    const last = i === beat.length - 1, from = st, ask = last && rnd() < 0.35;
    st += ask ? 5 : between(-3, 0.6);
    return [pick(last ? ['mo', 'nø', 'hum', 'jo', 'lu'] : ['mo', 'b3', 'n3', 'lø', 'm', 'vu', 'd3', 'bø']), from, st, d * between(0.9, 1.1), i % 2 ? 0.6 : 1];
  }));
}

export const VOICES = {
  // Hik, 200 to 440 Hz
  mumble,
  grunt: () => speak('hik', [['3n', between(-5, -3), -6, 0.085]]),
  ohq: () => speak('hik', [['o', between(-1, 1), between(5, 8), between(0.12, 0.16)]]),
  proud: () => pick([
    () => speak('hik', [['m', 0, 0, 0.09, 0.7], ['hø', 7, 5, 0.24]]), () => speak('hik', [['mm', 2, 7, 0.13], ['m', 9, 4, 0.2]]), () => speak('hik', [['h3', 4, 5, 0.09], ['h3', 4, 5, 0.09], ['ho', 7, 2, 0.2]])])(),
  // The rhythm of "sorry I'm late" and of nothing else: LONG short short LOOONG. He has three ways of putting it.
  sorry: () => {
    const s = between(0.88, 1.14), k = between(-1.5, 2);
    const [a, b, c, d] = pick([[[5, 4], [2, 1], [0, 0], [3, -6]], [[0, 1], [3, 3], [3, 4], [7, -2]], [[7, 6], [5, 5], [2, 2], [-1, 3]]] as const); // sighs it, pleads, asks
    const e = pick(['løe', 'le', 'lø'] as const);
    return speak('hik', [['ho', a[0] + k, a[1] + k, 0.21 * s], ['l3', b[0] + k, b[1] + k, 0.11 * s, 0.6], ['3m', c[0] + k, c[1] + k, 0.12 * s, 0.6], [e, d[0] + k, d[1] + k, 0.4 * s, 0.9]]);
  },
  sigh: () => pick([() => speak('hik', [['hø', 5, -6, 0.5]]), () => speak('hik', [['ha', 2, 0, 0.18], ['m', -2, -5, 0.3]]), () => M([breath(0.4, 1300, 600), 0, 1], [speak('hik', [['u', -2, -4, 0.2, 0.6]]), 0.3, 0.3])])(),
  hiksnore: () => M([speak('hik', [['3', -9, -6, 0.5]], { tr: [24, 0.9] }), 0, 1], [breath(0.5, 1500, 900, 5), 0.85, 0.25], [speak('hik', [['u', 9, 7, 0.4, 0.5]]), 0.9, 0.12]),
  proper: () => speak('proper', [['da', 0, 0, 0.17, 0.5], ['me', 2, 2, 0.17, 1.2], ['di', 4, 4, 0.17, 1.4]]), // D, E, F sharp, exactly
  // The house, 110 to 290 Hz: always under Hik. Three ways of saying each thing, and never at quite the same height or speed.
  hHmm: () => home([[['m', -1, -3, 0.25], ['um', -3, 0, 0.38]], [['um', 2, -2, 0.55]], [['m', -4, -4, 0.16], ['m', -4, -4, 0.16], ['om', -1, -4, 0.4]]]),
  hWorry: () => home([[['o', 0, 3, 0.2], ['um', 4, -1, 0.5]], [['ho', 5, 2, 0.24], ['ho', 4, 0, 0.24], ['um', 2, -2, 0.34]], [['om', -2, 5, 0.62]]]),
  hQ: () => home([[['m', -1, 0, 0.26], ['o', 0, 6, 0.3]], [['ho', 3, 6, 0.42]], [['m', 2, 2, 0.13], ['m', 2, 2, 0.13], ['ho', 0, 6, 0.3]]]),
  hYes: () => home([[['m', 2, 0, 0.2], ['mo', 0, 0, 0.42]], [['mo', 5, 2, 0.24], ['m', 0, -2, 0.36]], [['ho', 4, -3, 0.5]]]),
  hSigh: () => home([[['ho', 3, 0, 0.45], ['um', 0, -2, 0.5, 0.7]], [['m', 0, 2, 0.3, 0.7], ['ho', 5, -4, 0.7]], [['hu', 2, -5, 0.8]]]),
  hOh: () => home([[['o', -4, 0, 0.28]], [['ho', 4, 3, 0.2]], [['o', 2, -3, 0.34]]]),
  hDizzy: () => house([['o', between(-3, 0), 5, 0.17], ['o', 5, -3, 0.17], ['o', -2, 4, 0.18], ['um', 3, -5, 0.36]]), // still going round
  hEvening: () => home([[['ho', 0, 0, 0.16], ['mo', 5, 4, 0.22], ['m', 2, -2, 0.34]], [['mu', -2, -1, 0.15], ['ho', 3, 5, 0.26], ['mo', 3, -2, 0.3]], [['m', 0, 0, 0.14], ['mo', 4, 2, 0.2], ['um', 0, -4, 0.36]]]),
  // Preben, 75 to 165 Hz, with enough mouth on top for a telephone
  presleep: () => M([speak('preben', [['3', -5, -3, 0.7]], { tr: [17, 0.75] }), 0, 1], [breath(0.55, 1300, 700, 2.5), 0.95, 0.4], [unit(strike(SR, 0.05, [[620, 1, 0.025], [1240, 0.3, 0.012]], 0.002)), 0.97, 0.3]),
  preben: () => M([speak('preben', [['m', 0, 8, 0.24]]), 0, 1], [speak('preben', [['nø', 5, 3, 0.2], ['ha', 7, 6, 0.13], ['ja', 5, -2, 0.34]]), 0.36, 1]),
  // The jogger, 360 to 560 Hz: two notes, on her own feet, and she is gone
  morning: () => { const k = between(-0.5, 0.8); return M([speak('jogger', [['mo', 0 + k, 2 + k, 0.15], ['no', 3 + k, 3 + k, 0.05, 0.6], ['nin', 7 + k, 4 + k, 0.24]]), 0, 1], [breath(0.09, 1500, 1900), 0.52, 0.2], [breath(0.09, 1300, 900), 0.7, 0.2]); },
  // The cones, 1100 to 1900 Hz: three of them, never quite together. D, F sharp, A.
  cones: () => { const l = pick<Syl[]>([[['hi', 0, 0, 0.08], ['hi', 0, 0, 0.08], ['i', 1, 0, 0.16]], [['e', -1, 0, 0.1], ['i', 2, 0, 0.2]], [['ji', 0, 2, 0.14]]]);
    return M(...[0, 4, 7].map((s, i): [Buf, number, number] => [speak('cone', l.map(([x, a, b, d]) => [x, a + s, b + s, d])), i * between(0.015, 0.05), 1 - i * 0.15])); },
  // A cone on a hat meets a cone on a hat. The new one says it first, the others answer, each from where it sits
  hat1: () => greet([[4, 0], [0, 0.17]]), hat2: () => greet([[7, 0], [4, 0.15], [0, 0.23]]), hat3: () => greet([[12, 0], [7, 0.13], [4, 0.2], [0, 0.26]]),
  hatBye: () => speak('cone', [['i', 9, 8, 0.09], ['e', 7, 5, 0.12], ['i', 4, -12, between(0.38, 0.5), 0.8]], { vib: [9, 0.5] }), // on its way
  // His feet have gone without him
  whoa: () => { const k = between(-1, 2); return speak('hik', pick<Syl[]>([[['vu', 3 + k, 8 + k, 0.13], ['o', 8 + k, 1 + k, 0.2]], [['o', 5 + k, 6 + k, 0.08], ['o', 6 + k, 7 + k, 0.08], ['o', 8 + k, 2 + k, 0.17]], [['hø', 9 + k, 2 + k, 0.2]]])); },
} satisfies Record<string, () => Buf>;
function greet(who: [semis: number, at: number][]): Buf {
  const way = pick<Syl[]>([[['hi', 0, 0, 0.12]], [['h3', -3, -3, 0.07], ['i', 2, 0, 0.12]], [['ji', -2, 2, 0.13]]]);
  return M(...who.map(([s, t], i): [Buf, number, number] => [speak('cone', way.map(([x, a, b, d]): Syl => [x, a + s, b + s + (i ? -1 : 2), d])), t * between(0.9, 1.15), i ? 0.75 : 1]));
}
