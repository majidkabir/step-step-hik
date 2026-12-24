// The pavement, everything written on it, the x and the o, and the red pencil. All in CSS pixels.
import type { GameView, Mark, ObstacleView, PavementText } from '../contract';
import { back, canvas, circle, clamp, type Ctx, hash, lerp, moved, parse, type Pen, poly, S, seg, type Shape, Shelf, smooth, spline, stroke } from './pen';
import { drawText, fromRight, layout, measureText, script, strokesOf, type TextOpts, turned, unturn } from './lettering';
import { BIRO, gridPattern, INK, type Look, PAL, PAPER, RED } from './places';

const WORD = '#a80a1c'; // red for words: x, o and the ring are brighter
/** What he writes with. In the power cut it is chalk. */
export const pens = { ink: INK, red: WORD }; const inked = (col: string): string => (col === INK ? pens.ink : col === WORD ? pens.red : col);
// ppm changes when the street gets wider at a door. ref does not: what repeats in fixed pixels scrolls by ref, or it would race sideways during the zoom.
export interface Cam { ref: number; w: number; h: number; ppm: number; ground: number; camX: number; dpr: number; bottom: number; calm: boolean; step: number }
export const sx = (c: Cam, x: number): number => (x - c.camX) * c.ppm;

export function drawPavement(ctx: Ctx, p: Pen, c: Cam, look: Look, x0: number, x1: number, view: GameView): void {
  const P = PAL[look], D = c.h - c.ground, proper = look === 6, hill = (px: number): number => c.ground - view.slopeAt(c.camX + px / c.ppm) * c.ppm;
  let lean = false; for (let i = 0; i <= 24 && !lean; i++) lean = Math.abs(view.slopeAt(c.camX + (c.w * i) / 24 / c.ppm)) > 0.001; // it can be seen before he gets there, and after
  // bare squares first: this is what everything is drawn on
  const cell = 13, off = -((c.camX * c.ref) % (cell * 4));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, c.ground - (lean ? c.ppm * 1.2 : 3), x1 - x0, D + c.ppm * 1.2); ctx.clip();
  if (!lean) { ctx.translate(off, 0); ctx.fillStyle = gridPattern(ctx, cell, c.dpr); ctx.fillRect(x0 - off, c.ground - 3, x1 - x0, D + 4); ctx.translate(-off, 0); }
  else { ctx.fillStyle = P.fence; ctx.fillRect(x0, c.ground - 2, x1 - x0, c.ppm * 1.2); }
  const pits = view.obstacles.filter((o) => o.id === 'undrawn' && !o.word).map((o) => [sx(c, o.x), sx(c, o.x + o.w)]).sort((a, b) => a[0] - b[0]);
  const parts: [number, number, boolean, boolean][] = []; let at = x0 - 10, cut = false;
  parts.push([at, x1 + 10, false, false]);
  const lines: [number, number, boolean, boolean][] = []; for (const [a, b] of pits) { if (b < x0 - 40 || a > x1 + 40) continue; lines.push([at, a, cut, true]); at = b; cut = true; } lines.push([at, x1 + 10, cut, false]);
  const pave = c.ground + D * 0.88, kerb = c.ground + D * 0.925, end = c.ground + D * 0.98;
  for (const [a, b, l, r] of parts) {
    if (b - a < 2) continue;
    if (lean) { ctx.fillStyle = PAPER; ctx.fillRect(a, pave - 10, b - a, D); }
    ctx.beginPath(); // the pavement as one slab of colour, ragged where he stopped
    const n = lean ? Math.ceil((b - a) / 12) : 1; for (let i = 0; i <= n; i++) { const X = lerp(a, b, i / n); ctx.lineTo(X, hill(X)); }
    if (r) for (let i = 1; i < 12; i++) ctx.lineTo(b + (i % 2 ? 5 : -4) * hash(i, 5), lerp(hill(b), pave, i / 12)); ctx.lineTo(b, pave); ctx.lineTo(a, pave);
    if (l) for (let i = 11; i > 0; i--) ctx.lineTo(a + (i % 2 ? -5 : 4) * hash(i, 6), lerp(hill(a), pave, i / 12));
    ctx.closePath(); ctx.fillStyle = P.pave; ctx.fill();
    if (!proper) { // you can see which way he was holding the marker
      ctx.save(); ctx.strokeStyle = P.paveMark; ctx.lineCap = 'butt'; ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.lineWidth = 5; const g = c.camX * c.ppm, z = c.ppm / 62, J = 31 * z, j0 = Math.floor((g + a) / J) - 5;
      for (let j = j0; j * J - g < b + 10; j++) { const X = j * J - g + 12 * hash(j, 41), y0 = 12 + 30 * hash(j, 42), y1 = D * (0.35 + 0.42 * hash(j, 43)); ctx.moveTo(X + (D - y0) * 0.42, c.ground + y0); ctx.lineTo(X + (D - y1) * 0.42, c.ground + y1); } ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(a, kerb - 5); ctx.lineTo(b, kerb - 5); if (proper) { ctx.lineTo(b, c.h); ctx.lineTo(a, c.h); } else { const g = c.camX * c.ppm, S = (17 * c.ppm) / 62, j1 = Math.ceil((b + g) / S); ctx.lineTo(b, end - 6); for (let j = j1; j * S - g > a - S; j--) { const X = j * S - g, y = end - 9 + 22 * hash(j, 8); ctx.lineTo(clamp(X, a, b), y); ctx.lineTo(clamp(X - S * 0.35, a, b), y + 5); ctx.lineTo(clamp(X - S * 0.9, a, b), y + 1); } ctx.lineTo(a, end - 6); }
    ctx.closePath(); ctx.fillStyle = P.road; ctx.fill();
    ctx.fillStyle = P.knock; ctx.fillRect(a, pave, b - a, kerb - 5 - pave);
  }
  ctx.fillStyle = proper ? P.line : P.paveMark; ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round';
  // slabs: the first row done properly, then he got bored
  const written = !!view.thumb || !!view.home || view.texts.some((t) => t.style !== 'record' && t.still === undefined && t.key !== 'sandwich' && t.x > c.camX - 4 && t.x < c.camX + c.w / c.ppm); // no lines through what is written
  const m0 = Math.floor(c.camX / 1.4) - 1, m1 = Math.ceil((c.camX + c.w / c.ppm) / 1.4) + 1, dep = Math.min(62, D * 0.26);
  const free = (X: number): boolean => X > x0 - 60 && X < x1 + 40 && !pits.some(([a, b]) => X > a - 6 && X < b + 26);
  for (let i = m0; i <= m1; i++) {
    const X = sx(c, i * 1.4), y = hill(X); if (!free(X)) continue;
    const ln = proper ? 1 : 0.55 + 0.45 * hash(i, 3), sl = proper ? 0 : 16;
    ctx.lineWidth = proper ? 1.2 : 2.6; ctx.beginPath(); ctx.moveTo(X, y + 4); ctx.lineTo(X - sl * ln * 0.5 + (hash(i, 4) - 0.5) * 2, y + dep * 0.5 * ln); ctx.lineTo(X - sl * ln, y + dep * ln);
    if (!written && hash(i, 9) < (proper ? 1 : 0.62)) { const e = X + c.ppm * 1.4 * (proper ? 1 : 0.5 + 0.4 * hash(i, 6)); ctx.moveTo(X - sl, y + dep); ctx.lineTo(e - sl, hill(e) + dep + (proper ? 0 : 1.5)); }
    ctx.stroke();
    if (lean && view.slopeAt(i * 1.4) - view.slopeAt(i * 1.4 + 0.4) > 0.012) { ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(X + 10, y + 22); ctx.lineTo(X + 36, hill(X + 26) + 24); ctx.moveTo(X + 27, hill(X + 26) + 16); ctx.lineTo(X + 37, hill(X + 26) + 24); ctx.lineTo(X + 26, hill(X + 26) + 31); ctx.stroke(); }
  }
  if (view.paused !== undefined) { if (D > 200 && !proper) { p.halo = 0; p.mono = ''; p.amp = 0; const z = c.w * 0.15; hopscotch(ctx, p, c.w * 0.12, c.ground + D * 0.88 - z - 24, z, PAL[look].shadow, 3); } } // somebody has to pass the time
  else if (!proper && !written) litter(ctx, p, c, look, m0, m1, D, free);
  if (look === 4) { ctx.globalAlpha = 0.55; ctx.lineWidth = 1.1; ctx.strokeStyle = BIRO; ctx.beginPath(); const J = (9 * c.ppm) / 62, g0 = Math.floor(c.camX * c.ppm / J), g1 = g0 + c.w / J + 3; for (let i = g0; i < g1; i++) { const X = i * J - c.camX * c.ppm; if (X < x0 - 12 || X > x1 || pits.some(([a, b]) => X > a - 10 && X < b + 2)) continue; const y = hill(X); ctx.moveTo(X + 8, y + 3); ctx.lineTo(X + 2 + hash(i, 1) * 3, y + 17 + 5 * hash(i, 2)); } ctx.stroke(); ctx.globalAlpha = 1; }
  p.halo = 0; p.mono = ''; for (const [a, b] of pits) if (b > x0 - 20 && a < x1 + 20) hole(ctx, p, a, b, hill(a), hill(b), holeDepth(c), look === 4 ? BIRO : INK, c.w / 390);
  // the line he walks on
  p.halo = 0; p.amp = proper || c.calm ? 0 : 0.7;
  p.begin(3); p.line(poly([x0 - 8, kerb - 5, (x0 + x1) / 2, kerb - 4, x1 + 8, kerb - 5], false), proper ? 1.2 : 2, look === 4 ? BIRO : proper ? P.line : INK, 1);
  for (const [a, b, l, r] of lines) {
    if (b - a < 2) continue; const ink = look === 4 ? BIRO : proper ? P.line : INK, g0 = c.camX * c.ppm, J = (26 * c.ppm) / 62, k0 = Math.floor((a + g0) / J), pts: number[] = [a, hill(a)];
    for (let k = k0 + 1; k * J - g0 < b - 2; k++) { const X = k * J - g0; pts.push(X, hill(X) + (proper ? 0 : (hash(k, 77) - 0.5) * 1.8)); } pts.push(b, hill(b)); if (pts.length < 6) pts.splice(2, 0, (a + b) / 2, hill((a + b) / 2));
    p.begin(proper ? 1 : 5 + c.step * 3); p.line({ p: pts, closed: false }, proper ? 1.6 : 4.6, ink, 1);
    for (const [on, X, d] of [[l, a, 1], [r, b, -1]] as [boolean, number, number][]) if (on) { const y = hill(X); p.begin(d + 3); p.fill(spline([[X + d * 1, y - 5], [X + d * 9, y - 5.5], [X + d * 13, y - 1], [X + d * 8, y + 4.5], [X + d * 1, y + 5]], true), ink); p.fill(circle(X + d * 18, y + 6, 1.9), ink); } // the pen stopped here, and leaked
  }
  ctx.restore();
}

