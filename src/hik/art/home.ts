// The end (docs/FUN.md 3.3). Quiet and exact. Nothing here is a joke until the very last word.
import type { GameView } from '../contract';
import { type Cam, sx } from './ground';
import { type Pose, stand } from './hik';
import { type HousePose, restPose } from './house';
import { circle, clamp, type Ctx, hash, lerp, moved, type Pen, poly, S, seg, smooth, spline } from './pen';
import { INK, isBiro, type Look } from './places';
import { drawText, fromRight, measureText } from './lettering';

type Home = NonNullable<GameView['home']>;
const NIGHT = '#14112f', LIGHT = '#ffe36b';
// seconds into 'dark'
const T = { sorry: 0.6, slip: 2.4, street: 3.4, streetFor: 4.0, down: 4.3, left: 6.0, right: 7.5, porch: 9.2, score: 10.4 };
const ease = (t: number, a: number, b: number): number => smooth(seg(t, a, b));

/** Where the camera stands. It comes closer while he holds his breath, and goes back when he does not need us any more. */
export function staged(v: GameView): GameView {
  const h = v.house, m = v.home; if (!h || (!m && !v.hik.homing)) return v; const W0 = v.streetW, near = { x: v.hik.x - 1.7, w: 6.1 }, whole = { x: h.x - 1.95, w: 7.1 }, street = { x: h.x - 2.75, w: 8.7 }, first = 0.45 * ease(60 - (h.keyCm ?? 60), 0, 60); let x: number, w: number;
  const go = (a: { x: number; w: number }, b: { x: number; w: number }, k: number): void => { x = lerp(a.x, b.x, k); w = lerp(a.w, b.w, k); }, base = { x: v.camX, w: W0 };
  if (!m) go(base, near, first); else { const k = 0.45 + 0.55 * ease(m.phase === 'lock' ? m.t : m.held, 0, 5), at = { x: lerp(base.x, near.x, k), w: lerp(W0, near.w, k) }; if (m.phase === 'lock') go(at, at, 0); else if (m.phase === 'in') go(at, whole, ease(m.t, 1.4, 4.4)); else if (m.phase === 'dark') go(whole, street, ease(m.t, 3, 11)); else if (m.phase === 'hic') go(street, street, 0); else go(street, base, ease(m.t, 0.6, 4.4)); }
  return { ...v, camX: x!, streetW: w! };
}
/** 0 as always, 1 night. */
export function nightOf(m: Home | undefined): number { if (!m || m.phase === 'lock' || m.phase === 'in') return 0; if (m.phase === 'dark') return 0.55 * ease(m.t, T.street, T.street + T.streetFor) + 0.2 * ease(m.t, T.left, T.right + 0.4) + 0.25 * ease(m.t, T.porch, T.porch + 0.25); return m.phase === 'hic' ? 1 : 1 - ease(m.t, 0.2, 2.6); }

