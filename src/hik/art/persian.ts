// The same hand, the same marker, in Persian. Loaded only when somebody reads Persian (loadPersian in lettering.ts).
// The pen starts at the right. Every letter begins where the last one ended, on the line at y 0, and a joined word is ONE stroke;
// strokes that lean on it and the dots come after the word, as people write. Points as in glyphs.ts: "x,y", y up, "!" is a corner.
import { hash } from './pen';

type Kind = 'a1' | 'a2' | 'a3' | 'b1' | 'b2' | 'b3' | 'h' | 'ye' | 'gaf' | 'madda' | ''; // dots above and below, hamza, the small ye of a silent he, second bar, hat
/** body, strokes that are added, where the dots go (x, y) */
type Form = readonly [body: string, more?: string, dx?: number, dy?: number];
type Four = { o?: Form; i?: Form; m?: Form; f?: Form }; // alone, first, in the middle, last

const TEETH = '0,30 0,10 -9,0.5 -19,7 -22,27! -24,9 -32,0.5 -42,7 -45,30!', BOWL = (x: number): string => [[1, 4], [-7, -18], [-27, -30], [-49, -22], [-58, -2], [-56, 21]].map(([a, b]) => `${x + a!},${b}`).join(' ');
const shift = (s: string, d: number): string => s.replace(/(-?\d+(?:\.\d+)?),/g, (_, x: string) => `${Number(x) + d},`);
const LOOP = '-26,33 -10,28 -7,12 -20,1 -54,0', BEH: Four = {
  o: ['1,29 2,13 -7,3 -40,-2 -76,1 -87,13 -85,30', '', -42, 0], i: ['0,31 1,10 -7,1 -28,0', '', -2, 0], m: ['0,0 -10,1 -16,31! -18,7 -25,0 -38,0', '', -16, 0], f: ['0,0 -14,0 -48,-3 -78,1 -88,13 -86,29', '', -44, 0],
}, NOON: Four = { ...BEH, o: [`0,29 ${BOWL(0)}`, '', -28, -32], f: [`0,0 -8,3 -13,27! ${BOWL(-13)}`, '', -41, -32] },
YE: Four = { ...BEH, o: ['3,22 -7,34 -22,28 -21,14 -6,3 1,-11 -9,-27 -36,-32 -62,-22 -69,-1 -64,15'], f: ['0,0 -16,3 -26,-3 -19,-12 -8,-18 -7,-29 -21,-38 -47,-37 -68,-24 -74,-3 -69,12'] },
JIM: Four = {
  o: ['-38,22 -27,32 -10,26 11,25! -14,15 -34,-3 -41,-25 -29,-43 -7,-48 14,-40', '', -9, 4], i: ['-34,22 -24,32 -8,27 11,26! -8,13 -24,1 -46,0', '', -11, 0],
  m: ['0,0 -52,0', '-44,24 -34,33 -20,20 -3,1', -25, 0], f: ['0,0 -10,1 -30,-6 -44,-26 -37,-47 -15,-55 9,-47', '-46,25 -36,34 -22,20 -6,2', -14, -4],
}, DAL: Four = { o: ['-21,46 -6,31 2,14 -4,2 -20,-1 -38,2', '', -14, 14], f: ['0,0 -13,1 -17,14 -28,47! -16,20 -16,4 -28,-1 -50,1', '', -26, 15] },
RE: Four = { o: ['0,29 3,8 -5,-15 -29,-30', '', 0, -2], f: ['0,0 -8,3 -13,24! -12,3 -19,-17 -40,-31', '', -13, -5] },
SIN: Four = { o: [`${TEETH} ${BOWL(-46)}`, '', -24, 0], i: [`${TEETH} -47,9 -54,0 -74,0`, '', -23, 0], m: [`0,0 -9,1 -15,27! ${shift(TEETH.slice(5), -16)} -63,9 -70,0 -90,0`, '', -38, 0], f: [`0,0 -9,1 -15,27! ${shift(TEETH.slice(5), -16)} ${BOWL(-62)}`, '', -39, 0] },
SAD: Four = {
  o: [`-44,3 -34,20 ${shift(LOOP, 10)} -50,28! ${BOWL(-51)}`, '', -18, 3], i: [`-44,3 -34,20 ${shift(LOOP, 10)} -51,26! -54,6 -62,0 -80,0`, '', -18, 3],
  m: [`0,0 -30,0 -55,3 -44,20 ${LOOP} -61,26! -64,6 -72,0 -88,0`, '', -28, 3], f: [`0,0 -30,0 -55,3 -44,20 ${LOOP} -60,28! ${BOWL(-61)}`, '', -28, 3],
}, TA: Four = {
  o: [`-44,3 -34,20 ${shift(LOOP, 10)} -58,1`, '-39,80 -41,40 -42,3', -10, 3], i: [`-44,3 -34,20 ${shift(LOOP, 10)} -64,0`, '-39,80 -41,40 -42,3', -10, 3],
  m: [`0,0 -30,0 -55,3 -44,20 ${LOOP} -74,0`, '-49,80 -51,40 -52,3', -20, 3], f: [`0,0 -30,0 -55,3 -44,20 ${LOOP} -68,1`, '-49,80 -51,40 -52,3', -20, 3],
}, AIN: Four = {
  o: ['5,30 -7,38 -22,31 -20,18 -3,13! -25,4 -39,-14 -37,-36 -17,-48 10,-41', '', -8, 8], i: ['5,28 -7,37 -22,30 -20,16 -2,10! -18,3 -34,0 -50,0', '', -8, 7],
  m: ['0,0 -13,3 -35,31! -18,34 2,33! -17,10 -30,0 -48,0', '', -17, 5], f: ['0,0 -13,3 -35,31! -18,34 2,33! -19,11 -37,-9 -41,-31 -25,-47 2,-42', '', -17, 5],
}, FE: Four = {
  o: ['1,14 -12,9 -25,16 -22,32 -8,38 4,28 1,8 -14,0 -50,-3 -80,1 -91,13 -89,29', '', -9, 8], i: ['1,13 -12,8 -25,15 -22,31 -8,37 4,27 1,7 -11,0 -38,0', '', -9, 7],
  m: ['0,0 -14,1 -29,14 -25,30 -11,35 1,25 -5,7 -19,0 -44,0', '', -13, 5], f: ['0,0 -14,1 -29,14 -25,30 -11,35 1,25 -5,7 -22,0 -58,-3 -88,1 -99,13 -97,29', '', -13, 5],
}, QAF: Four = { ...FE, o: [`1,12 -12,8 -25,15 -22,31 -8,37 4,27 ${BOWL(3)}`, '', -9, 7], f: [`0,0 -14,1 -29,14 -25,30 -11,35 1,25 ${BOWL(-1)}`, '', -13, 5] },
KAF: Four = {
  o: ['11,75 -18,53! -5,27 -4,8 -15,0 -50,-3 -80,1 -91,13 -89,30', '', 0, 0], i: ['11,75 -18,53! -5,27 -4,8 -13,0 -36,0', '', 0, 0],
  m: ['0,0 -9,1 -15,13 -31,53! -18,15 -23,2 -32,0 -48,0', '3,78 -31,53', -13, 0], f: ['0,0 -9,1 -15,13 -31,53! -18,16 -27,1 -56,-3 -86,1 -97,13 -95,30', '3,78 -31,53', -13, 0],
}, LAM: Four = {
  o: [`0,81 1,30 ${BOWL(0)}`], i: ['0,81 1,30 0,8 -8,0 -26,0'], m: ['0,0 -11,2 -15,18 -16,81! -18,20 -23,3 -31,0 -42,0'], f: [`0,0 -11,2 -15,18 -16,81! ${BOWL(-17)}`],
}, MIM: Four = {
  o: ['-22,4 -17,24 -3,31 10,21 8,5 -6,-1 -22,0 -32,-13 -34,-44'], i: ['-25,5 -19,25 -5,32 9,22 6,5 -8,0 -26,1 -46,0'],
  m: ['0,0 -18,-1 -33,9 -30,23 -17,29 -5,23 -3,9 -13,0 -30,0 -50,0'], f: ['0,0 -16,0 -31,9 -29,24 -16,30 -4,23 -3,9 -14,-1 -28,-3 -37,-16 -39,-46'],
}, VAV: Four = { o: ['3,8 -11,6 -24,14 -22,30 -8,37 4,27 4,6 -8,-15 -36,-27', '', -9, 7], f: ['0,0 -14,2 -29,14 -25,30 -11,35 1,25 0,5 -12,-15 -40,-27', '', -13, 5] },
HE: Four = {
  o: ['-16,43 1,28 7,11 -5,-1 -22,0 -30,13 -23,27 -8,35', '', -10, 13], i: ['-44,46 -17,49 10,33 9,8 -9,-1 -32,2 -42,17 -33,32 -17,26 -17,8 -33,0 -60,0'],
  m: ['0,0 -14,2 -36,18 -34,37 -16,41 -4,26 -21,2 -38,-14 -32,-35 -13,-35 -5,-17 -23,-1 -54,0'], f: ['0,0 -9,2 -13,14 -16,43! -36,28 -42,10 -31,-1 -17,5 -14,20', '', -24, 12],
}, ALEF: Four = { o: ['2,80 0,44 2,0', '', 0, 58], f: ['0,0 -11,2 -15,18 -16,80', '', -15, 58] },
LA: Four = { o: ['0,81 1,28 -5,5 -19,0 -32,12 -45,79', '', -48, 56], f: ['0,0 -11,2 -15,18 -16,81! -18,20 -25,4 -37,0 -49,12 -62,79', '', -66, 56] },
HAMZE: Four = { o: ['4,29 -8,37 -21,29 -18,17 0,14! -26,3'] };