export const holeDepth = (c: Cam): number => (c.h - c.ground) * 0.22;
// rubbed out until the paper tore. White fibres, the page underneath, then nothing
export function hole(ctx: Ctx, p: Pen, a: number, b: number, ya: number, yb: number, deep: number, ink: string, u: number): void {
  const w = b - a, n = Math.max(5, Math.round(w / 11)), rag = (grow: number, seed: number): Shape => {
    const q: number[] = [a - grow, ya - 1.5]; for (let i = 1; i < 5; i++) q.push(a - grow * (0.7 + 0.7 * hash(i, seed)) + (i % 2 ? 0 : 4 * u) * hash(i, seed, 4), lerp(ya, ya + deep, i / 5.4));
    for (let i = 0; i <= n; i++) q.push(lerp(a + 3 * u, b - 3 * u, i / n), lerp(ya, yb, i / n) + deep * (0.9 + 0.13 * Math.sin((i / n) * Math.PI)) + (i % 2 ? 4.5 : -3.5) * u * (0.5 + hash(i, seed, 2)) + grow);
    for (let i = 4; i > 0; i--) q.push(b + grow * (0.7 + 0.7 * hash(i, seed, 5)) - (i % 2 ? 4 * u : 0) * hash(i, seed, 6), lerp(yb, yb + deep, i / 5.4)); q.push(b + grow, yb - 1.5); return { p: q, closed: true }; };
  const amp = p.amp; p.amp = 0; p.begin(1);
  p.line(rag(6.5 * u, 3), 2.4 * u, ink, 1); p.fill(rag(6 * u, 3), '#fff'); p.fill(rag(2.6 * u, 8), '#8c86a0'); p.fill(rag(0, 12), '#120e1a');
  for (let i = 0; i < 3; i++) p.line({ closed: false, p: [a + w * (0.12 + i * 0.3), ya + deep * (0.52 + 0.1 * i), a + w * (0.2 + i * 0.3), ya + deep * (0.5 + 0.1 * i), a + w * (0.3 + i * 0.28), ya + deep * (0.55 + 0.08 * i)] }, 1.8 * u, '#443c5c', 0.5); // far down, something
  p.amp = amp;
}
/** In a power cut a black hole in a black street cannot be seen, so its edge is chalked, down one side and up the other. */
export function chalkHole(p: Pen, c: Cam, a: number, b: number, ya: number, yb: number, ink: string): void {
  const deep = holeDepth(c), u = c.w / 390, n = Math.max(4, Math.round((b - a) / 14)), q: number[] = [a - 16 * u, ya, a, ya, a - 4 * u, ya + deep * 0.45, a + 3 * u, ya + deep * 0.8];
  for (let i = 1; i < n; i++) q.push(lerp(a, b, i / n), lerp(ya, yb, i / n) + deep + (i % 2 ? 4 : -4) * u); q.push(b - 3 * u, yb + deep * 0.8, b + 4 * u, yb + deep * 0.45, b, yb, b + 16 * u, yb);
  p.halo = 0; p.mono = ''; p.amp = c.calm ? 0 : 0.7; p.begin(11 + c.step); p.line(poly(q, false), 3 * u, ink, 1);
}
// what lies on a pavement: somebody's chalk, a drain, a snail, bird feet
const BITS = ['M0,0 26,-3! 27,17! 1,20! 0,0!|26,-3 52,-6! 53,14! 27,17!|52,-6 78,-9! 79,11! 53,14!|7,5 16,3! 11,16!|33,2 42,0! 37,13!|59,-1 68,-3! 63,10!', 'M0,4 6,-6 24,-8 32,2 26,11 8,12 0,4 z|8,-5 9,10|16,-7 17,11|24,-7 25,10', 'M-9,11 6,14 34,13 39,11|-9,11 -14,3 -11,-2 -5,1 0,8|-11,-2 -15,-11|-7,-1 -7,-11|5,12 4,-2 14,-12 27,-9 32,2 26,12|13,8 12,0 18,-4 24,0 22,6 17,5', 'M0,0 5,6|5,6 -1,9|5,6 9,-1|22,8 27,14|27,14 21,17|27,14 31,7|44,2 49,8|49,8 43,11|49,8 53,1', 'M0,0 9,4 6,12 -3,9 0,0 z|4,6 14,14'].map((s) => s.slice(1).split('|').map(parse));
function hopscotch(ctx: Ctx, p: Pen, X: number, Y: number, z: number, ink: string, seed: number): void {
  '12777'.split('').forEach((n, j) => { const x = X + j * z, y = Y - j * 3; p.begin(seed + j); p.line(poly([x, y, x + z, y - 3, x + z + 1, y + z - 4, x + 1, y + z]), 3, ink, 0.9); drawText(ctx, n, x + z * 0.5, y + z * 0.72, z * 0.72, { color: ink, weight: 0.13, align: 'center', seed: seed + j }); });
}
function litter(ctx: Ctx, p: Pen, c: Cam, look: Look, m0: number, m1: number, D: number, free: (x: number) => boolean): void {
  p.halo = 0; p.mono = ''; p.amp = 0.4;
  for (let i = m0 - 3; i <= m1; i++) { // a snail or some feet every 15 m, and the hopscotch seldom enough to be a find
    const slot = ((i % 55) + 55) % 55; if (slot % 11 !== 6 && slot !== 20) continue; const X = sx(c, i * 1.4 + 0.3), hop = slot === 20; if (!free(X + 10) || !free(X + (hop ? 190 : 70))) continue; const y = c.ground + D * (hop ? 0.5 : 0.62);
    if (!hop) { const k = 1 + Math.floor(hash(i, 62) * 3); ctx.save(); ctx.translate(X, y); p.begin(i); for (const q of BITS[k]) p.line(q, 2.6, PAL[look].paveMark, 0.8); ctx.restore(); continue; }
    hopscotch(ctx, p, X, y, 34 * (c.w / 390), PAL[look].paveMark, i);
  }
}
// a shadow is a zigzag too, and it always leans the same way
export function shadow(ctx: Ctx, c: Cam, look: Look, x: number, w: number, y: number, k = 1): void {
  const P = PAL[look], long = look === 5 ? 3.2 : 1, W = w * k, X = x + (w - W) / 2;
  ctx.strokeStyle = P.shadow; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.min(6.5, 3 + W * 0.05); ctx.beginPath();
  for (let i = 0; i < 4; i++) { const yy = y + 5 + i * 5.2, s = (look === 5 ? i * 16 : i * 6) * 1, a = X - s - (long - 1) * i * 9, b = X + W - s - (long - 1) * i * 5; if (b - a < 4) break; if (i % 2) ctx.lineTo(b, yy), ctx.lineTo(a, yy + 2.6); else if (i) ctx.lineTo(a, yy), ctx.lineTo(b, yy + 2.6); else ctx.moveTo(a, yy), ctx.lineTo(b, yy + 2.6); }
  ctx.stroke();
}