/** All the windows in the street. They came to look when it clicked. Now they go to bed, the furthest first. */
export function panes(ctx: Ctx, p: Pen, c: Cam, v: GameView, list: [number, number, number, number, number, boolean, string][], look: Look): void {
  const m = v.home!, mid = sx(c, v.house!.x + 1.6), a = sx(c, v.house!.x - 0.25), b = sx(c, v.house!.x + 3.45), up = m.phase === 'lock' ? m.t : m.phase === 'in' ? m.held + m.t : 99; p.halo = 0; p.amp = 0; p.mono = '';
  for (const [x, y, w, h, k, far, kind] of list) {
    if (!far && x > a && x < b && y > c.ground - 3.6 * c.ppm) continue; const d = clamp(Math.abs(x - mid) / (c.w * 0.62)), r = hash(k * 7, 5), onAt = 0.9 + d * 2.4 + r * 0.7, offAt = T.street + (1 - d) * (T.streetFor - 0.6) + r * 0.6, t = m.phase === 'dark' ? m.t : m.phase === 'lock' || m.phase === 'in' ? 0 : 99, on = up > onAt && t < offAt, bow = ease(t, offAt - 0.7, offAt - 0.2), come = ease(up, onAt, onAt + 0.35);
    p.begin(k);
    if (kind === 'lamp') { if (on) p.fill(circle(x, y, 5), '#fff3b0'); continue; } if (kind === 'face') { if (!on) continue; const s = w; for (const e of [-9, 9]) { p.shape(circle(x + e * s, y, 7 * s, 7 * s * (1 - bow * 0.9)), '#fff', 2, '#1a1440', 0, 0); p.fill(circle(x + e * s + clamp((mid - x) / 60, -1, 1) * 2.6 * s, y + s, 3 * s * (1 - bow)), '#1a1440'); } continue; }
    const sx1 = x + (r - 0.5) * 60, sy = (3.7 + 2.5 * hash(k, 5)) * c.ppm, high = c.ground - sy - (sx1 > c.w * 0.44 && sy < 5 * c.ppm ? 1.4 * c.ppm : 0); // over the roofs, and not on her slip of paper
    const W = w * 0.45, H = h * 0.44, u = w / 50; ctx.fillStyle = on ? LIGHT : '#12143f'; if (!on && up < onAt) continue; ctx.fillRect(x - W, y - H, W * 2, H * 2); if (!on) { ctx.strokeStyle = '#46509c'; ctx.lineWidth = 1; ctx.strokeRect(x - W, y - H, W * 2, H * 2); if (t < 99 && !c.calm) { const s = seg(t, offAt, offAt + 0.5); if (s > 0) star(p, sx1, high, 3.2 * s, k); } else star(p, sx1, high, 3.2, k); continue; }
    ctx.save(); ctx.beginPath(); ctx.rect(x - W, y - H, W * 2, H * 2); ctx.clip(); if (far) { ctx.translate(0, y * 2); ctx.scale(1, -1); } const Y = y + h * 0.12 + (1 - come + bow) * h * 0.7, dark = '#3a2348', who = Math.floor(r * 4); p.fill(circle(x, Y, 9.5 * u, 10.5 * u), dark); p.fill(spline([[x - 17 * u, Y + h * 0.5], [x - 12 * u, Y + 13 * u], [x, Y + 9 * u], [x + 12 * u, Y + 13 * u], [x + 17 * u, Y + h * 0.5]], true), dark); if (who === 0) p.fill(moved(S('-10,-3! -7,-15 4,-20 14,-14 18,-4! 15,-3! 10,-9 z'), x, Y, 0, u), dark); else if (who === 1) for (const q of [-9, -3, 3, 9]) p.fill(circle(x + q * u, Y - 9 * u, 4.4 * u), dark); else if (who === 2) p.fill(moved(S('-9,-4! -8,-15! -2,-9 2,-9 8,-15! 9,-4! z'), x, Y, 0, u), dark); ctx.restore();
  }
  void look;
}
function star(p: Pen, x: number, y: number, r: number, k: number): void { if (r < 0.4) return; p.begin(k); p.line({ closed: false, p: [x - r, y, x, y, x + r, y] }, 1.5, '#fff3d6'); p.line({ closed: false, p: [x, y - r, x, y, x, y + r] }, 1.5, '#fff3d6'); }