/** Letter: shape, what is added, and whether it holds on to the next one. */
const LETTERS: Record<string, readonly [Four, Kind, boolean?]> = {
  'ا': [ALEF, '', true], 'آ': [ALEF, 'madda', true], 'أ': [ALEF, 'h', true], 'ب': [BEH, 'b1'], 'پ': [BEH, 'b3'], 'ت': [BEH, 'a2'], 'ث': [BEH, 'a3'], 'ج': [JIM, 'b1'], 'چ': [JIM, 'b3'], 'ح': [JIM, ''], 'خ': [JIM, 'a1'],
  'د': [DAL, '', true], 'ذ': [DAL, 'a1', true], 'ر': [RE, '', true], 'ز': [RE, 'a1', true], 'ژ': [RE, 'a3', true], 'س': [SIN, ''], 'ش': [SIN, 'a3'], 'ص': [SAD, ''], 'ض': [SAD, 'a1'], 'ط': [TA, ''], 'ظ': [TA, 'a1'],
  'ع': [AIN, ''], 'غ': [AIN, 'a1'], 'ف': [FE, 'a1'], 'ق': [QAF, 'a2'], 'ک': [KAF, ''], 'گ': [KAF, 'gaf'], 'ل': [LAM, ''], 'م': [MIM, ''], 'ن': [NOON, 'a1'], 'و': [VAV, '', true], 'ؤ': [VAV, 'h', true], 'ه': [HE, ''], 'ۀ': [HE, 'ye', true], 'ی': [YE, 'b2'], 'ئ': [YE, 'h'],
  'ء': [HAMZE, '', true], 'ﻻ': [LA, '', true], 'ﻵ': [LA, 'madda', true],
};
const SAME: Record<string, string> = { 'ك': 'ک', 'ي': 'ی', 'ى': 'ی', 'ة': 'ۀ', 'إ': 'ا', 'ٱ': 'ا', 'ە': 'ه', 'ھ': 'ه' };
/** Above and below a letter, never in the line itself. */
const MARKS: Record<string, string> = { '\u064e': '-8,0 10,7', '\u0650': '-8,0 10,7', '\u064f': '-9,-2 2,4 8,12 1,18 -4,11 6,6', '\u0652': '0,0 -7,7 0,14 7,7 1,0', '\u0651': '12,14 9,2 3,1 0,11! -2,2 -8,1 -11,12', '\u064b': '-8,0 10,7|-8,11 10,18', '\u0654': '6,16 -2,21 -9,15 -5,8 4,8! -10,1' };
const LOW = '\u0650';