// The o has found something to lie down on, or the x. since: seconds since it jumped up there
export function lidMark(ctx: Ctx, p: Pen, c: Cam, m: Mark, y: number, since: number): void {
  const u = c.w / 390, x = sx(c, m.x), hop = c.calm ? 0 : Math.sin(seg(since, 0, 0.16) * Math.PI) * 15 * u, cy = y - (m.y ?? 0) * c.ppm - 2 * u - hop, w = 5 * u; p.halo = 0; p.mono = ''; p.amp = c.calm ? 0 : 0.7;
  if (m.kind === 'x') { for (const pass of [0, 1]) for (const d of [1, -1]) { p.begin(43 + d); p.line({ closed: false, p: [x - 17 * u, cy - 6.5 * u * d, x, cy, x + 17 * u, cy + 6.5 * u * d] }, pass ? w : w + 3.4 * u, pass ? RED : PAPER, 1); } return; }
  for (const k of m.big ? [1, 1.62] : [1]) { const o = circle(x, cy, 19 * u * k, 7.4 * u * k); p.begin(41); p.line(o, w + 3.4 * u, PAPER, 1); p.begin(41 + c.step); p.line(o, k > 1 ? w * 0.8 : w, RED, 0.7); }
  void ctx;
}
export function drawMark(ctx: Ctx, p: Pen, c: Cam, m: Mark, y: number): void {
  if (m.edge) { const X = sx(c, m.x); ctx.save(); ctx.translate(X, y + 20); ctx.scale(0.5, 0.5); ctx.translate(-X, -y - 20); drawMark(ctx, p, c, { ...m, edge: false }, y); ctx.restore(); return; } // still to come: waits at the edge, half size
  const x = sx(c, m.x), s = clamp(m.strength), k = (m.kind === 'coneX' ? 10 : 13) * (0.78 + 0.3 * s) * (c.w / 390), cy = y + (m.bump ? 38 : 20) * (c.w / 390);
  p.halo = 0; p.amp = c.calm ? 0 : 0.8;
  const X = [[-k, -k * 0.8, 0, 0, k, k * 0.86], [k, -k * 0.86, 0, 0, -k * 1.02, k * 0.8]].map((q) => ({ closed: false, p: q.map((v, i) => v + (i % 2 ? cy : x)) }));
  const col = m.kind === 'coneX' ? '#b03500' : RED, w = (m.kind === 'coneX' ? 4.4 : 5.4) * (c.w / 390);
  ctx.globalAlpha = 0.55 + 0.45 * s;
  if (m.kind === 'o' && m.bump && !m.big) { // letting go now ends against something that hangs: the ring is broken open at the top, and there is the lid it would hit
    const ring: number[] = []; for (let i = 0; i <= 16; i++) { const a = -1.12 + (i / 16) * (Math.PI * 2 - 0.86), out = i === 0 ? 1.34 : i === 16 ? 0.72 : 1; ring.push(x + Math.cos(a) * k * 1.12 * out, cy + Math.sin(a) * k * 0.86 * out); }
    const o = { closed: false, p: ring }, tilt = -0.21, C = Math.cos(tilt), N = Math.sin(tilt), at = (a: number, b: number): [number, number] => [x + k * 0.1 + (a * C - b * N) * k, cy - k * 1.42 + (a * N + b * C) * k], line = (...q: [number, number][]): { closed: boolean; p: number[] } => ({ closed: false, p: q.flatMap(([a, b]) => at(a, b)) });
    const lid = line([-0.95, 0], [0, 0.03], [0.62, 0]), knock = [line([0.82, -0.3], [1.02, -0.5], [1.22, -0.7]), line([0.98, 0.16], [1.2, 0.12], [1.46, 0.08])]; // knock, knock. Both on one side, or it is a face
    p.begin(41); p.line(o, w + 3, PAPER, 1); p.line(lid, w + 3, PAPER, 1); p.begin(41 + c.step); p.line(o, w, col, 0.8); p.line(lid, w, col, 0.9); for (const q of knock) p.line(q, w * 0.62, col, 0.7);
  } else if (m.kind === 'o') {
    const o = circle(x, cy, k * 1.12, k * 0.86); p.begin(41); p.line(o, w + 3, PAPER, 1); p.begin(41 + c.step); p.line(o, w, col, 0.7);
    if (m.big) { const b = circle(x, cy, k * 2.15, k * 1.66); p.begin(43); p.line(b, w + 2, PAPER, 1); p.begin(43); p.line(b, w * 0.7, col, 0.7); } // there is more in this one
    if (s > 0.5) p.line(circle(x + 1, cy - 1, k * 1.2, k * 0.92), w * 0.45, col, 0.4);
  } else if (m.sleepy) { // the x has gone to sleep
    const f = cy + k * 0.35, q = [spline([[x - k * 1.25, f - k * 0.3], [x, f], [x + k * 1.25, f + k * 0.3]], false), spline([[x + k * 1.2, f - k * 0.34], [x, f], [x - k * 1.25, f + k * 0.28]], false)];
    p.begin(5); for (const l of q) p.line(l, w + 3, PAPER, 1); p.begin(9); for (const l of q) p.line(l, w, col);
    drawText(ctx, 'z', x + k * 0.8, cy - k * 0.2, 17, { color: col }); drawText(ctx, 'z', x + k * 1.6, cy - k * 0.8, 13, { color: col, seed: 3 });
  } else {
    p.begin(31); for (const l of X) p.line(l, w + 3, PAPER, 1); p.begin(33 + c.step); for (const l of X) p.line(l, w, col, 0.7);
    if (s > 0.6) for (const l of X) p.line({ closed: false, p: l.p.map((v, i) => v + (i % 2 ? -1.6 : 2.2)) }, w * 0.45, col, 0.4);
  }
  ctx.globalAlpha = 1;
}

