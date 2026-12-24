// Writes text in the artist's hand on a canvas. The same letters are also a font file (tools/art-font.mjs).
import { clamp, type Ctx, hash, parse, ribbon, type Shape, stroke } from './pen';
import { FALLBACK, GLYPHS } from './glyphs';
import type { Lang } from '../contract';
import type { Piece } from './persian';

// Persian: joined letters, from right to left. They are in a file of their own (persian.ts), which is fetched the first time somebody needs it.
let fa: typeof import('./persian') | undefined;
/** What he writes in. Set it before anything is drawn; what is fetched for it has to be there first: `await learn(lang)`. */
export const script: { lang: Lang } = { lang: 'en' };
export async function learn(lang: Lang): Promise<void> { if (lang === 'fa') fa ??= await import('./persian'); script.lang = lang; }
/** Does a line begin at the right? Not on the evening he turned round: there the page is a mirror, and left is already right. */
export const fromRight = (): boolean => script.lang === 'fa' && !turned.on;
const LETTER = /[\u0620-\u065f\u0670-\u06d3]/;
/** What the drawings themselves say, a hiccup, a snore, a house number, in the language of the reader. */
export function local(text: string, seed = 0): string {
  if (script.lang !== 'fa' || !fa) return text; const says = fa.SAYS[text]; if (says) return says[seed % says.length]!;
  return text.replace('?', '؟').replace(/\d/g, (d) => String.fromCharCode(0x6f0 + Number(d))).replace(/(?<=[۰-۹])\.(?=[۰-۹])/g, '٫').replace(/(?<=[۰-۹]) cm$/, ' سانت');
}

export interface TextOpts {
  color?: string;
  weight?: number;      // pen width, share of the letter size. 0.12 is normal, 0.2 is a shout
  align?: 'left' | 'center' | 'right';
  maxWidth?: number;    // wrap at this width
  lineHeight?: number;  // share of size
  seed?: number;
  reveal?: number;      // 0..1, written stroke by stroke
  drunk?: number;       // how much letters stagger, 0 = none, 1 = normal
  halo?: string;        // bare paper under the letters
  rim?: number;         // how much wider the halo is than the pen, 14 if not said
  box?: number;         // the text stands in a box of this width, x is its left edge: a language that begins at the right stands at the right
  double?: boolean;     // go over it twice, like a correction pencil
}
interface Glyph { strokes: Shape[]; w: number; x0: number }
const cache = new Map<string, Glyph>();
const PENW = 11, CLOSE = '.,:;!…'; // stops stand close to the word they end