/** Digits and signs that stand by themselves, from left to right, and go to glyph() with the others. */
export const SIGNS: Record<string, string> = {
  '۰': '18,43 6,32 14,18 30,24 28,38 17,43', '۱': '4,72! 14,44 15,0', '۲': '4,72! 13,44 14,0|8,58 16,46 30,48 36,70', '۳': '4,72! 13,44 14,0|8,58 15,47 24,52 26,68! 28,52 37,47 46,70',
  '۴': '4,72! 13,44 14,0|46,70 33,72 22,60 14,40! 30,33 46,37', '۵': '27,74 13,50 4,24 10,3 23,5 28,20! 33,5 46,3 52,24 43,50 25,74', '۶': '40,68 22,72 8,58 14,42 38,40! 22,24 10,-1', '۷': '3,72 14,40 23,1! 32,38 46,74', '۸': '3,0 15,34 25,73! 33,36 46,-1', '۹': '34,42 18,36 6,48 12,68 28,71 36,54! 37,24 42,-1',
  '،': '7,4 11,5|6,5 9,16 17,23', '؛': '7,34 11,35|6,35 9,46 17,53|8,3 12,6', '؟': '35,60 22,79 5,68 9,50 22,40 23,26|20,2 24,5', '٫': '15,14 10,0 2,-12', '٬': '10,82 7,63', '٪': '4,4 38,76|10,66 14,70|29,8 33,12', '«': '24,48 7,32! 26,14|45,50 28,33! 46,15', '»': '5,48 24,33! 6,14|26,50 44,33! 27,15',
};