// ---------- him ----------
export interface There { x: number; y: number; pose?: Pose; inside: boolean; scale: number }
/** Where he is and what he does. x, y in metres from her left wall. */
export function himAt(v: GameView, o: Pose): There {
  const m = v.home!, t = m.t, r: There = { x: v.hik.x - v.house!.x, y: 0, pose: o, inside: false, scale: 1 }, sway = (k: number): number => Math.sin(k * 1.1) * 0.02; Object.assign(o, { ...stand(), hats: o.hats, shoes: o.shoes, carry: '', sandwich: false, face: o.face }); o.mugL = true; o.noMug = true; o.handL = [-20, 12]; o.legs = 30;
  const steps = (k: number): void => { const s = k * Math.PI * 2; o.footL = [Math.sin(s) * 13, Math.max(0, Math.cos(s)) * 14, 0]; o.footR = [-Math.sin(s) * 13, Math.max(0, -Math.cos(s)) * 14, 0]; o.lean = Math.sin(s * 0.5) * 0.09; o.hat[2] = 0.14 + o.lean; };
  if (m.phase === 'lock' || (m.phase === 'in' && t < 2.0)) {
    const rel = m.phase === 'in' ? t : -1, held = 1 - ease(rel, 0, 0.42), click = m.phase === 'lock' ? ease(t, 0, 0.09) : 1, back = ease(rel, 1.0, 1.35); // he lets go. It is quiet
    o.held = held; o.cover = 0; o.cheekL = o.cheekR = 13.5 * held; o.red = 0.75 * held; o.body = lerp(71, 50, held); o.wide = lerp(1, 1.26, held); o.legs = lerp(30, 17, held); o.hat = [0, 13 * held, 0.1]; o.lean = 0.06 + sway(v.t) * (1 - held); o.eyes = held > 0.5 ? 'wide' : rel < 0.95 ? 'pop' : 'droop'; o.mouth = held > 0.5 ? 'puff' : rel < 0.95 ? 'dots' : 'smile'; o.lookX = rel < 0 ? 0.9 : rel < 0.95 ? 0 : 1; o.lookY = rel < 0 ? 0 : rel < 0.95 ? -0.9 : -0.2;
    o.item = back < 0.5 ? 'key' : ''; const hx = 22 * o.wide + o.lean * 38, X = lerp(27, 47, click), Y = lerp(84, 97, click) - (o.legs + 38 * o.body / 71); o.handR = [lerp(X - hx, 20, back), lerp(Y, 6, back)]; o.elbowR = 5; o.handL = [-20, lerp(12, 6, held)];
    if (rel > 1.3) { const q = ease(rel, 1.35, 1.7); o.handR = [lerp(o.handR[0], 4, q), lerp(o.handR[1], 66, q)]; if (rel > 1.68) { o.noHat = true; o.hatHand = true; const d = ease(rel, 1.7, 2.0); o.handR = [lerp(4, 24, d), lerp(66, 8, d)]; } } // nobody told him to take it off
    return r;
  }
  if (m.phase === 'in') { o.noHat = true; o.hatHand = true; o.handR = [24, 8]; o.eyes = 'droop'; o.mouth = 'smile'; o.lookX = 0.8; o.lookY = 0; const k = seg(t, 2.0, 2.95); steps(k * 2); r.x = lerp(r.x, 0.38, k); r.y = 0.56 * (0.5 * smooth(k * 2.2) + 0.5 * smooth(k * 2.2 - 1.2)); if (t > 2.95) { const d = ease(t, 2.95, 3.5); r.inside = true; r.y = 0; r.x = 0.41 + 0.05 * d; r.scale = lerp(0.98, 0.84, d); steps(d); o.lookX = 0.2; } if (t > 4.1) r.pose = undefined; return r; }
  if (m.phase === 'dark' || m.phase === 'hic') { r.pose = undefined; return r; }
  // and then. Somebody has to
  o.shoes = true; o.mugL = false; o.bag = true; o.handL = [-23, -4]; o.elbowL = -4; o.handR = [17, -6]; o.item = ''; o.eyes = 'droop'; o.mouth = 'think'; if (t < 0.75) { r.pose = undefined; return r; }
  if (t < 1.25) { const d = ease(t, 0.75, 1.25); r.inside = true; r.x = 0.41; r.scale = lerp(0.86, 0.98, d); steps(d); return r; }
  const k = seg(t, 1.25, 2.5); r.x = lerp(0.38, r.x, k); r.y = 0.56 * (1 - smooth(k * 1.6)); if (k < 1) steps(k * 2); o.lookX = -0.6; if (t > 2.9) { o.eyes = 'pop'; o.mouth = 'dots'; o.lookX = 0; o.hat[1] = 9 * Math.sin(seg(t, 2.9, 3.15) * Math.PI); }
  if (t > 3.3) { o.lookX = 1; o.lookY = 0; o.lean = 0.07; } if (t > 4.0) { const q = ease(t, 4.0, 4.3); o.handR = [lerp(17, 27, q), lerp(-6, 27, q)]; o.elbowR = 9; o.lookX = 0.8; o.lookY = lerp(0, 0.75, q); o.mouth = 'flat'; o.lean = 0.02; } if (t > 5.0) { o.lookX = 0; o.lookY = 0; o.eyes = 'level'; } return r; // the door. The hand. Us
}
/** What she does. */
export function herPose(v: GameView, calm: boolean): HousePose {
  const o = restPose(), m = v.home!, t = m.t, breath = calm ? 0 : Math.sin(v.t * 1.3) * 0.006; o.ready = v.house!.ready ?? 0; o.sock = !!v.house!.sock || m.phase === 'out'; o.lookX = -1; o.lookY = 0.9; o.lid = 0;
  if (m.phase === 'lock') { o.lid = 0.12 * ease(t, 1.2, 3); o.bend = -0.035 * ease(t, 0.6, 4); } // she holds hers as well
  else if (m.phase === 'in') { o.bend = -0.035 * (1 - ease(t, 0.4, 1.4)); o.lid = 0.12; o.door = ease(t, 1.45, 1.95) * (1 - ease(t, 3.6, 4.05)); o.lookX = lerp(-1, -0.5, ease(t, 2, 3)); o.handle = 0.8 * Math.sin(seg(t, 1.3, 1.5) * Math.PI); o.squash = 0.012 * Math.sin(seg(t, 4.0, 4.3) * Math.PI); }
  else if (m.phase === 'out') { o.lookX = -0.9; o.lookY = 0.8; o.lid = t < 2.9 ? 0.5 : 0; o.door = ease(t, 0.35, 0.75) * (1 - seg(t, 2.8, 2.88)); o.squash = t > 2.86 ? 0.07 * Math.sin((t - 2.86) * 26) * Math.exp(-(t - 2.86) * 7) : 0; }
  else { if (m.phase === 'hic' || t > T.down) o.lights = [0, 1, 1, 0]; o.squash = breath; o.lookY = 0.4; o.lookX = -0.4; o.lid = lerp(0.12, 1.36, ease(t, 2.6, 3.8)); if (m.phase === 'hic') o.lid = 1.36; } return o;
}
/** Everything that still gives light, on top of the night. Origin: her left wall, cm. */
export function lights(ctx: Ctx, p: Pen, v: GameView, lw: number, calm: boolean): void {
  const m = v.home!; if (m.phase === 'lock' || m.phase === 'in') return; const dark = m.phase === 'dark' ? m.t : 99, hic = m.phase === 'hic' ? m.t : -1, out = m.phase === 'out' ? m.t : -1; p.halo = 0; p.mono = ''; p.amp = 0; const n = nightOf(m);
  const win = (x: number, y: number, w: number, h: number, col: string, f?: () => void): void => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, w, h); f?.(); ctx.restore(); p.begin(3); p.line(poly([x, y, x + w, y, x + w, y + h, x, y + h]), lw, INK); };
  const him = (x: number, y: number, k: number, hat: number, lie = 0): void => { const c = '#4a2a3c'; ctx.save(); ctx.translate(x, y); ctx.rotate(-lie * 1.45); ctx.scale(k, k); p.fill(S('-24,2 -27,-30 -20,-64 0,-72 20,-64 26,-30 24,2 z'), c); if (hat >= 0) p.fill(moved(S('-24,-66! -14,-70 -4,-104 4,-104 14,-70 26,-64! z'), hat * 34, -hat * 26 + (hat > 0.6 ? (hat - 0.6) * 190 : 0), hat * 1.3), c); if (hat !== 0) { p.line(S('-2,-70 -6,-82 2,-86 1,-78'), 4, c); p.line(S('4,-70 9,-80 13,-78'), 4, c); } if (hat > 0 && hat < 1) p.line({ closed: false, p: [18, -46, 28 + hat * 10, -60, 14 + hat * 26, -78 - hat * 14] }, 8, c, 1); ctx.restore(); };
  const t = dark < 99 ? dark : 0, blind = '#ffb54a';
  if (dark < T.down) win(150, -142, 86, 60, LIGHT, () => { if (t > 0.5 && t < 2.3) him(lerp(136, 262, seg(t, 0.5, 2.3)), -80 - (calm ? 0 : Math.abs(Math.sin(t * 7)) * 2), 0.6, 0);
    if ((v.house!.ready ?? 0) > 0) for (const s of [1, -1]) { const X = s > 0 ? 150 : 236; p.shape(spline([[X, -142, 1], [X + s * 25, -142, 1], [X + s * 17, -116], [X + s * 6, -108], [X + s * 9, -84, 1], [X, -84, 1]], true), '#ff8ab3', lw * 0.7); } p.line(poly([193, -142, 193, -82], false), lw * 0.8); for (let i = 0; i < 5; i++) p.fill(circle(154 + i * 20, -86, 7), i % 2 ? '#ff4b8b' : '#0a8f57'); });
  const eyes = ease(t, 2.6, 3.8); if (eyes > 0.95) {
    if (dark < T.left) win(80, -240, 64, 64, blind, () => { const k = seg(t, 4.0, 4.6), h = seg(t, 4.7, 5.35); if (t > 3.9) him(lerp(66, 110, k), -172, 0.62, h); }); // up the stairs, and the hat goes on its hook
    if (dark < T.right) win(190, -240, 64, 64, blind, () => { const k = seg(t, 5.6, 6.2), l = ease(t, 6.5, 7.1); if (t > 5.5) him(lerp(174, 218, k) + 26 * l, -172 - 4 * l, 0.62, -1, l); }); }
  if (hic >= 0) { const j = calm ? 0 : Math.sin(clamp(hic / 0.28) * Math.PI) * 12; if (hic > 0.05) win(190, -240, 64, 64, blind, () => { him(224, -168 - j, 0.62, -1, 0.02); }); if (hic < 4) { ctx.globalAlpha = Math.min(1, 4 - hic); drawText(ctx, 'hik', 262, -262 - 12 * smooth(hic), 42, { weight: 0.15, color: '#fff3d6', seed: 4, reveal: calm ? 1 : clamp(hic / 0.14) }); ctx.globalAlpha = 1; } }
  if (n > 0.01 && (dark < T.porch || out > 0.15)) { // it has been on in every picture until now
    const x = -4, y = -172, g = 0.6 + 0.4 * n; for (const [r, a] of [[150, 0.07], [96, 0.1], [52, 0.16]]) { ctx.globalAlpha = a * g * Math.min(1, n * 2); p.fill(circle(x, y + 10, r, r * 0.94), '#ffd66b'); } ctx.globalAlpha = 0.22 * n; p.fill(poly([-15, y + 18, 7, y + 18, 64, 2, -88, 2]), '#ffe36b'); ctx.globalAlpha = 1; p.shape(poly([x - 9, y + 8, x - 6, y - 12, x + 6, y - 12, x + 9, y + 8]), '#fff3a0', lw * 0.8); }
}
/** The real one. First everything turns blue, or a yellow sky turns to mud; then it is multiplied, so that what was light stays a little lighter and what was dark is gone. Moonlight falls on her roof and on the pavement. */
export function night(ctx: Ctx, c: Cam, n: number, at: number, calm: boolean, t: number, free: (x: number, y: number) => boolean): void {
  if (n < 0.01) return; const all = (): void => ctx.fillRect(-2, -2, c.w + 4, c.h + 4), G = c.ground / c.h, fall = (...q: [number, string][]): CanvasGradient => { const g = ctx.createLinearGradient(0, 0, 0, c.h); for (const [k, col] of q) g.addColorStop(k, col); return g; };
  ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.8 * n; ctx.fillStyle = '#3a45d0'; all();
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = n; ctx.fillStyle = fall([0, '#0b0d30'], [0.3, '#171c57'], [G - 0.02, '#36429a'], [G + 0.02, '#2c3684'], [1, '#0e1140']); all();
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2 * n; const moon = ctx.createRadialGradient(at, c.ground - 3.2 * c.ppm, 0, at, c.ground - 3.2 * c.ppm, 5.2 * c.ppm); moon.addColorStop(0, '#6f86ff'); moon.addColorStop(1, 'rgba(111,134,255,0)'); ctx.fillStyle = moon; all();
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff6df'; const lo = c.h * 0.34, hi = c.ground - 2.2 * c.ppm;
  for (let i = 0; i < 64; i++) { const x = hash(i, 91) * c.w, y = lo + (hi - lo) * hash(i, 92) ** 0.8, r = 0.5 + 1.15 * hash(i, 93) ** 3; if (!free(x, y)) continue; ctx.globalAlpha = clamp(n * 2.2 - 1.2 * hash(i, 94)) * (0.35 + 0.55 * hash(i, 95)) * (calm ? 1 : 0.8 + 0.2 * Math.sin(t * (0.6 + hash(i, 96)) + i)); ctx.beginPath(); ctx.arc(x, y, r * c.w / 390, 0, 7); ctx.fill(); }
  ctx.restore();
}
export const veil = (ctx: Ctx, c: Cam, n: number, blue = 0.72 * n): void => { if (n < 0.01) return; const all = (): void => ctx.fillRect(-2, -2, c.w + 4, c.h + 4); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = blue; ctx.fillStyle = '#4038b8'; all(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.74 * n; ctx.fillStyle = NIGHT; all(); ctx.globalAlpha = 1; }; // blue first, or a yellow sky turns to mud
/** Words. The first two are written before it gets dark and go to sleep with everything else; the last one is only light. */
export function words(ctx: Ctx, c: Cam, v: GameView, night: boolean, tr: (k: string, q?: Record<string, string | number>) => string, look: Look): void {
  const m = v.home!, D = c.h - c.ground, u = Math.min(c.w / 390, D / 255), x = c.w * 0.13, fit = (s: string, size: number, w: number): number => size * Math.min(1, (c.w - x - 16 * u) / measureText(s, size, { weight: w }).width), put = (s: string, y: number, size: number, w: number, t: number, col: string): void => { const z = fit(s, size, w); if (t > 0) drawText(ctx, s, fromRight() ? c.w - x - measureText(s, z, { weight: w }).width : x, c.ground + D * y + z * 0.8, z, { weight: w, color: col, seed: s.length * 3 + 1, reveal: c.calm ? 1 : clamp(t / Math.max(0.3, s.length * 0.055)) }); }, dark = m.phase === 'dark' ? m.t : m.phase === 'hic' ? 99 : -1;
  if (!night) { const pen = v.tonight === 'dark' ? '#fff3d6' : isBiro(look) ? '#101a50' : INK; if (dark > T.sorry) put(tr('sorry'), 0.17, 34 * u, 0.13, dark - T.sorry, pen); if (m.phase === 'out' && m.t > 1.7) put(tr('binOut'), 0.17, 27 * u, 0.13, m.t - 1.7, pen); return; }
  if (dark > T.score) put(tr('score', { n: 0 }), 0.41, 54 * u, 0.142, dark - T.score, '#fff3d6');
}
/** Her answer: seconds since it was pinned up, or undefined. */
export const answered = (m: Home | undefined): number | undefined => (!m || (m.phase !== 'dark' && m.phase !== 'hic') || (m.phase === 'dark' && m.t < T.slip) ? undefined : m.phase === 'hic' ? 9 : m.t - T.slip);
export function bag(p: Pen, x: number, y: number, w: number): void { p.shape(spline([[x - 4, y - 40, 1], [x - 21, y - 22], [x - 24, y - 4], [x - 14, y + 4], [x + 12, y + 4], [x + 22, y - 5], [x + 19, y - 24], [x + 4, y - 40, 1]], true), '#3a4a58', w); p.line(spline([[x - 11, y - 49], [x, y - 40], [x + 11, y - 50]], false), w * 1.5); p.line({ closed: false, p: [x - 13, y - 18, x - 11, y - 25, x - 7, y - 30] }, w, '#cfdde4'); p.line({ closed: false, p: [x + 16, y - 2, x + 25, y - 8, x + 29, y - 6] }, w, '#fffaf0'); }
export function exhale(p: Pen, m: Home, x: number, y: number, k: number): void { if (m.phase !== 'in' || m.t > 1.3) return; const t = m.t / 1.3; p.halo = 0; p.mono = ''; p.ctx.globalAlpha = 1 - t; for (const i of [0, 1, 2]) p.shape(circle(x + k * (26 + 40 * t + i * 11), y - k * (4 + 16 * t - (i % 2) * 7), k * (5 + 7 * t + i), k * (4 + 5 * t + i)), '#fff', 1.6); p.ctx.globalAlpha = 1; } // so that is what that feels like