// ---------- writing ----------
const STYLE: Record<PavementText['style'], { size: number; weight: number; color: string; top: number; stick: boolean; double?: boolean; max: number }> = {
  title: { size: 148, weight: 0.19, color: INK, top: 0.24, stick: false, max: 9 }, place: { size: 43, weight: 0.17, color: INK, top: 0.33, stick: false, max: 9 }, note: { size: 24, weight: 0.12, color: INK, top: 0.15, stick: false, max: 0.9 },
  excuse: { size: 29, weight: 0.13, color: INK, top: 0.2, stick: true, max: 0.92 }, score: { size: 54, weight: 0.142, color: INK, top: 0.3, stick: true, max: 0.94 },
  record: { size: 20, weight: 0.13, color: INK, top: 0.42, stick: false, max: 0.5 }, measure: { size: 31, weight: 0.14, color: WORD, top: 0.17, stick: false, double: true, max: 0.92 },
};
const KEEPS = 0.25; // metres from the left edge at which the rules hold a text (TEXT.margin)
const cache = new Shelf<{ c: HTMLCanvasElement }>(5e6);
interface Row { t: PavementText; text: string; x: number; y: number; w: number; h: number; size: number; st: (typeof STYLE)['title']; opts: TextOpts }
export interface Box { key: string; x: number; y: number; w: number; h: number; base: number }
// Room is made by leaving out, first how far home was, then the old record; only then by writing smaller. Nothing on the page goes under 18 px if it can be helped.
const FITS: [number, string[]][] = [[1, []], [0.94, []], [0.88, []], [1, ['homeWas']], [0.88, ['homeWas']], [0.88, ['homeWas', 'best']], [0.78, ['homeWas', 'best']], [0.68, ['homeWas', 'best']]];
export function drawTexts(ctx: Ctx, p: Pen, c: Cam, texts: PavementText[], look: Look, under: boolean, holes: [number, number][], lesson: boolean, tr: (k: string, v?: Record<string, string | number>) => string, low = 0): Box[] { // low: how far down a sloping street the ring reaches
  const u = Math.min(c.w / 390, (c.h - c.ground) / 255), D = c.h - c.ground, m = 16, floor = Math.min(c.h - c.bottom - 2, c.ground + D * 0.885); let rows: Row[] = []; if (texts.some((t) => t.style === 'excuse')) texts = texts.filter((t) => t.style === 'excuse' || t.style === 'score'); // he has the page to himself
  for (const [shrink, without] of FITS) { // the longest excuse, in Danish, on the shortest phone, still fits
    rows = [];
    const hole = holes.some(([a, b]) => b > -10 && a < c.w + 10), measured = texts.some((t) => t.style === 'measure' && t.key !== 'sandwich' && sx(c, t.x) > -c.w * 0.5 && sx(c, t.x) < c.w * 0.9);
    for (const t of texts) {
      if (t.key.startsWith('miss.') || t.key === 'sandwich' || t.key === 'shoved' || without.includes(t.key) || (lesson && t.style !== 'record')) continue; // on paper: houseNotes()
      if (measured && (t.style === 'place' || t.style === 'title')) continue; // one thing at a time
      let text = tr(t.key, t.vars); const st = t.style === 'score' && t.key !== 'score' ? { ...STYLE.score, size: 24, weight: 0.12 }  : t.key.startsWith('tonight.') ? { ...STYLE.note, size: 29, weight: 0.13, top: STYLE.place.top } : t.key === 'noPavement' ? { ...STYLE.note, color: WORD, weight: 0.14 } : STYLE[t.style], size = st.size * (t.style === 'title' && script.lang === 'fa' ? 0.8 : 1) * u * (t.style === 'excuse' || t.style === 'score' ? shrink : 1), opts: TextOpts = { weight: st.weight, color: look === 4 && st.color === INK && pens.ink === INK ? '#101a50' : inked(st.color), maxWidth: c.w * st.max - (st.stick ? m : 0), seed: text.length * 3 + 1, double: st.double, lineHeight: 1.02 };
      if (t.style === 'note') { text = sentences(text, size, opts); opts.maxWidth = even(text, size, opts); }
      if (t.style === 'excuse' && script.lang === 'fa') text = sentences(text, size, opts); // short sentences, and tall lines: one under the other
      const L = layout(text, size, opts); let x = sx(c, t.x);
      const right = Math.max(m, c.w - L.width - m), edge = KEEPS * c.ppm;
      if (fromRight()) x = t.style === 'record' ? x - L.width - 28 : x > right ? (t.t > 0.02 && !st.stick && x > c.w * 0.75 ? x : right) : x >= edge - 1 || (st.stick && x + L.width > -60) ? right : right + x - edge; // the first word is the one at the right: whole on the page from the first moment, it stands at that side for as long as others stand at the left, and leaves with the street
      else if (st.stick && x < c.w && x + L.width > -60) x = clamp(x, m, right); // what matters stays on the page
      if (x > c.w + 10 || x + L.width < -20) continue;
      rows.push({ t, text, x, y: (t.style === 'excuse' && under ? c.ground + holeDepth(c) + 22 * u : c.ground + D * st.top + (st.stick ? low : 0)) + (hole && t.style === 'place' ? 0.4 * c.ppm : 0), w: L.width, h: L.height, size, st, opts });
    }
    const stuck = rows.filter((r) => r.t.style === 'excuse' || r.t.style === 'score'); if (stuck.length > 1) { const x = Math.min(...stuck.map((r) => r.x)); if (!fromRight()) for (const r of stuck) r.x = x; } // one margin
    rows.forEach((r, i) => { // written underneath each other, never across
      for (let again = 0; again < 6; again++) for (let j = 0; j < i; j++) { const q = rows[j]; if (r.x < q.x + q.w + 8 && q.x < r.x + r.w + 8 && r.y < q.y + q.h && q.y < r.y + r.h) r.y = q.y + q.h + (r.t.key === 'score' ? 0.36 * r.size * 0.77 : q.t.key === 'score' ? 6 * u : 2 * u); }
    });
    if (rows.every((r) => r.t.style === 'title' || r.y + r.h <= floor)) break;
  }
  for (const r of rows) {
    if (r.t.style === 'record') { recordLine(p, c, sx(c, r.t.x)); r.x += 14; }
    const dur = Math.max(0.25, r.text.length * 0.022), rev = r.t.t < 0 ? 0 : clamp(r.t.t / dur + (c.calm ? 1 : r.t.style === 'title' ? 0.45 : 0)), base = r.y + r.size * 0.8;
    if (r.t.style === 'title') { unturn(ctx, r.x, r.x + r.w, () => titleMark(ctx, r.text, r.x, base, r.size, rev)); continue; }
    if (rev < 1) { drawText(ctx, r.text, r.x, base, r.size, { ...r.opts, reveal: rev }); continue; }
    const key = (turned.on ? 'T' : '') + r.text + '|' + r.size.toFixed(1) + r.opts.color + c.dpr + r.opts.maxWidth!.toFixed(0);
    let img = cache.get(key)?.c;
    if (!img) { img = canvas((r.w + 30) * c.dpr, (r.h + r.size) * c.dpr); const g = img.getContext('2d')!; g.scale(c.dpr, c.dpr); drawText(g, r.text, 10, r.size, r.size, r.opts); cache.put(key, { c: img }); }
    ctx.drawImage(img, r.x - 10, base - r.size, img.width / c.dpr, img.height / c.dpr);
  }
  return rows.map((r) => ({ key: r.t.key, x: r.x, y: r.y, w: r.w, h: r.h, base: r.y + r.size * 0.8 }));
}
/** Two short sentences that do not fit beside each other stand under each other. */
export function sentences(text: string, size: number, o: TextOpts): string { const wide = (s: string): number => measureText(s, size, { ...o, maxWidth: undefined }).width, two = text.split(/(?<=\.) /); return two.length === 2 && wide(text) > o.maxWidth! && two.every((s) => wide(s) <= o.maxWidth!) ? two.join('\n') : text; }
/** Two lines of about the same length, and not one long one and a lonely word. */
function even(text: string, size: number, o: TextOpts): number { const max = o.maxWidth!; if (text.includes('\n')) return max; const all = measureText(text, size, { ...o, maxWidth: undefined }).width; return all <= max || all > max * 1.9 ? max : Math.min(max, all * 0.58); }
export const clearTexts = (): void => cache.clear();
function titleMark(ctx: Ctx, text: string, x: number, y: number, size: number, rev: number): void { // the dot over the i is the x
  if (script.lang === 'fa') { // and in Persian it is the last of the two dots under the ی: the one he puts there when he has written everything else
    const wt = 0.165, k = size / 100, all = strokesOf(text, wt), body = all.filter((s) => !s.dot), dots = all.filter((s) => s.dot), left = dots.reduce((a, s) => (s.p[0]! < a.p[0]! ? s : a), dots[0]!); ctx.save(); ctx.translate(x, y - size * 0.03); ctx.scale(k, k); ctx.fillStyle = pens.ink;
    body.forEach((s, i) => stroke(ctx, s.p, wt * 100, 8 + i * 3, 1, 0.72, 0, clamp(rev * 1.25 - i * 0.15))); if (rev > 0.85) for (const s of dots) if (s !== left) stroke(ctx, s.p.map((v, i) => v + (i % 2 ? 1 : 7)), wt * 108, 5, 1, 0.7);
    if (rev > 0.95 && left) { const X = left.p[0]! - 6, Y = left.p[1]! + 7; ctx.fillStyle = RED; for (const q of [[-17, -15, -1, 0, 18, 15], [17, -17, 1, -1, -17, 17]]) stroke(ctx, poly(q.map((v, i) => v + (i % 2 ? Y : X)), false).p, 13, 5 + q[0]!, 1, 0.8); } ctx.restore(); return;
  }
  const w = { weight: 0.165, drunk: 0.8 }, i = text.indexOf('i'); let at = x;
  [...text].forEach((ch, k) => { const f = clamp(rev * text.length - k); if (f > 0) drawText(ctx, ch === 'i' ? 'ı' : ch, at, y, size, { ...w, seed: 8 + k * 3, reveal: f, color: pens.ink }); const m = measureText(ch === 'i' ? 'ı' : ch, size, w).width + size * (k === i || k === i - 1 ? 0.085 : 0.03); if (k === i && rev > 0.95) drawText(ctx, '×', at + m * 0.42, y - size * 0.47, size * 0.95, { weight: 0.13, drunk: 0.3, color: RED, align: 'center', seed: 5 }); at += m; });
}
function recordLine(p: Pen, c: Cam, x: number): void { // chalk, straight across
  p.halo = 0; p.amp = 1; const D = c.h - c.ground;
  for (let i = 0; i < 3; i++) { p.begin(60 + i); p.line({ closed: false, p: [x + i * 2.4 - 2, c.ground + 3, x - 8 + i * 2, c.ground + D * 0.26, x - 15 + i * 2, c.ground + D * 0.52, x - 22 + i * 2, c.ground + D * 0.78] }, 4.4 - i, i === 1 ? PAPER : '#fff', 0.9); }
  p.begin(66); p.line({ closed: false, p: [x + 6, c.ground + 4, x - 2, c.ground + D * 0.26, x - 9, c.ground + D * 0.52, x - 16, c.ground + D * 0.78] }, 1.4, INK, 0.6);
}
const bright = (hex: string): number => { const n = parseInt(hex.slice(1), 16), f = (s: number): number => (((n >> s) & 255) / 255) ** 2.2; return 0.2126 * f(16) + 0.7152 * f(8) + 0.0722 * f(0); }; // 0.16: as far from black as from white
export function undrawnNote(ctx: Ctx, c: Cam, o: ObstacleView, text: string, look: Look, pale: boolean): void { // pale: whatever the colours say, the paper up there is bare tonight. In pencil, on the quiet strip above it
  const w = o.w * c.ppm, size = clamp(w / 4.1, 13, 19) * (c.w / 390), L = layout(text, size, { weight: 0.1, maxWidth: w + 8, lineHeight: 0.98 });
  drawText(ctx, text, sx(c, o.x) + w / 2, c.ground - 9 - (L.lines.length - 1) * L.lh, size, { color: pens.ink !== INK ? pens.ink : !pale && bright(PAL[look].fence) < 0.16 ? '#ffe2b8' : '#1f2338', weight: 0.1, align: 'center', maxWidth: w + 8, seed: 5, lineHeight: 0.98 });
}
// The house answers: the same slip of paper that will hang on the fridge, slapped on the wall, still on the screen for as long as it takes to read.
// The one about the sandwich is a label on a string. It hangs from the sandwich in his hand, and waits until the house has finished.
export function houseNotes(ctx: Ctx, p: Pen, c: Cam, texts: PavementText[], look: Look, hand: [number, number] | undefined, tr: (k: string) => string): void {
  const u = c.w / 390, sand = texts.find((t) => t.key === 'sandwich'), note = texts.find((t) => t.key.startsWith('miss.') && t.still !== undefined);
  const paper = (text: string, size: number, max: number, small: boolean): [HTMLCanvasElement, number, number] => {
    const o: TextOpts = { weight: 0.125, maxWidth: max * u, lineHeight: 1.0, seed: 4, color: look === 4 ? '#101a50' : INK }; if (script.lang === 'fa') text = sentences(text, size, o); const L = layout(text, size, o), W = Math.max((small ? 60 : 110) * u, L.width + (small ? 26 : 34) * u), H = L.height + (small ? 26 : 38) * u, key = (turned.on ? 'T' : '') + 'slip' + look + text + c.dpr + u.toFixed(2); let img = cache.get(key)?.c;
    if (!img) {
      img = canvas((W + 20) * c.dpr, (H + 24) * c.dpr); const g = img.getContext('2d')!, was = p.ctx; g.scale(c.dpr, c.dpr); g.translate(8, 14); p.ctx = g; p.halo = 0; p.mono = ''; p.amp = 0; p.begin(2);
      const slip = poly([1, 2, W * 0.5, 0, W, 3, W - 2, H * 0.5, W + 1, H - 1, W * 0.55, H, 0, H - 3, 2, H * 0.5]);
      p.fill(moved(slip, 3, 4), look === 3 ? '#0f0b38' : 'rgba(60,40,70,.28)'); p.fill(slip, look === 4 || small ? '#fff' : '#ffe98f'); if (look !== 4 && !small) { g.globalAlpha = 0.5; p.scrib(slip, '#ffdc5e', 5, 17, 1.12, 8); g.globalAlpha = 1; } p.line(slip, 1.8 * u, look === 4 ? BIRO : INK);
      if (!small) { p.shape(circle(W / 2, 1, 7.5 * u), RED, 1.8 * u); p.line(S(`${W / 2 - 3},-1 ${W / 2 - 1},-3 ${W / 2 + 2},-3`), 1.8, '#fff'); }
      drawText(g, text, (small ? 13 : 17) * u, (small ? 9 : 15) * u + size * 0.86, size, { ...o, box: W - (small ? 26 : 34) * u }); p.ctx = was; cache.put(key, { c: img });
    }
    return [img, W, H];
  };
  const put = (img: HTMLCanvasElement, W: number, H: number, x: number, y: number, rot: number, k: number): void => { if (k <= 0.02) return; ctx.save(); ctx.translate(x + W / 2, y); ctx.rotate(rot); ctx.scale(k, k); ctx.drawImage(img, -W / 2 - 8, -14, img.width / c.dpr, img.height / c.dpr); ctx.restore(); void H; };
  const sorry = texts.find((t) => t.key === 'shoved' && t.t < 2.8);
  if (sorry && !note) { // what the thing says when it makes room. Above the wall, because the pavement is needed for the thumb
    const [img, W, H] = paper(tr('shoved'), 21 * u, 190, true), out = seg(sorry.t, 2.5, 2.8), x = clamp(sx(c, sorry.x) - W * 0.2, 14 * u, c.w - W - 14 * u); put(img, W, H, x, c.ground - 2.2 * c.ppm - H - out * out * 40, 0.03 - out * 0.3, c.calm ? 1 : back(clamp(sorry.t / 0.16)) * (1 - out));
  }
  if (note) { // pinned: it unfolds from the pin, inside the picture from the first moment
    const s = note.still!, [img, W, H] = paper(tr(note.key), 27 * u, 236, false), x = c.w - W - 14 * u, y = Math.max(c.h * 0.16, c.ground - 3.05 * c.ppm - H), out = seg(s, 0.94, 1);
    put(img, W, H, x, y - out * out * 60, -0.03 + out * 0.35, c.calm ? 1 : lerp(0.3, 1, smooth(s / 0.06)));
  } else if (sand && hand && sand.t < 5.4) { // a luggage label, behind him. Out of the way of anything that hangs
    const [img, W, H] = paper(tr('sandwich'), 18 * u, 88, true), x = Math.max(6 * u, hand[0] - W - 4 * u), y = hand[1] - 0.62 * c.ppm - H, ex = x + W * 0.5;
    p.halo = 0; p.mono = ''; p.amp = 0; p.begin(8); p.line(spline([[ex, y + H - 4], [ex + 5 * u, (y + H + hand[1]) / 2], [hand[0] - 5 * u, (y + H + hand[1]) / 2 + 6 * u], [hand[0], hand[1]]], false), 2.2 * u, look === 4 ? BIRO : look === 3 ? '#fff8ea' : INK, 0.9);
    put(img, W, H, x, y, 0.05, 1); p.fill(circle(ex, y + H - 6 * u, 2.6 * u), INK);
  }
}