export function glyph(ch: string): Glyph | undefined {
  let g = cache.get(ch);
  if (g) return g;
  const src = GLYPHS[ch] ?? GLYPHS[FALLBACK[ch] ?? ''] ?? fa?.SIGNS[ch];
  if (!src) return undefined;
  const strokes = src.split('|').map(parse);
  let x0 = 1e9, x1 = -1e9;
  for (const s of strokes) for (let i = 0; i < s.p.length; i += 2) { x0 = Math.min(x0, s.p[i]); x1 = Math.max(x1, s.p[i]); s.p[i + 1] = -s.p[i + 1]; }
  if (ch === 'j') x0 = 4;
  g = { strokes, x0, w: x1 - x0 };
  cache.set(ch, g);
  return g;
}
const advance = (ch: string, weight: number): number => {
  if (ch === ' ') return 25;
  const g = glyph(ch); return g ? g.w + PENW * 0.75 + weight * 64 : 25;
};
// ---------- a line of Persian ----------
interface Item { p: Piece; x: number } // x: its right edge, counted from the right end of the line, so 0 and less
interface Row { items: Item[]; w: number; ink: number }
const rows = new Map<string, Row>(), signs = new Map<string, Piece>(), SPACE = 31, MIRROR: Record<string, string> = { '(': ')', ')': '(', '«': '»', '»': '«' };
function sign(ch: string, weight: number): Piece | undefined { // a digit or a stop, measured like a piece of a word
  const key = ch + weight.toFixed(3); let q = signs.get(key); if (q) return q; const g = glyph(ch); if (!g || !fa) return undefined;
  q = fa.asPiece(g.strokes.map((s) => s.p), weight); signs.set(key, q); return q;
}
function persianRow(line: string, weight: number): Row {
  const key = line + weight.toFixed(3); let row = rows.get(key); if (row) return row; if (rows.size > 400) rows.clear();
  row = { items: [], w: 0, ink: 0 }; let x = 0, prev: Piece | undefined, gap = 0, tall = false; // after an ا or a number a space looks smaller than it is
  const put = (p: Piece | undefined, near: number): void => { if (!p) return; if (prev) { const d = fa!.beside(prev, p, gap || near, gap ? -14 : 26); x -= d; row!.w = Math.max(row!.w, -x + p.w); } else row!.w = p.w; row!.items.push({ p, x }); for (const s of p.body) row!.ink += s.len; prev = p; gap = 0; };
  // numbers and foreign words run from left to right inside it
  for (const run of line.match(/ +|[0-9۰-۹]+(?:[.,:٫٬/][0-9۰-۹]+)*|[A-Za-z\u00c0-\u024f'’]+|[\u0620-\u065f\u0670-\u06d3ـ\u200c\u200d]+|./gu) ?? []) {
    if (run[0] === ' ') { gap = SPACE + weight * 20 + (tall ? 6 : 0); continue; }
    tall = /[اآ0-9۰-۹]$/.test(run);
    if (LETTER.test(run[0]!) || run[0] === 'ـ') { const all = fa!.pieces(run); all.forEach((q, i) => { let p = fa!.piece(q, weight); const next = all[i + 1]; if (next && 'رزژو'.includes(q[q.length - 1]!) && fa!.beside(p, fa!.piece(next, weight), 6, 26) > p.w - 9) p = fa!.piece(q + fa!.SHORT, weight); put(p, 6 + weight * 16 - (i && 'رزژ'.includes(all[i - 1]!.at(-1)!) && 'رزژو'.includes(q) ? 12 : 0)); }); continue; }
    if (/[0-9۰-۹A-Za-z\u00c0-\u024f]/.test(run[0]!)) for (const c of [...run].reverse()) put(sign(c, weight), 9); else put(sign(MIRROR[run] ?? run, weight), run === ':' ? 6 : CLOSE.includes(run) || '،؛'.includes(run) ? 3 : 8);
  }
  rows.set(key, row); return row;
}
const isFa = (s: string): boolean => !!fa && LETTER.test(s);
/** Every stroke of a piece of writing, as it lies on the line, y down; for whoever wants to do something else with it. */
export function strokesOf(text: string, weight: number): { p: number[]; dot: boolean }[] {
  if (!isFa(text)) { let at = 0; return [...text].flatMap((c) => { const g = glyph(c), x = at - (g?.x0 ?? 0); at += advance(c, weight); return g ? g.strokes.map((s) => ({ p: s.p.map((v, i) => (i % 2 ? v : v + x)), dot: false })) : []; }); }
  const row = persianRow(text, weight); return row.items.flatMap(({ p, x }) => p.body.map((s) => ({ p: s.p.map((v, i) => (i % 2 ? v : v + x + row.w)), dot: s.dot })));
}
function drawPersian(ctx: Ctx, L: Laid, x: number, y: number, size: number, o: TextOpts): void {
  const wt = o.weight ?? 0.12, k = size / 100, drunk = o.drunk ?? 1, seed = o.seed ?? 1, all = L.lines.map((l) => persianRow(l, wt)), ink = all.reduce((a, r) => a + r.ink, 0), upto = (o.reveal ?? 1) * ink;
  for (const halo of o.halo ? [true, false] : [false]) {
    ctx.fillStyle = halo ? o.halo! : o.color ?? '#17131f'; let done = 0, i = 0;
    all.forEach((row, li) => {
      const right = o.align === 'center' ? x + (row.w * k) / 2 : o.align === 'right' ? x : x + (o.box ?? L.width);
      for (const { p, x: at } of row.items) {
        if (done < upto) {
          const h1 = hash(seed, i, 1) - 0.5, h2 = hash(seed, i, 2) - 0.5, h3 = hash(seed, i, 3) - 0.5, mid = p.w / 2, small = Math.min(1, 60 / p.w); // a long word swings less than a letter
          ctx.save(); ctx.translate(right + at * k - mid * k, y + li * L.lh + (h1 * 6 + Math.sin(i * 0.9 + seed) * 1.4) * drunk * k); ctx.rotate(h2 * 0.08 * drunk * small); const sc = k * (1 + h3 * 0.05 * drunk); ctx.scale(sc, sc); ctx.translate(mid, 0);
          p.body.forEach((s, si) => {
            const f = clamp((upto - done) / s.len); done += s.len; if (f <= 0) return; const sd = seed * 7 + i * 13 + si;
            stroke(ctx, s.p, wt * 100 + (halo ? o.rim ?? 14 : 0), sd, 0.9, 0.72, 0, f);
            if (o.double && !halo) { ctx.save(); ctx.translate(2.4, -1.8); ctx.globalAlpha *= 0.6; if (s.dot) stroke(ctx, s.p, wt * 60, sd + 2, 1, 0.4); else ribbon(ctx, s.p, false, wt * 60, sd + 2, 2.4, 0.4, 0, f); ctx.restore(); }
          });
          ctx.restore();
        }
        i++;
      }
    });
  }
}

function lineWidth(s: string, weight: number): number { if (isFa(s)) return persianRow(s, weight).w; let w = 0; for (const c of s) w += advance(c, weight); return w; }

interface Laid { lines: string[]; width: number; height: number; lh: number } // lh: from one line to the next
export function layout(text: string, size: number, o: TextOpts = {}): Laid {
  text = local(text, o.seed); const wt = o.weight ?? 0.12, k = size / 100, max = o.maxWidth ? o.maxWidth / k : 1e9, lines: string[] = [];
  for (const para of text.split('\n')) {
    let cur = ''; const first = lines.length;
    for (const word of para.split(' ')) {
      const next = cur ? cur + ' ' + word : word;
      if (cur && lineWidth(next, wt) > max) { lines.push(cur); cur = word; } else cur = next;
    }
    const last = lines[lines.length - 1], cut = last?.lastIndexOf(' ') ?? -1;
    if (cut > 0 && lines.length > first && !cur.includes(' ') && cur.replace(/[^\p{L}\d]/gu, '').length <= 3) { lines[lines.length - 1] = last.slice(0, cut); cur = last.slice(cut + 1) + ' ' + cur; } // no lonely last word
    lines.push(cur);
  }
  let width = 0; for (const l of lines) width = Math.max(width, lineWidth(l, wt));
  const lh = size * (o.lineHeight ?? 1.1) * (isFa(text) ? 1.23 : 1); // tails that hang lower and hats that stand higher
  return { lines, width: width * k, height: lines.length * lh, lh };
}
export function measureText(text: string, size: number, o: TextOpts = {}): { width: number; height: number } {
  const l = layout(text, size, o); return { width: l.width, height: l.height };
}
/** The evening he turned round: the whole page is mirrored, and only what is written is turned back, each piece where it is. */
export const turned = { on: false };
export function unturn(ctx: Ctx, x0: number, x1: number, f: () => void): void { if (!turned.on) { f(); return; } turned.on = false; ctx.save(); ctx.translate(x0 + x1, 0); ctx.scale(-1, 1); f(); ctx.restore(); turned.on = true; }
// y is the baseline of the first line. size: a capital letter is 0.77 of it.
export function drawText(ctx: Ctx, text: string, x: number, y: number, size: number, o: TextOpts = {}): { width: number; height: number } {
  text = local(text, o.seed);
  if (turned.on) { const L = layout(text, size, o), x0 = x - (o.align === 'center' ? L.width / 2 : o.align === 'right' ? L.width : 0) + (o.box && isFa(text) ? o.box - L.width : 0); if (o.box) o = { ...o, box: undefined }; x = x0 + (o.align === 'center' ? L.width / 2 : o.align === 'right' ? L.width : 0); unturn(ctx, x0, x0 + L.width, () => { drawText(ctx, text, x, y, size, o); }); return L; }
  const wt = o.weight ?? 0.12, k = size / 100, L = layout(text, size, o), lh = L.lh, drunk = o.drunk ?? 1, seed = o.seed ?? 1;
  if (isFa(text)) { drawPersian(ctx, L, x, y, size, o); return L; }
  let count = 0; for (const l of L.lines) count += l.length;
  const upto = (o.reveal ?? 1) * count;
  const passes = o.halo ? 2 : 1;
  for (let pass = 0; pass < passes; pass++) {
    let i = 0;
    const halo = passes === 2 && pass === 0;
    ctx.fillStyle = halo ? o.halo! : o.color ?? '#17131f';
    L.lines.forEach((line, li) => {
      const lw = lineWidth(line, wt) * k;
      let cx = x - (o.align === 'center' ? lw / 2 : o.align === 'right' ? lw : 0);
      for (const ch of line) {
        const g = glyph(ch), adv = advance(ch, wt);
        if (g && i < upto) {
          const h1 = hash(seed, i, 1) - 0.5, h2 = hash(seed, i, 2) - 0.5, h3 = hash(seed, i, 3) - 0.5;
          ctx.save();
          ctx.translate(cx + (PENW * 0.27 + wt * 31) * k, y + li * lh + (h1 * 7 + Math.sin(i * 0.9 + seed) * 1.6) * drunk * k);
          ctx.rotate(h2 * 0.09 * drunk); const sc = k * (1 + h3 * 0.09 * drunk); ctx.scale(sc, sc); ctx.translate(-g.x0 - (CLOSE.includes(ch) ? 5 : 0), 0);
          const part = Math.min(1, upto - i), ns = g.strokes.length;
          g.strokes.forEach((s, si) => {
            const f = Math.min(1, Math.max(0, part * ns - si)); if (f <= 0) return;
            stroke(ctx, s.p, wt * 100 + (halo ? 14 : 0), seed * 7 + i * 13 + si, 0.9, 0.72, 0, f);
            if (o.double && !halo) { ctx.save(); ctx.translate(2.4, -1.8); ctx.globalAlpha *= 0.6; ribbon(ctx, s.p, false, wt * 60, seed * 9 + i * 5 + si, 2.4, 0.4, 0, f); ctx.restore(); }
          });
          ctx.restore();
        }
        cx += adv * k; i++;
      }
    });
  }
  return { width: L.width, height: L.height };
}