/** What the drawings say, where English and Danish both say hik. A snore takes turns. The street sign is spelt wrong, as in the other languages. */
export const SAYS: Record<string, readonly string[]> = { hik: ['هیک'], HIK: ['هیــک'], KIH: ['کیـه'], z: ['خُر', 'پُف'], ha: ['هه'], H: ['هـ'], BIN: ['سطل'], BOO: ['پخ'], '?': ['؟'], Hickvej: ['کوچه هیچ'] };

export interface Stroke { p: number[]; dot: boolean; len: number }
export interface Piece { body: Stroke[]; right: Float32Array; left: Float32Array; w: number; end?: number } // everything that hangs together. x 0 is its right edge, it goes to -w. right, left: how far it reaches at each height
const BANDS = 32, LOWEST = -72, BAND = 6; // heights in steps of 6, from under the lowest tail to over the hat of an alef

export const isPersian = (c: string): boolean => c in LETTERS || c in SAME || c in MARKS;
const clean = (word: string): string => [...word].map((c) => SAME[c] ?? c).join('').replace(/لا/g, 'ﻻ').replace(/لآ/g, 'ﻵ');

function points(spec: string, dx: number, wild: number, seed: number): number[][] { // wild: three hands of the same letter differ by so much
  return spec.split(' ').map((t, i) => { const c = t.endsWith('!'), [x, y] = (c ? t.slice(0, -1) : t).split(',').map(Number) as [number, number], on = y === 0; return [x + dx + (on ? 0 : (hash(seed, i, 1) - 0.5) * wild), y + (on ? 0 : (hash(seed, i, 2) - 0.5) * wild), c ? 1 : 0]; });
}
/** A curve through the points in small even steps, y down, as the pen wants it. */
function curve(q: number[][]): Stroke {
  const p: number[] = [], n = q.length, at = (i: number): number[] => q[i < 0 ? 0 : i >= n ? n - 1 : i]!; let len = 0;
  for (let i = 0; i < n - 1; i++) {
    const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2), l = Math.hypot(c[0]! - b[0]!, c[1]! - b[1]!), k = Math.max(2, Math.round(l / 3.6)); len += l;
    // the parts of a letter are of very different lengths, so the bends are measured along the way (centripetal), or small loops would get kinks
    const g = (u: number[], v: number[]): number => Math.max(1e-3, Math.sqrt(Math.hypot(v[0]! - u[0]!, v[1]! - u[1]!))), t1 = g(a, b), t2 = g(b, c), t3 = g(c, d);
    const tan = (j: 0 | 1): [number, number] => [a === b ? c[j]! - b[j]! : t2 * ((b[j]! - a[j]!) / t1 - (c[j]! - a[j]!) / (t1 + t2) + (c[j]! - b[j]!) / t2), d === c ? c[j]! - b[j]! : t2 * ((c[j]! - b[j]!) / t2 - (d[j]! - b[j]!) / (t2 + t3) + (d[j]! - c[j]!) / t3)], [mx0, mx1] = tan(0), [my0, my1] = tan(1);
    for (let j = 0; j < k; j++) { const t = j / k, u = t * t, v = u * t, h0 = 2 * v - 3 * u + 1, h1 = v - 2 * u + t, h2 = 3 * u - 2 * v, h3 = v - u; p.push(h0 * b[0]! + h1 * mx0 + h2 * c[0]! + h3 * mx1, -(h0 * b[1]! + h1 * my0 + h2 * c[1]! + h3 * my1)); }
  }
  p.push(at(n - 1)[0]!, -at(n - 1)[1]!); return { p, dot: false, len };
}
const dot = (x: number, y: number): Stroke => ({ p: [x - 1.5, -y + 1, x + 1.5, -y - 1], dot: true, len: 14 });