// ---------- the red pencil: this is what it was, and this is where it went wrong ----------
export function redPencil(p: Pen, c: Cam, t: number, x: number, y: number, rx: number, ry: number): void {
  const k = c.calm ? 1 : seg(t, 0.02, 0.26), a = c.calm ? 1 : seg(t, 0.2, 0.36); if (k <= 0) return;
  p.halo = 0; p.amp = 1.6; const pts: number[][] = [];
  for (let i = 0; i <= 26; i++) { const an = -2.2 + (i / 26) * Math.PI * 4.15, g = 1 + 0.05 * Math.sin(i * 0.9) + (i > 13 ? 0.055 : 0); const cs = Math.cos(an), sn = Math.sin(an); pts.push([x + Math.sign(cs) * Math.abs(cs) ** 0.74 * rx * g, y + Math.sign(sn) * Math.abs(sn) ** 0.74 * ry * g]); }
  const loop = spline(pts, false); p.begin(70); p.line(loop, 6.6, PAPER, 0.9, 0, k); p.begin(70); p.line(loop, 4.4, RED, 0.5, 0, k);
  if (a > 0) {
    const side = x > c.w * 0.45 ? -1 : 1, ex = x + side * rx * 0.8, ey = y - ry * 0.92, q = spline([[ex + side * 74, ey - 78], [ex + side * 34, ey - 76], [ex + side * 9, ey - 12]], false);
    p.line(q, 7, PAPER, 1, 0, a); p.line(q, 4.8, RED, 0.6, 0, a);
    if (a > 0.9) { const h1 = { closed: false, p: [ex + side * 27, ey - 19, ex + side * 14, ey - 12, ex + side * 5, ey - 6] }, h2 = { closed: false, p: [ex + side * 1, ey - 33, ex + side * 3, ey - 18, ex + side * 5, ey - 6] }; p.line(h1, 4.8, RED); p.line(h2, 4.8, RED); }
  }
}