/** The dots of a letter. They need room for the pen, so a fat one puts them further apart. */
function added(kind: Kind, x: number, y: number, weight: number, seed: number): Stroke[] {
  const r = weight * 66 + 0.8, d = r + 2.6 + weight * 9, j = (n: number): number => (hash(seed, n, 5) - 0.5) * 4, up = 32 + y + r + weight * 60 + 5, dn = y - r - weight * 60 - 5;
  switch (kind) {
    case 'a1': return [dot(x + j(1), up + 1)]; case 'b1': return [dot(x + j(1), dn - 1)];
    case 'a2': return [dot(x + d, up + 1 + j(1)), dot(x - d, up + j(2))]; case 'b2': return [dot(x + d, dn + j(1)), dot(x - d, dn - 1 + j(2))];
    case 'a3': return [dot(x + d, up + j(1)), dot(x - d, up + j(2)), dot(x + j(3), up + d * 1.75)]; case 'b3': return [dot(x + d, dn + j(1)), dot(x - d, dn + j(2)), dot(x + j(3), dn - d * 1.75)];
    case 'h': return [curve(points(MARKS['\u0654']!, x, 0, 0).map(([a, b, c]) => [a!, b! + up - 8, c!]))];
    case 'ye': return [curve(points(MARKS['\u0654']!, x, 0, 0).map(([a, b, c]) => [a!, b! + up - 8, c!]))];
    case 'gaf': return [curve(points('12,97 -17,75', x, 0, 0))];
    case 'madda': return [curve(points('15,103 5,96 -5,101 -15,95', x, 0, 0))];
    default: return [];
  }
}

/** Splits a word where the pen is lifted: after ا د ذ ر ز ژ و, and at a half space. */
export function pieces(word: string): string[] {
  const out: string[] = []; let cur = '';
  for (const c of clean(word)) {
    if (c === '\u200c' || c === '\u200d') { if (cur) out.push(cur); cur = ''; continue; }
    if (c in MARKS) { if (cur) cur += c; else if (out.length) out[out.length - 1] += c; continue; }
    cur += c; if (LETTERS[c]?.[2]) { out.push(cur); cur = ''; }
  }
  if (cur) out.push(cur); return out;
}
/** ـ makes a word longer, as in a shout: each one is this long. */
const KASHIDE = 30;
/** After a ر whose neighbour hangs below the line too: a shorter tail, or there would be a hole in the word. */
export const SHORT = '′';
const kept = new Map<string, Piece>();
export type Place = keyof Four;
export function piece(text: string, weight: number, one?: { form: Place; version: number; near?: readonly [number, number] }): Piece { // one: a single letter with its joints left open, for the font; near: its dots so far aside, because a neighbour has some too
  const key = text + weight.toFixed(3) + (one ? one.form + one.version + (one.near ?? '') : ''), short = text.endsWith(SHORT), have = kept.get(key); if (have) return have; if (kept.size > 900) kept.clear();
  const wide = 1 + Math.max(0, weight - 0.13) * 2.1, chars = [...text].filter((c) => !(c in MARKS) && c !== SHORT), body: number[][] = [], after: Stroke[] = []; let at = 0, n = -1; const spots: [number, number][] = [], groups: Dots[] = [];
  chars.forEach((c, i) => {
    if (c === 'ـ') { body.push([at, 0, 0]); at -= KASHIDE; body.push([at, 0, 0]); spots.push([at, 0]); return; }
    const L = LETTERS[c]; if (!L) { spots.push([at, 0]); return; } const [four, kind] = L, first = one ? 'io'.includes(one.form) : i === 0, last = one ? 'fo'.includes(one.form) : i === chars.length - 1, form = (four[first ? (last ? 'o' : 'i') : last ? 'f' : 'm'] ?? four.f ?? four.o)!, seed = c.codePointAt(0)! * 7 + (one ? one.version : hash(c.codePointAt(0)!, i, chars.length) * 3 | 0);
    const q = points(form[0], at, 2, seed); if (weight > 0.14 && four === HE) for (const t of q) { t[0] = at + (t[0]! - at) * 1.14; t[1]! *= 1.14; } // a fat pen would fill its eyes
    if (short && last) for (const t of q) if (t[1]! < 0) { t[1]! *= 0.5; t[0] = at - 8 + (t[0]! - at + 8) * 0.72; } if (body.length) q.shift(); body.push(...q);
    if (form[1]) after.push(...form[1].split('|').map((s) => curve(points(s, at, 2, seed + 1).map(([x, y, z]) => [x! * wide, y!, z!]))));
    if (kind && !(c === 'ی' && last)) { // a ye that ends a word has no dots in Persian
      const inBelly = four === JIM && last && kind[0] === 'b', k = kind as Kind, x = (at + (form[2] ?? 0) - (first && !last && (k === 'b2' || k === 'b3') && !one?.near && LETTERS[chars[i + 1]!]?.[1][0] !== 'b' ? 10 : 0) + (one?.near?.[0] ?? 0)) * wide, made = inBelly ? belly(k, (at + form[2]!) * wide, form[3]!, weight, seed) : added(k, x, (form[3] ?? 0) + (one?.near?.[1] ?? 0), weight, seed); after.push(...made); if (/^[ab]\d$/.test(k) && !inBelly) groups.push({ x, side: k[0]!, two: k[1] !== '1', dots: made, moved: 0 }); }
    spots.push([at + (form[2] || (first ? -8 : -18)), 0]); at = q[q.length - 1]![0]!;
  });
  apart(groups, weight); let i = -1; for (const c of text) { if (c === SHORT) continue; if (!(c in MARKS)) { i++; continue; } n++; const x = (spots[i]?.[0] ?? 0) * wide, L = LETTERS[chars[i] ?? ''], tall = chars[i] && 'اآألکگطظﻻ'.includes(chars[i]!) ? 88 : L?.[1][0] === 'a' ? 74 : 50; for (const s of MARKS[c]!.split('|')) after.push(curve(points(s, 0, 0, n).map(([a, b, z]) => [a! + x, b! + (c === LOW ? (i === chars.length - 1 && L && !L[2] && !'بپتثفکگ'.includes(chars[i]!) ? -60 : -34) : tall), z!]))); }
  for (const q of body) q[0]! *= wide; const end = at * wide;
  if (one && body.length) { if (!'io'.includes(one.form)) body.unshift([4, 0, 0]); if (!'fo'.includes(one.form)) body.push([end - 4, 0, 0]); } // the pen thins out where it stops, so neighbours in a font overlap
  const made = profile([...(body.length ? [curve(body)] : []), ...after], weight, !one); made.end = end; kept.set(key, made); return made;
}
interface Dots { x: number; side: string; two: boolean; dots: Stroke[]; moved: number; low?: boolean }
/** پیدا, پایین, ببینه, فقط: teeth stand closer than their dots are wide, and two pairs in one row would be four of nobody's. So neighbours make room for each other, never far from their own tooth. */
function apart(all: Dots[], weight: number): void {
  const pair = weight * 75 + 3.4, between = pair * 2 + 11, most = 9;
  const move = (g: Dots, by: number): void => { by = Math.max(-most - g.moved, Math.min(most - g.moved, by)); g.moved += by; g.x += by; for (const s of g.dots) for (let i = 0; i < s.p.length; i += 2) s.p[i]! += by; };
  for (const side of ['a', 'b']) { const row = all.filter((g) => g.side === side); for (let turn = 0; turn < 4; turn++) for (let i = 1; i < row.length; i++) { const a = row[i - 1]!, b = row[i]!, miss = (a.two ? pair : 0) + (b.two ? pair : 0) + between - (a.x - b.x); if (miss > 0.1) { move(a, miss / 2); move(b, -miss / 2); } }
    for (let i = 1; i < row.length; i++) { const a = row[i - 1]!, b = row[i]!; if (a.x - b.x < (a.two ? pair : 0) + (b.two ? pair : 0) + between - 1 && !a.low && (a.two || b.two)) { b.low = true; for (const s of b.dots) for (let j = 1; j < s.p.length; j += 2) s.p[j]! += side === 'a' ? -7 : 7; } } } // and if that is not enough, one of them a step further out
}
/** How far it reaches to both sides at each height. */
function profile(all: Stroke[], weight: number, home: boolean): Piece {
  const right = new Float32Array(BANDS).fill(-1e4), left = new Float32Array(BANDS).fill(1e4); let hi = -1e9, lo = 1e9;
  for (const s of all) { const r = s.dot ? weight * 66 + 1 : weight * 56; for (let k = 0; k < s.p.length; k += 2) { const x = s.p[k]!, y = -s.p[k + 1]!; hi = Math.max(hi, x + r); lo = Math.min(lo, x - r); const a = Math.max(0, Math.floor((y - r - LOWEST) / BAND)), b = Math.min(BANDS - 1, Math.floor((y + r - LOWEST) / BAND)); for (let j = a; j <= b; j++) { if (x + r > right[j]!) right[j] = x + r; if (x - r < left[j]!) left[j] = x - r; } } }
  if (home) { for (const s of all) for (let k = 0; k < s.p.length; k += 2) s.p[k]! -= hi; for (let j = 0; j < BANDS; j++) { right[j]! -= hi; left[j]! -= hi; } }
  return { body: all, right, left, w: hi - lo };
}
export function asPiece(strokes: number[][], weight: number): Piece { return profile(strokes.map((p) => { let len = 0; for (let i = 2; i < p.length; i += 2) len += Math.hypot(p[i]! - p[i - 2]!, p[i + 1]! - p[i - 1]!); return { p: [...p], dot: p.length < 14 && len < 8.5, len: Math.max(len, 8) }; }), weight, true); }
/** Under ج and چ the dots lie in the belly, and there is not much room in it. */
function belly(kind: Kind, x: number, y: number, weight: number, seed: number): Stroke[] {
  const r = weight * 66 + 0.8, d = r + 1.4 + weight * 6, cy = y - 15; void seed;
  return kind === 'b1' ? [dot(x, cy)] : [dot(x + d, cy + d * 0.7), dot(x - d * 0.95, cy + d * 0.7), dot(x + 1, cy - d * 0.95)];
}
/** How far the next piece has to move to the left so that nowhere on its way it comes closer than `gap`. The tail of a ر goes under what follows. */
export function beside(a: Piece, b: Piece, gap: number, tuck: number): number {
  let d = -1e9; for (let j = 0; j < BANDS; j++) for (let k = Math.max(0, j - 1); k <= Math.min(BANDS - 1, j + 1); k++) if (a.left[j]! < 1e3 && b.right[k]! > -1e3) d = Math.max(d, b.right[k]! - a.left[j]!);
  return Math.max(d + gap, a.w - tuck); // from the right edge of the one to the right edge of the other
}

export const forms = (c: string): { four: Four; joins: boolean } | undefined => { const L = LETTERS[c]; return L && { four: L[0], joins: !L[2] }; };
export const ALPHABET = Object.keys(LETTERS), MARKED = Object.keys(MARKS);
/** Where a mark stands on this form, and the mark by itself: for the font. */
export const markSpot = (c: string, form: Place, weight: number): { x: number; up: number; down: number } => { const L = LETTERS[c]!, f = L[0][form] ?? L[0].o!; return { x: (f[2] || -14) * (1 + Math.max(0, weight - 0.13) * 2.1), up: 'اآألکگطظﻻ'.includes(c) ? 88 : L[1][0] === 'a' ? 74 : 50, down: -34 }; };
export const markStrokes = (c: string): Stroke[] => MARKS[c]!.split('|').map((s) => curve(points(s, 0, 0, 0)));