// what comes next, a blink before it does: a torn corner at the edge of the page, with a quick red picture and an arrow. It hangs above everything it announces
const SIGNS: Partial<Record<ObstacleView['id'], [string, number][]>> = {
  barrier: [['-9,-27! 9,-27! 9,10! -9,10! z', 3.4], ['-8,-8 8,-19', 3.6], ['-8,6 8,-5', 3.6], ['0,10 0,22', 3.4], ['-10,23 10,22', 3.6], ['-3,-34 4,-34', 5]],
  crossout: [['-15,-20 15,-25 -16,-12 16,-14 -16,-3 16,-4 -15,8 16,6 -14,20 15,18', 3.8], ['-13,-24 14,20', 3], ['13,-26 -14,21', 3]],
  jogger: [['0,-31 -7,-25 0,-18 7,-25 0,-31 z', 3.4], ['0,-17 2,2', 3.8], ['2,2 -9,9 -12,21', 3.6], ['2,2 11,9 19,14', 3.6], ['1,-12 -10,-6 -15,-12', 3.4], ['1,-12 10,-3 16,-8', 3.4]],
};
export function comingUp(ctx: Ctx, p: Pen, c: Cam, id: ObstacleView['id'], show: number): void {
  const what = SIGNS[id]; if (!what || show <= 0) return; const k = c.w / 390, W = 74, y = c.ground - 2.3 * c.ppm;
  ctx.save(); ctx.translate(c.w - W * k * (c.calm ? 1 : show), y); ctx.scale(k, k); p.halo = 0; p.mono = ''; p.amp = 0; p.begin(6);
  const tag = poly([5, -39, 40, -42, W + 12, -40, W + 12, 36, 42, 38, 3, 35, 9, 14, 0, -4, 8, -22]); p.fill(moved(tag, -2, 4), 'rgba(40,24,60,.3)'); p.fill(tag, '#fffdf4'); p.line(tag, 2.2, INK);
  for (const [s, w] of what) p.line(moved(S(s), 50, 3), w, RED, 0.8);
  p.line(S('30,1 21,0 12,1'), 3.4, RED); p.line(S('18,-6 11,1! 18,8'), 3.4, RED); ctx.restore(); // it comes from there, this way
}
// how close that was. Centimetres are written on the pavement, like at the door, with a tick up to the thing as it moves off
export function nearMisses(ctx: Ctx, p: Pen, c: Cam, list: { x: number; y: number; cm: number; t: number }[], gy: (x: number) => number): void {
  const n = list.filter((q) => q.t <= 1.25).sort((a, b) => a.t - b.t)[0]; if (!n) return; // the latest
  const u = c.w / 390, size = 27 * u, x = 16 * u, y = c.ground + (c.h - c.ground) * 0.17, gone = seg(n.t, 1.05, 1.25), to = sx(c, n.x), text = n.cm + ' cm'; ctx.globalAlpha = 1 - gone;
  drawText(ctx, text, x, y + size * 0.8, size, { weight: 0.15, color: pens.red, seed: 4 + n.cm, drunk: 0.6, reveal: c.calm ? 1 : clamp(n.t / 0.16) });
  if (to > -30 * u) { p.halo = 0; p.mono = ''; p.amp = 0; p.begin(5); const X = Math.max(to, 3), Y = gy(n.x) + 5 * u, s = x + 12 * u; p.line(spline([[s, y - 1], [(s * 2 + X) / 3, y - 7 * u], [X, Y]], false), 3 * u, WORD, 0.7); p.line(spline([[X - 7 * u, Y + 5 * u], [X, Y, 1], [X + 7 * u, Y + 6 * u]], false), 3 * u, WORD, 0.7); }
  ctx.globalAlpha = 1;
}
// after the first fall ever: a thumb that taps, and the word
export function again(ctx: Ctx, p: Pen, c: Cam, t: number, text: string, boxes: Box[]): void { // on the last row, beside how far home was. The word only where there is room for it
  const u = c.w / 390, size = 22 * u, w = measureText(text, size, { weight: 0.15 }).width, rtl = fromRight(), x = rtl ? 48 * u : c.w - 48 * u, score = boxes.find((b) => b.key === 'score'), last = boxes.find((b) => b.key === 'homeWas') ?? boxes[boxes.length - 1], under = score ? score.y + score.h + 25 * u : 0;
  const base = Math.min(Math.max(last ? last.base : 0, under), c.h - 26 * u), tap = c.calm ? 0.4 : Math.max(0, Math.sin(t * 5)) ** 2, left = rtl ? x + 26 * u : x - 24 * u - w;
  if (boxes.every((b) => (rtl ? b.x - 16 * u > left + w : b.x + b.w + 16 * u < left) || b.y > base + 6 * u || b.y + b.h < base - size * 0.8)) drawText(ctx, text, left, base, size, { weight: 0.15, color: INK, seed: 3 });
  p.halo = 0; p.mono = ''; p.amp = c.calm ? 0 : 0.6; p.begin(3); ctx.save(); ctx.translate(x, base + (2 + tap * 7) * u); ctx.scale(u, u); drawThumb(p, tap > 0.55); ctx.restore();
}
function drawThumb(p: Pen, pressed: boolean): void {
  const g = '#3b3f52'; p.shape({ ...S('-15,64! -17,22 -16,2 0,-12 16,2 17,24 30,34 34,64!'), closed: true }, '#fff', 4, g, 0, 0); p.line(S('-8,2 0,-6 9,2 8,14 -7,14 z'), 2.6, g); p.line(S('-9,30 0,33 9,30'), 2.4, g); p.line(S('-8,38 0,41 8,38'), 2.4, g);
  if (pressed) for (const k of [-1, 0, 1]) p.line({ closed: false, p: [k * 20, -20 + Math.abs(k) * 7, k * 23, -25 + Math.abs(k) * 7, k * 26, -30 + Math.abs(k) * 7] }, 4, g);
}
// the artist helps, once: a pencil thumb, pressing for as long as is needed
export function thumb(ctx: Ctx, p: Pen, c: Cam, q: { x: number; xEnd: number; down: boolean }, t: number): void {
  const a = sx(c, q.x), b = sx(c, q.xEnd), y = c.ground + 74, u = c.w / 390, g = '#3b3f52', dip = q.down ? 5 : c.calm ? 0 : Math.abs(Math.sin(t * 3)) * -9; p.halo = 0; p.mono = ''; p.amp = c.calm ? 0 : 0.6;
  p.begin(3); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([9, 9]); ctx.beginPath(); ctx.moveTo(a, y - 6); ctx.lineTo(b, y - 6); ctx.stroke(); ctx.setLineDash([]);
  p.line({ closed: false, p: [b, y - 4, b + 1, y - 20, b, y - 38] }, 4, g, 1); p.line({ closed: false, p: [b - 10, y - 26, b - 4, y - 33, b, y - 39] }, 4, g); p.line({ closed: false, p: [b + 10, y - 26, b + 4, y - 33, b, y - 39] }, 4, g); // and let go here
  const X = q.down ? clamp(c.w * 0.2, a, b) : a; ctx.save(); ctx.translate(X, y + dip); ctx.scale(u, u);
  drawThumb(p, q.down); ctx.restore();
}
export function plank(p: Pen, w: number, lw: number): void { p.shape(poly([-16, -7, w + 16, -9, w + 18, 1, -14, 2]), '#e0a25e', lw); if (p.halo <= 0) { p.line({ closed: false, p: [6, -4, w * 0.4, -3, w - 10, -5] }, lw * 0.6, '#a8673a'); for (const x of [-8, w + 9]) p.fill(circle(x, -3, 2), '#17131f'); } }
