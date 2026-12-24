// Number 7, out looking for him on one blue shoe. A pose kit: HousePose is what a house can do, gagPose() is when it does it.
import type { GameView, HouseView } from '../contract';
import { drawHat, HC, type Pose, stand } from './hik';
import { type Cam } from './ground';
import { circle, clamp, type Ctx, hash, lerp, type Pen, poly, S, seg, type Shape, smooth, spline, moved, back } from './pen';
import type { Env } from './things';
import { BIRO, INK, isBiro, type Look, PAL } from './places';
import { drawText, measureText, script } from './lettering';
import { bag } from './home';
import { handedOver } from './wishes';

export interface HousePose {
  hop: number; dx: number; tilt: number; squash: number; bend: number; turn: number; // turn in radians, pi = we see its back
  door: number; backDoor: number; doorUp: number; lights: number[]; chimney: number; lookX: number; lookY: number; lid: number; breath: number; lace: number; lamp: number; ring: boolean; handle: number; gulp: number; plate: number; toss: boolean; sock: boolean; ready: number; clap: number; inside?: () => void; // gulp: 0..1, something travels from the letter box to the chimney
}
export const restPose = (): HousePose => rest();
const rest = (): HousePose => ({ hop: 0, dx: 0, tilt: 0, squash: 0, bend: 0, turn: 0, door: 0, backDoor: 0, doorUp: 0, lights: [1, 1, 1, 0], chimney: 0, lookX: -0.7, lookY: 0.5, lid: 0.25, breath: 0, lace: 0, lamp: 0, ring: false, handle: 0, gulp: 0, plate: 0, toss: false, sock: false, ready: 0, clap: 0 });
const BRICK = '#cf3a26', BRICKD = '#8f1d14', ROOF = '#24406e', ROOFD = '#152a4e', DOOR = '#0a8f57', LIT = '#ffe36b', FRAME = '#fff';
const pi = Math.PI;

// The visit runs on seconds since the hic: 0.35 s of turn, then the tag. The flight takes 1.2 s of that.
interface Clock { on: boolean; s: number; f: number; g: number } // f: 0..1 through the flight, g: 0..1 through what comes after
// When he has landed and the picture moves on, she comes hopping after him a little, so that what she does can still be seen. Then she goes back, because that is where the door is.
export function follow(h: HouseView, v: GameView): { dx: number; hop: number } {
  if (h.phase !== 'tag' && h.phase !== 'done') return { dx: 0, hop: 0 }; const off = clamp((v.camX - h.x) / 3.2); return { dx: 1.02 * Math.sin(off * pi), hop: 0.17 * Math.abs(Math.sin(off * pi * 4)) * (off < 1 ? 1 : 0) };
}
export const clock = (h: HouseView): Clock => { const on = h.phase === 'turn' || h.phase === 'tag' || h.phase === 'done', s = h.phase === 'turn' ? h.p * 0.35 : h.phase === 'tag' ? 0.35 + h.p * 2.25 : on ? 2.6 : 0; return { on, s, f: clamp(s / 1.2), g: clamp((s - 1.2) / 1.4) }; };

export function gagPose(h: HouseView, v: GameView, calm: boolean): HousePose {
  const o = rest(), p = h.p, t = v.t, app = h.phase === 'approach', rel = v.hik.x - h.x, { on, s, f, g } = clock(h), flat = calm ? 0 : 1;
  o.sock = !!h.sock; o.ready = h.ready ?? 0; const ask = h.climb ?? 1; if (h.clap !== undefined && h.clap < 1.6) o.clap = 0.5 + 0.5 * Math.cos(h.clap * 22);
  if (!on) { o.squash = Math.sin(t * 3) * 0.012 * flat; o.lookX = -0.9; o.lookY = app ? clamp(0.3 + p * 0.4) : 0.3; }
  else { o.lookX = clamp((rel - 1.6) / 1.6, -1, 1); o.lookY = v.hik.y > 3 ? -1 : clamp(1 - v.hik.y / 2); if (v.hik.y > 1.5) o.lid = 0; if (f < 0.25) o.squash = 0.1 * Math.sin(f * 4 * pi); }
  if (h.phase === 'waiting' && p > 0) { o.hop = p < 1 ? Math.abs(Math.sin(p * pi * 5)) * 0.45 * flat : 0; o.tilt = p < 1 ? Math.sin(p * pi * 5) * 0.05 * flat : 0; o.lookX = 0.5; o.lookY = p < 1 ? 0.4 : 1; o.lid = p < 1 ? 0 : 0.45; o.bend = p < 1 ? 0 : 0.05; return o; } // it has found him asleep
  if (app && p < 0.86) { // she has seen him coming, and practises
    o.plate = 0.5 * (1 - smooth((p - 0.44) / 0.08)); const b = seg(p, 0.52, 0.7); o.squash -= 0.05 * Math.sin(b * pi); if (h.gag !== 'straightThrough' && h.gag !== 'highDoor') o.door = 0.5 * Math.sin(seg(p, 0.66, 0.84) * pi);
  }
  if (!on && ask > 1 && h.phase !== 'behind') { const k = app ? smooth(p * 3) : 0.6; o.squash += (0.09 + (calm ? 0 : 0.02 * Math.sin(t * 6))) * k; o.lookY = lerp(o.lookY, -0.3, k); o.lid = 0; } // knees bent, both hands ready, if she had any
  if (on) o.plate = 0.75; // and all of it drops at once
  o.toss = on && v.pickups?.some((k) => k.id === 'sandwich' && k.t < 0.6);
  switch (h.gag) {
    case 'overRoof': if (on && f > 0.4) { o.lid = 0; if (f < 0.6) { o.lookX = 1; o.lookY = 0.2; o.bend = 0.1; } else { const k = smooth((f - 0.6) / 0.14) * (1 - smooth((g - 0.6) * 5)); o.lamp = k; o.hop = 0.42 * k; o.tilt = -0.11 * k; o.bend = 0; o.lookX = -0.5; o.lookY = 1; } } break; // is he under here?
    case 'spoon': if (on) { o.handle = s < 0.4 ? Math.sin(s * 34) * 0.9 : 0; const k = smooth((f - 0.36) / 0.2) * (1 - smooth((g - 0.45) * 4)); o.bend = -0.34 * k; o.tilt = -0.1 * k; if (k > 0.2) { o.lookX = -1; o.lookY = 1; o.lid = 0.4; } } break;
    case 'turnsRound': o.turn = app ? smooth((p - 0.2) / 0.6) * pi : on ? pi + smooth(f / 0.96) * pi * 3 : 0; o.hop = app ? Math.abs(Math.sin(p * pi * 3)) * 0.07 : f < 1 ? Math.abs(Math.sin(f * pi * 4)) * 0.14 * flat : 0; break;
    case 'doormat': if (on) { o.hop = 1.62 * smooth(f / 0.14) * (1 - smooth((f - 0.8) / 0.17)); o.lookY = 1; o.lid = 0; if (f > 0.95 && g < 0.12) o.squash = 0.14; } break;
    case 'straightThrough': o.door = app ? smooth((p - 0.3) / 0.3) : on ? 1 - smooth((g - 0.25) / 0.3) : 0; o.backDoor = on ? smooth((f - 0.45) / 0.2) * (1 - smooth((g - 0.4) / 0.3)) : 0; o.lights = on ? [seg(rel, 0.1, 0.4), seg(rel, 1.05, 1.2), seg(rel, 1.75, 1.95), seg(rel, 0.4, 0.6)] : [0, 0, 0, 0]; o.lid = on ? 0 : 0.4; if (on && f < 1) { o.lookX = clamp((rel - 1.9) / 0.9, -1, 1); o.lookY = rel < 1.1 ? 1 : 0; } break;
    case 'withThePost': if (on) { o.lid = 0; if (f < 0.6) { o.gulp = seg(s, 0.36, 0.72); o.squash = o.gulp ? -0.06 : 0.03 * Math.sin(s * 40); o.lookX = -0.6 * (1 - o.gulp); o.lookY = 1 - o.gulp * 2; } else { o.squash = f < 0.8 ? 0.1 : 0; o.lookY = -1; } } break;
    case 'houseHasIt': o.breath = app ? smooth(p * 1.4) : on ? 1 - smooth(f * 5) : 0; if (on) { o.hop = 2.35 * smooth(f / 0.17) * (1 - Math.pow(clamp((f + g * 1.17 - 0.82) / 0.3), 2)); o.squash = f < 0.6 ? -0.1 : g > 0.1 && g < 0.35 ? 0.17 * Math.sin(seg(g, 0.1, 0.35) * pi) : 0; o.lid = 0; o.lookY = 1; } break;
    case 'highDoor': o.doorUp = 1; if (on) { o.turn = smooth((f - 0.24) / 0.42) * pi + smooth((g - 0.02) / 0.4) * pi; o.ring = (f > 0.14 && f < 0.26) || (f > 0.84 && g < 0.03); } break;
    case 'goodEvening': if (on && f > 0.3) { o.chimney = smooth((f - 0.34) / 0.16) * (1 - smooth((g - 0.45) * 5)); o.bend = 0.17 * o.chimney; o.lid = 0.5; } else if (app) o.bend = -0.03; break;
    case 'lace': o.lace = on && f > 0.3 ? 2 : 1; if (app) { o.lookY = 1; o.bend = -0.06 * p; } if (on) { const q = clamp((f - 0.4) * 0.5 + g * 0.9); o.dx = smooth(q) * 1.5; o.hop = Math.abs(Math.sin(q * pi * 3)) * 0.42; o.tilt = Math.sin(q * pi * 3) * 0.08; } break;
    default: break;
  }
  if (h.phase === 'done' && h.gag === 'straightThrough') { o.lights = [1, 1, 1, 0]; o.lid = 0.25; }
  if (h.phase === 'done') o.turn = 0;
  if (h.gag !== 'lace' && h.gag !== 'birdBox' && h.gag !== 'otherSide') { const f = follow(h, v); o.dx += f.dx; o.hop += calm ? 0 : f.hop; }
  return o;
}

export function houseBody(p: Pen, o: HousePose, e: Env, shoeOnly = false): void {
  const c = p.ctx, w = e.lw * 1.12, cs = Math.cos(o.turn), backside = cs < 0, fx = (Math.abs(cs) < 0.12 ? 0.12 : Math.abs(cs)) * (backside ? -1 : 1);
  c.save(); c.translate(o.dx * 100, -o.hop * 100);
  const SH = 56, H = 316 * (1 - o.squash), ww = 1 + o.squash * 0.5 + o.breath * 0.05;
  // the shoe. nobody ever says anything about the shoe
  const m = p.mono; if (e.biro) p.mono = '';
  if (o.sock) { giantSock(p, w, e); p.mono = m; if (shoeOnly) { c.restore(); return; } } else {
  p.shape(S('44,-64! 60,-70 196,-70! 214,-52 250,-50 300,-44 338,-30 346,-12! 42,-12! z'), e.biro ? '#3d5be0' : HC.shoe, w * 1.15);
  if (p.halo <= 0) { p.line(S('58,-54 62,-34 60,-20'), w * 1.4, '#182ba8'); p.line(S('78,-22 150,-24 230,-21'), w * 1.2, '#182ba8'); p.line(S('286,-44 278,-30 282,-14'), w, '#182ba8'); }
  p.shape(S('38,-14! 346,-14! 352,-6 344,0! 42,0! z'), '#fff', w); p.line(S('200,-62 214,-46'), w * 1.2, '#fff'); p.line(S('216,-60 230,-43'), w * 1.2, '#fff'); p.line(S('234,-56 248,-41'), w * 1.2, '#fff');
  if (o.lace === 0) p.line(S('222,-50 250,-84 268,-62 224,-50 262,-30 284,-48 226,-50 252,-16'), w * 0.95, '#fff'); else if (o.lace === 1) p.line(S('226,-50 262,-60 300,-24 340,-4 392,-3'), w * 1.1, '#fff'); if (o.lace === 1) p.line(S('222,-50 176,-40 120,-18 60,-3 -14,-3'), w * 1.1, '#fff');
  p.mono = m; if (shoeOnly) { c.restore(); return; } }
  c.translate(160, -SH); c.rotate(o.tilt); c.scale(fx, 1); c.translate(-160, 0);
  const wall = 196 * (1 - o.squash), puff = o.breath * 15;
  const B = (x: number, y: number): [number, number] => { const f = y / H; return [160 + (x - 160) * ww + o.bend * 170 * f * f + Math.sin(clamp(f * 1.5) * pi) * puff * ((x - 160) / 160) + (o.gulp > 0 && o.gulp < 1 ? 26 * Math.exp(-(((y - lerp(50, 330, o.gulp)) / 42) ** 2)) * Math.sign(x - lerp(60, 235, o.gulp)) * Math.min(1, Math.abs(x - lerp(60, 235, o.gulp)) / 40) : 0) + Math.sin(f * 7) * 1.6, -y + o.bend * (x - 160) * 0.25 * f]; };
  const Q = (a: number[], cl = true): Shape => { const q: number[] = []; for (let i = 0; i < a.length; i += 2) q.push(...B(a[i], a[i + 1])); return poly(q, cl); };
  // chimney
  const ch = o.chimney * 58; p.shape(Q([214, wall + 50 + ch, 214, wall + 122 + ch, 256, wall + 122 + ch, 256, wall + 30 + ch]), BRICK, w); p.shape(Q([207, wall + 116 + ch, 207, wall + 132 + ch, 263, wall + 132 + ch, 263, wall + 116 + ch]), '#fff', w * 0.8);
  if (o.breath < 0.2 && !ch && p.halo <= 0 && e.night < 2) { const sm = e.calm ? 0 : Math.sin(e.t * 2) * 7; const [X, Y] = B(236, wall + 134); p.line(spline([[X, Y - 4], [X + 12 + sm, Y - 26], [X - 4, Y - 44], [X + 14 - sm, Y - 62], [X + 4 + sm, Y - 78]], false), w * 0.9, INK, 0.3); }
  p.shape(Q([4, 0, 4, wall * 0.5, 2, wall + 4, 318, wall + 4, 316, wall * 0.5, 316, 0]), o.breath > 0.05 && !e.biro ? (o.breath > 0.6 ? '#f5222d' : '#e52f28') : BRICK, w * 1.2);
  if (p.halo <= 0 && !e.biro) { c.globalAlpha = 0.34; p.scrib(Q([10, 6, 8, wall - 2, 312, wall - 2, 310, 6]), '#ff7a55', 6, 15, -1.12, 12); c.globalAlpha = 1; }
  if (p.halo <= 0) for (let i = 0; i < 26; i++) { const by = 12 + Math.floor(i / 4) * 27, bx = 22 + (i % 4) * 76 + (Math.floor(i / 4) % 2) * 34 + hash(i, 5) * 10; if (by > wall - 8 || bx > 288) continue; const [X, Y] = B(bx, by); p.line({ closed: false, p: [X, Y, X + 9, Y - 0.6, X + 19, Y + 0.5] }, w * 0.95, BRICKD, 0.8); }
  p.shape(Q([-20, wall, 40, wall + 74, 74, wall + 118, 250, wall + 122, 284, wall + 72, 340, wall]), ROOF, w * 1.2);
  if (p.halo <= 0 && !e.biro) { c.globalAlpha = 0.4; p.scrib(Q([-10, wall + 5, 44, wall + 74, 78, wall + 113, 246, wall + 117, 278, wall + 70, 328, wall + 5]), '#4a76c4', 6, 16, 0.12, 14); c.globalAlpha = 1; }
  if (p.halo <= 0) for (let i = 0; i < 13; i++) { const r = Math.floor(i / 5), X0 = 26 + (i % 5) * 56 + r * 20; const [X, Y] = B(X0, wall + 18 + r * 32); p.line(spline([[X, Y - 7], [X + 12, Y + 3], [X + 25, Y - 7]], false), w * 0.9, e.biro ? BIRO : ROOFD, 0.7); }
  if (e.night > 1) { // she should be in bed, too
    const sway = e.calm ? 0 : Math.sin(e.t * 1.7) * 8, cap = [104, wall + 112, 108, wall + 142, 128, wall + 188, 176, wall + 214, 238, wall + 204, 288 + sway, wall + 160, 306 + sway, wall + 104, 286 + sway, wall + 104, 262 + sway * 0.6, wall + 144, 222, wall + 164, 204, wall + 146, 206, wall + 114], pts: number[][] = []; for (let i = 0; i < cap.length; i += 2) pts.push([...B(cap[i], cap[i + 1]), i === 0 || i === cap.length - 2 ? 1 : 0]);
    const lilac = e.biro ? '#fff' : '#b79aec'; p.shape(spline(pts, true), lilac, w * 1.1); if (p.halo <= 0) for (const [x0, y0, x1, y1] of [[122, 118, 134, 186], [152, 118, 170, 208], [186, 118, 206, 206], [226, 166, 240, 202], [262, 146, 284, 164]]) p.line(Q([x0, wall + y0, (x0 + x1) / 2 + 3, wall + (y0 + y1) / 2, x1, wall + y1], false), w * 1.9, e.biro ? BIRO : '#fff', 0.9);
    p.shape(Q([96, wall + 108, 96, wall + 126, 214, wall + 128, 214, wall + 110]), '#fff', w * 0.9); const [bx, by] = B(297 + sway, wall + 92); p.shape(circle(bx, by, 15), '#fff', w * 0.9);
  }
  if (o.breath > 0.05) p.line(Q([-14, wall - 3, 160, wall - 7, 334, wall - 3], false), w * 2.4, '#ff7a00'); else p.line(Q([-14, wall - 1, 160, wall - 4, 334, wall - 1], false), w * 1.6, '#fff');
  // the two upstairs windows are how it looks at things
  const eye = (x: number, y: number, r: number, light: number, k: number): void => {
    const s = Q([x - r, y - r, x - r * 1.02, y + r, x + r, y + r * 1.04, x + r * 1.02, y - r]), [X, Y] = B(x, y);
    p.shape(s, light > 0.5 ? LIT : '#31466e', w * 0.95); if (p.halo > 0) return;
    if (backside) { p.line(Q([x, y - r, x, y + r], false), w * 0.8); p.line(Q([x - r, y, x + r, y], false), w * 0.8); return; }
    if (o.breath > 0.4) { const d = k ? -1 : 1; p.line({ closed: false, p: [X - r * 0.6 * d, Y - r * 0.6, X + r * 0.4 * d, Y, X - r * 0.6 * d, Y + r * 0.6] }, w * 1.4); return; }
    p.shape(circle(X, Y + 2, r * 0.74), '#fff', w * 0.7); const px = X + clamp(o.lookX, -1, 1) * r * 0.4, py = Y + 2 + clamp(o.lookY, -1, 1) * r * 0.36; p.fill(circle(px, py, r * 0.33), INK); p.fill(circle(px - r * 0.1, py - r * 0.12, r * 0.09), '#fff');
    if (o.lid > 0.05) { const l = o.lid * r * 1.5, a = k ? 0.2 : -0.2; p.shape(poly([X - r * 1.05, Y - r * 1.06, X + r * 1.05, Y - r * 1.06, X + r * 1.05, Y - r + l + a * r, X - r * 1.05, Y - r + l - a * r]), e.biro ? '#fff' : '#ff9d2e', w * 0.8); }
  };
  eye(112, wall - 44, 32, o.lights[1], 0); eye(222, wall - 44, 32, o.lights[2], 1);
  if (o.clap && !backside && p.halo <= 0) for (const x of [112, 222]) for (const d of [-1, 1]) { const [X, Y] = B(x, wall - 44), q = 34 * (1 - 1.9 * o.clap), a = X + d * 34; p.shape(poly([a, Y - 34, a, Y + 34, a + d * q, Y + 38, a + d * q, Y - 30]), DOOR, w * 0.9); } // she claps, with what she has
  if (o.toss && !backside) { const [X, Y] = B(222, wall - 44); p.shape(poly([X - 32, Y - 32, X - 32, Y + 32, X - 58, Y + 40, X - 58, Y - 26]), LIT, w * 0.9); p.shape(poly([X + 32, Y - 32, X + 32, Y + 32, X + 56, Y + 40, X + 56, Y - 26]), LIT, w * 0.9); }
  // downstairs
  const dw = Q([150, 26, 150, 84, 236, 86, 236, 26]); p.shape(dw, o.lights[3] > 0.5 || o.lights[0] > 0.5 ? LIT : '#31466e', w * 0.9); p.line(Q([193, 26, 193, 86], false), w * 0.8); p.shape(Q([142, 14, 142, 26, 244, 26, 244, 14]), '#fff', w * 0.8);
  if (p.halo <= 0) for (let i = 0; i < 5; i++) { const [X, Y] = B(154 + i * 20, 32); p.fill(circle(X, Y, 7), i % 2 ? '#ff4b8b' : '#0a8f57'); }
  if (o.ready && p.halo <= 0 && !backside) gotReady(p, o.ready, w, B, e);
  if (o.doorUp) { p.shape(Q([6, wall + 2, 6, wall + 118, 54, wall + 158, 104, wall + 118, 104, wall + 4]), BRICK, w); p.shape(Q([-6, wall + 112, 54, wall + 168, 114, wall + 112, 104, wall + 106, 54, wall + 150, 6, wall + 106]), ROOF, w); } // 2.6 m up, and it is not going to mention it
  door(p, o, w, B, Q, o.doorUp ? 26 : 14, o.doorUp ? 204 : 0, o.door, o.lights[0], false, e);
  if (o.backDoor > 0.01 || (backside && !o.doorUp)) door(p, o, w, B, Q, 248, 0, o.backDoor, 1, true, e);
  c.restore();
}
function door(p: Pen, o: HousePose, w: number, B: (x: number, y: number) => [number, number], Q: (a: number[], c?: boolean) => Shape, x: number, y: number, open: number, light: number, rear: boolean, e: Env): void {
  p.shape(Q([x - 6, y, x - 6, y + 112, x + 60, y + 114, x + 60, y]), FRAME, w * 0.9);
  p.shape(Q([x, y, x, y + 105, x + 54, y + 107, x + 54, y]), open > 0.05 && light >= 0 ? LIT : DOOR, w * 0.9);
  if (open > 0.05 && !rear && p.halo <= 0 && (o.inside || o.ready > 5)) { const c = p.ctx; c.save(); c.beginPath(); c.rect(x + 1, -y - 107, 53, 107); c.clip(); if (o.ready > 5) { p.shape(poly([x + 20, -y - 30, x + 60, -y - 32, x + 60, -y - 4, x + 20, -y - 3]), '#7d95ff', w * 0.8); p.shape(poly([x + 16, -y - 44, x + 23, -y - 44, x + 23, -y, x + 16, -y]), '#a8673a', w * 0.8); p.shape(circle(x + 35, -y - 34, 12, 7), '#fff', w * 0.8); p.shape(poly([x + 34, -y - 30, x + 60, -y - 31, x + 60, -y - 21, x + 40, -y - 18]), '#fff', w * 0.7); } o.inside?.(); c.restore(); } // the bed is made
  if (open > 0.05) { // hinged on the far side, swings towards us
    const k = Math.cos(open * 1.9), hx = rear ? x : x + 54, ed = hx + (rear ? 54 : -54) * k; p.shape(Q([hx, y, hx, y + 107, ed, y + 112 + 6 * (1 - k), ed, y - 7 * (1 - k)]), DOOR, w * 0.9);
  } else {
    p.shape(Q([x + 11, y + 66, x + 11, y + 95, x + 43, y + 96, x + 43, y + 66]), LIT, w * 0.7); p.shape(Q([x + 13, y + 45, x + 13, y + 54, x + 42, y + 54, x + 42, y + 45]), '#ffd400', w * 0.7); p.line(Q([x + 16, y + 49, x + 39, y + 49], false), w * 0.7);
    const [lx, ly] = B(x + 7, y + 40); p.shape(circle(lx, ly, 5.4), '#ffd400', w * 0.7); p.line({ closed: false, p: [lx, ly - 2, lx, ly, lx, ly + 2.6] }, w * 0.8); p.line({ closed: false, p: [lx + 2, ly - 9, lx + 2 + Math.cos(o.handle) * 8, ly - 9 + Math.sin(o.handle) * 8, lx + 2 + Math.cos(o.handle) * 16, ly - 9 + Math.sin(o.handle) * 16] }, w * 1.5, '#ffd400');
  }
  if (rear) return;
  const [nx, ny] = o.doorUp ? B(98, 92) : B(x + 85, y + 92); p.shape(circle(nx, ny, 21.5), '#fff', w * 0.75); if (p.halo <= 0) { p.ctx.save(); p.ctx.translate(nx, ny); p.ctx.rotate(o.plate); drawText(p.ctx, '7', 1, 14, 39, { weight: 0.125, align: 'center', color: p.mono || INK, seed: 2, drunk: 0 }); p.ctx.restore(); }
  if (o.doorUp) { const [bx, by] = B(x - 34, y + 44); p.line({ closed: false, p: [bx + 14, by, bx + 8, by, bx, by] }, w); p.shape(circle(bx, by, 7.5), '#ffd400', w * 0.8); if (o.ring && p.halo <= 0) for (let i = 0; i < 5; i++) { const a = pi - 1 + i * 0.5, X = bx + Math.cos(a) * 14, Y = by + Math.sin(a) * 14; p.line({ closed: false, p: [X, Y, X + Math.cos(a) * 8, Y + Math.sin(a) * 8, X + Math.cos(a) * 16, Y + Math.sin(a) * 16] }, w, '#ff7a00'); } }
  // porch light, always on
  const [hx, hy] = o.doorUp ? B(2, 128) : B(x - 12, y + 128), px = hx - o.lamp * 26, py = hy + o.lamp * 176; if (o.lamp > 0.02) { p.line({ closed: false, p: [hx, hy, (hx + px) / 2 - 5, (hy + py) / 2, px - 6, py] }, w * 0.8); if (p.halo <= 0 && !p.mono) p.scrib(poly([px - 20, py + 26, px + 12, py + 26, px + 210, py + 40, px + 200, py + 58, px - 34, py + 58]), '#ffe14d', 5, 12, 0.05, 8); } p.line({ closed: false, p: [px + 12, py + 2, px + 2, py - 6, px - 6, py] }, w); p.shape(poly([px - 15, py + 20, px - 12, py, px, py, px + 3, py + 20]), '#fff3a0', w * 0.8);
  if (p.halo <= 0 && !e.biro) for (let i = 0; i < 4; i++) { const a = 0.75 + i * 0.55, X = px - 6 + Math.cos(a) * 19, Y = py + 12 + Math.sin(a) * 19; p.line({ closed: false, p: [X, Y, X + Math.cos(a) * 5, Y + Math.sin(a) * 5, X + Math.cos(a) * 10, Y + Math.sin(a) * 10] }, w * 0.8, '#ff9d00'); }
}
/** His sock, then. It fits her as well as the shoe did. */
function giantSock(p: Pen, w: number, e: Env): void {
  p.shape(S('60,-72! 190,-72! 200,-56 244,-54 306,-46 346,-28 352,-10 330,2 210,-1 90,2 50,-2 40,-22 54,-44 z'), '#fff', w * 1.15); if (p.halo > 0) return; const g = e.biro ? BIRO : HC.green;
  for (const s of ['56,-60 120,-58 194,-60', '46,-34 58,-18 62,0', '226,-55 214,-28 220,0', '264,-51 254,-26 260,0', '300,-46 294,-22 300,1']) p.line(S(s), w * 2.7, g, 0.9); p.line(S('342,-24 330,-16 334,-2'), w * 1.6, g); p.line(S('60,-70 124,-67 192,-70'), w * 0.8); p.shape(circle(322, -18, 7, 5.4), HC.pink, w * 0.7); // a hole, where the toe would be
}
/** She has been thinking about it. One thing after the other, and nothing is ever said. */
function gotReady(p: Pen, n: number, w: number, B: (x: number, y: number) => [number, number], e: Env): void {
  const at = (x: number, y: number, f: () => void): void => { const [X, Y] = B(x, y); p.ctx.save(); p.ctx.translate(X, Y); f(); p.ctx.restore(); }, col = (q: string): string => (e.biro ? '#fff' : q);
  if (n >= 1) for (const d of [0, 1]) at(d ? 236 : 150, 85, () => { const s = d ? -1 : 1; p.shape(spline([[0, 0, 1], [s * 25, 0, 1], [s * 17, 26], [s * 6, 34], [s * 9, 58, 1], [0, 58, 1]], true), col('#ff8ab3'), w * 0.75); }); // curtains
  if (n >= 2) at(286, 0, () => { p.shape(S('-15,0! -18,-24! 18,-24! 15,0! z'), col('#c4683a'), w * 0.9); p.line(S('0,-24 -3,-58 2,-92'), w * 1.4, '#2f8f4e'); p.shape(S('-2,-50 -20,-58 -22,-46 -6,-42 z'), col('#3fae68'), w * 0.7); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.shape(circle(2 + Math.cos(a) * 14, -100 + Math.sin(a) * 14, 7.4), col('#ffd400'), w * 0.6); } p.shape(circle(2, -100, 9), col('#7a4526'), w * 0.7); }); // a sunflower, for want of a son
  if (n >= 3) for (const [x, c] of [[176, '#fff'], [204, '#ffd400']] as const) at(x, 27, () => { p.shape(S('-8,0! -9,-16! 9,-16! 8,0! z'), col(c), w * 0.8); p.line(S('9,-13 16,-11 14,-4 8,-3'), w * 0.8); p.line(S('-2,-21 1,-26 -2,-31'), w * 0.6); }); // two cups
  if (n >= 4) at(263, 118, () => { p.shape(poly([-21, -20, 21, -20, 21, 22, -21, 22]), col('#d9a51d'), w * 0.9); p.shape(poly([-15, -14, 15, -14, 15, 16, -15, 16]), col('#bfe8ff'), w * 0.6); p.shape(circle(0, 7, 8.6, 9.4), col(HC.pink), w * 0.7); p.shape(poly([-8, -1, 0, -13, 8, -1]), col(HC.hat), w * 0.6); p.fill(circle(-3, 5, 1.6), INK); p.fill(circle(3.4, 5, 1.6), INK); });
  if (n >= 5) at(104, 0, () => { p.line(S('-13,-26 -17,-12 -19,1'), w * 1.6, '#a8673a'); p.line(S('13,-26 17,-12 19,1'), w * 1.6, '#a8673a'); p.line(S('0,-26 0,-12 0,2'), w * 1.6, '#a8673a'); p.shape(S('-20,-25 -16,-34 16,-34 20,-25 z'), col('#7ec8a0'), w * 0.8); }); // to sit on, when one takes a shoe off
  if (n >= 8 && !e.biro) { const [x, y] = B(-4, 118); p.ctx.globalAlpha = 0.3; p.fill(circle(x, y, 44, 42), '#ffe14d'); p.ctx.globalAlpha = 0.24; p.fill(circle(x, y, 68, 64), '#ffe14d'); p.ctx.globalAlpha = 1; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 34; p.line({ closed: false, p: [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8), x + Math.cos(a) * (r + 17), y + Math.sin(a) * (r + 17)] }, w * 0.9, '#ff9d00'); } }
}
function slippers(p: Pen, w: number): void { for (const x of [-66, -40]) { p.shape(moved(S('-11,0! -11,-5 -2,-6 4,-12 13,-10 16,0! z'), x, -6), '#7a4be0', w * 0.8); p.shape(circle(x + 7, -17, 3.6), '#fff', w * 0.6); } }
/** She has put something soft where he always comes down. */
function mattress(p: Pen, x: number, since: number, w: number): void { const s = since < 0.5 ? 16 * Math.sin(Math.min(1, since / 0.2) * pi) * (1 - since * 2) : 0; p.shape(spline([[x - 74, 0, 1], [x - 78, -13], [x - 72, -25], [x - 30, -27 + s], [x, -26 + s * 1.3], [x + 30, -27 + s], [x + 72, -25], [x + 78, -12], [x + 74, 0, 1]], true), '#fff', w); if (p.halo <= 0) { for (const q of [-52, -26, 0, 26, 52]) p.line({ closed: false, p: [x + q, -25 + s * (1 - Math.abs(q) / 80), x + q + 2, -13, x + q, -2] }, w * 1.3, '#7d95ff'); if (since < 0.25) for (const d of [-1, 1]) p.line({ closed: false, p: [x + d * 82, -20, x + d * 90, -26, x + d * 99, -29] }, w); } }
function mat(p: Pen, x: number, y: number, lw: number, tilt = 0): void {
  const c = p.ctx; c.save(); c.translate(x, y); c.rotate(tilt); p.shape(poly([-42, 0, -39, -7, 40, -7, 44, 0]), '#b9773c', lw); if (p.halo <= 0) { for (let i = 0; i < 9; i++) p.line({ closed: false, p: [-36 + i * 9, -7, -36 + i * 9.2, -4, -37 + i * 9.4, -2] }, lw * 0.6, '#7a4526'); } c.restore();
}

export function drawHouse(p: Pen, h: HouseView, v: GameView, e: Env, layer: 'back' | 'front'): void {
  const o = gagPose(h, v, e.calm), K = clock(h), over = h.phase === 'turn' || h.phase === 'tag', lw = e.lw, rel = (v.hik.x - h.x) * 100, c = p.ctx, t = h.p;
  if (p.mono) e.biro = true;
  const inside = rel > 10 && rel < 290;
  if (layer === 'front') {
    if ((h.gag === 'straightThrough' && over && inside) || (h.gag === 'withThePost' && over && K.s > 0.35 && K.f < 0.62)) houseBody(p, o, e);
    if (h.gag === 'straightThrough' && over && inside && p.halo <= 0) { // his shadow, only where there is a window: first downstairs, then up past the house's own eyes
      const down = rel < 112, k = down ? seg(rel, 40, 112) : seg(rel, 112, 285), X = down ? lerp(128, 258, k) : lerp(58, 284, k), base = down ? -80 : -174, z = down ? 0.55 : 0.6;
      const win: [number, number, number, number][] = down ? [[152, -141, 82, 56]] : [[82, -239, 60, 62], [192, -239, 60, 62]];
      c.save(); c.beginPath(); for (const [x, y, w, q] of win) c.rect(x, y, w, q); c.clip();
      p.fill(moved(S('-22,2 -25,-30 -18,-64 0,-72 18,-64 24,-30 22,2 z'), X, base, 0.12, z), INK); p.fill(moved(S('-24,-66! -14,-70 -4,-104 4,-104 14,-70 26,-64! z'), X, base, 0.12, z), INK); p.line(moved(S('20,-36 38,-40 42,-58'), X, base, 0.12, z), 7 * z, INK, 1); p.fill(moved(poly([34, -84, 54, -84, 53, -58, 35, -58]), X, base, 0.12, z), INK); p.line(moved(S('54,-78 63,-72 54,-64'), X, base, 0.12, z), 5 * z, INK, 1); c.restore();
    }
    if (h.gag === 'otherSide') tree(p, lw);
    return;
  }
  switch (h.gag) {
    case 'otherSide': { // it looks round the right while he looks round the left
      const side = !K.on ? 0.2 : K.g > 0.75 ? 0.9 : (Math.floor(K.f * 2.6 + K.g * 2.4) % 2 ? -1 : 1); c.save(); c.translate(-90 + side * 92, 0); c.rotate(side * 0.06); c.scale(0.86, 0.86); o.lookX = side; o.lid = 0.1; if (K.on) houseBody(p, o, e); else { p.shape(poly([176, -150, 180, -178, 202, -178, 206, -150]), '#fff3a0', lw); p.line({ closed: false, p: [116, -186, 156, -190, 191, -178] }, lw * 1.2); if (p.halo <= 0) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.5; p.line({ closed: false, p: [191 + Math.cos(a) * 26, -162 + Math.sin(a) * 26, 191 + Math.cos(a) * 33, -162 + Math.sin(a) * 33, 191 + Math.cos(a) * 40, -162 + Math.sin(a) * 40] }, lw, '#ff9d00'); } } c.restore(); if (h.phase === 'waiting' || h.phase === 'approach') tree(p, lw); return;
    }
    case 'birdBox': {
      if (h.phase === 'tag' || h.phase === 'turn') { const q = clamp((K.s - 0.2) / 2.3); c.save(); c.translate(lerp(-420, 640, q), 0); o.hop = 0.12 + 0.12 * Math.abs(Math.sin(q * pi * 7)); o.tilt = 0.05 * Math.sin(q * pi * 7); o.lookX = 0.2; o.lookY = 1; o.lid = 0.1; o.squash = -0.05; houseBody(p, o, e); c.restore(); }
      birdBox(p, lw, over && K.s > 0.2); if (over && K.s > 0.2 && K.s < 0.42 && p.halo <= 0) for (let i = 0; i < 5; i++) { const a = pi - 0.9 + i * 0.45, r = 18 + (K.s - 0.2) * 120; p.line({ closed: false, p: [31 + Math.cos(a) * r, -82 + Math.sin(a) * r, 31 + Math.cos(a) * (r + 8), -82 + Math.sin(a) * (r + 8), 31 + Math.cos(a) * (r + 17), -82 + Math.sin(a) * (r + 17)] }, lw, INK); } return;
    }
    default: break;
  }
  if (h.gag === 'doormat' && h.phase !== 'done') { const m = K.on ? Math.min(rel, 470) : -52; mat(p, m, 0, lw, K.on && K.f < 1 ? -0.07 : 0); } else if (h.gag !== 'lace') mat(p, -52, 0, lw);
  if (h.sock && h.gag === 'lace') o.lace = Math.min(o.lace, 1); if ((h.climb ?? 1) >= 3 && h.phase !== 'behind') mattress(p, 450, h.phase === 'approach' || h.phase === 'waiting' ? 9 : v.hik.mode === 'visit' ? 9 : v.hik.sinceLand, lw); if ((h.ready ?? 0) >= 7 && h.gag !== 'doormat' && h.gag !== 'lace') slippers(p, lw);
  houseBody(p, o, e); if (h.bag) bag(p, -92, -4, lw); if (h.took && p.halo <= 0) handedOver(p, h.took.id, h.took.t, [-70, -80], lw);
  if (h.gag === 'withThePost' && over && K.f < 0.97) drawHat(p, -50, -13, -0.12, lw);
  if (h.gag === 'lace') { const on = K.on && K.f > 0.3, k = on ? o.dx * 100 : 0, jump = on ? o.hop * 60 : 0; c.save(); c.translate(-28 + k * 0.9, -jump); c.rotate(on ? 0.16 * Math.sin(t * 20) : 0); post(p, lw); c.restore(); if (on) p.line(spline([[222 + k, -50 - o.hop * 100, 1], [90 + k, -20 - jump], [-24 + k * 0.9, -36 - jump]], false), lw * 1.1, '#fff'); if (on) { const bx = -26 + k * 0.9, by = -38 - jump; p.shape(moved(S('0,0 -20,-13! -20,12! 0,0! 20,-13! 20,12! z'), bx, by), '#fff', lw * 0.8); } }
  if (h.gag === 'withThePost' && (h.phase === 'approach' || h.phase === 'turn')) { const k = h.phase === 'approach' ? smooth((t - 0.6) * 3) : 1; if (k > 0) p.shape(poly([22, -106 - 14 * k, 60, -106 - 14 * k, 59, -96 + 12 * k, 23, -96 + 12 * k]), INK, lw * 0.8); }
}
function tree(p: Pen, lw: number): void { const c = p.ctx; c.save(); c.translate(-94, 0); p.shape(S('78,0! 98,-90 84,-220 100,-300! 190,-300! 200,-200 186,-90 214,0! z'), '#a8673a', lw * 1.2); if (p.halo <= 0) { p.line(S('124,-40 128,-60'), lw, '#6e3c1c'); p.shape(S('102,-84 112,-97 125,-86 116,-71 z'), '#6e3c1c', lw * 0.8); p.fill(circle(113, -84, 4), INK); p.line(S('98,-66 114,-60 131,-70'), lw * 0.8, '#6e3c1c'); p.line(S('99,-103 114,-108 130,-100'), lw * 0.8, '#6e3c1c'); p.line(S('160,-90 156,-190'), lw, '#6e3c1c'); p.line(S('130,-160 134,-240'), lw, '#6e3c1c'); } p.shape(S('0,-270 -46,-340 -6,-420 70,-460 150,-478 240,-450 310,-400 336,-320 286,-262 200,-280 150,-256 80,-284 z'), '#00904f', lw * 1.3); if (p.halo <= 0 && !p.mono) p.scrib(S('0,-270 -46,-340 -6,-420 70,-460 150,-478 240,-450 310,-400 336,-320 286,-262 200,-280 150,-256 80,-284 z'), '#1fae68', 7, 19, -1.05, 14); if (p.halo <= 0) for (let i = 0; i < 9; i++) p.line(spline([[20 + i * 31, -320 - (i % 3) * 38], [34 + i * 31, -308 - (i % 3) * 38], [48 + i * 31, -322 - (i % 3) * 38]], false), lw, '#006b3c');  c.restore(); }
function post(p: Pen, lw: number): void { p.tube(poly([0, 0, 2, -120, 0, -262], false), 7, '#2f8f8a', lw); p.shape(poly([-13, 0, -10, -14, 12, -14, 15, 0]), '#2f8f8a', lw); p.shape(S('-17,-262! -12,-296! 14,-296! 19,-262! z'), '#fff3a0', lw); p.shape(S('-20,-296! 0,-314 22,-296! z'), '#2f8f8a', lw); }
function birdBox(p: Pen, lw: number, awake: boolean): void {
  p.tube(poly([30, 0, 32, -30, 31, -58], false), 7, '#a8673a', lw); p.shape(poly([4, -56, 4, -112, 58, -112, 58, -56]), BRICK, lw * 1.1); p.shape(poly([-8, -108, 31, -146, 70, -108]), ROOF, lw * 1.1); p.shape(circle(31, -82, 12), INK, lw * 0.7);
  if (awake && p.halo <= 0) { p.shape(circle(26, -84, 4.4), '#fff', lw * 0.5); p.shape(circle(36, -84, 4.4), '#fff', lw * 0.5); p.fill(circle(26, -84, 1.8), INK); p.fill(circle(36, -84, 1.8), INK); p.fill(poly([29, -80, 33, -80, 31, -75]), '#ff9a00'); }
  if (p.halo <= 0) drawText(p.ctx, '7', 50, -94, 22, { weight: 0.18, align: 'center', color: '#fff', seed: 2 });
}

// hopping past behind the roofs, on its way to the next corner
export function houseBehind(ctx: Ctx, p: Pen, c: Cam, h: HouseView, v: GameView, look: Look, tr: (k: string) => string, lw: number): void {
  const k = h.p, x = lerp(-c.w * 0.45, c.w * 1.06, k), s = (c.ppm / 100) * 0.62, hop = c.calm ? 0.2 : Math.abs(Math.sin(k * pi * 5)), o = rest(); o.hop = 0; o.tilt = c.calm ? 0.06 : 0.12 * Math.cos(k * pi * 5); o.squash = hop < 0.12 ? 0.08 : -0.03; o.lookX = 0.9; o.lookY = 0.7; o.lid = 0; o.sock = !!h.sock; o.ready = Math.min(5, h.ready ?? 0);
  const e: Env = { lw: lw * 1.3, t: v.t, step: c.step, calm: c.calm, night: v.night, hikDx: 0, tr, ink: INK, biro: isBiro(look) };
  ctx.save(); ctx.translate(x, c.ground - c.ppm * (2.35 + hop * 0.75)); ctx.scale(s, s); p.ink = isBiro(look) ? BIRO : INK; p.mono = isBiro(look) ? BIRO : ''; p.paper = isBiro(look) ? '#fff' : PAL[look].knock; p.amp = c.calm ? 0 : 1; p.hx = -2; p.hy = 1; p.halo = 1.6; p.begin(5); houseBody(p, o, e); p.halo = 0; p.begin(5); houseBody(p, o, e); ctx.restore(); p.mono = '';
}

// ---------- what he does at the door ----------
export function visitPose(o: Pose, v: GameView, h: HouseView, calm: boolean): { y: number; dx: number; hide: boolean; cut?: number } {
  const k = v.hik, p = h.p, rel = k.x - h.x, app = h.phase === 'approach', near = app || h.phase === 'waiting', { on, s, f, g } = clock(h), r: { y: number; dx: number; hide: boolean; cut?: number } = { y: k.y, dx: 0, hide: false }, t = calm ? 0 : v.t;
  if (h.phase === 'done' || k.mode === 'fall' || k.mode === 'sit' || k.mode === 'asleep' || k.mode === 'cured') return r;
  const fly = on && f < 1, wipe = Math.sin(t * 13) * 9;
  if (near && rel > -5) { // the key goes to the lock; the arm does what it can
    const cm = h.keyCm ?? clamp(-rel * 100 - 45, 3, 400), hy = clamp(84 - (o.legs + 38), -10, 44); o.item = 'key'; o.mugL = !o.sandwich; o.noMug = true; o.handL = [-20, 12];
    o.handR = [clamp(-rel * 100 - cm - 21 - 20, 6, 40), cm < 160 ? hy : hy * 0.7 + 8]; o.elbowR = 7; o.lookX = 1; o.lookY = 0.1; if (!k.holding) { o.lean = 0.12; o.eyes = 'droop'; o.mouth = 'think'; } o.cover = 0;
    if (k.holding && cm < 100) { // the arm wants to get home. The rest of him does not
      const q = smooth((100 - cm) / 70); o.dx -= 30 * q; o.lean = -0.4 * q; o.bend = -0.25 * q; o.thin = q; o.handR = [clamp(24 - (22 * o.wide + o.dx + o.lean * 38), 8, 110), 84 - (o.legs + 38 * o.body / 71)]; o.elbowR = 3; o.handL = [-22, 8]; }
    if (k.homing) { const q = smooth((30 - cm) / 26); o.dx *= 1 - q; o.lean = lerp(o.lean, 0.06, q); o.bend *= 1 - q; o.thin *= 1 - q; o.handR = [clamp(lerp(24, 27, q) - (22 * o.wide + o.dx + o.lean * 38), -6, 110), 84 - (o.legs + 38 * o.body / 71)]; } // the rest of him comes along
    else if (cm < 60) o.handR[1] += Math.sin(t * 31) * (1.2 + 1.6 * o.thin);
  }
  if (fly) { o.item = 'key'; o.mugL = !o.sandwich; o.noMug = true; o.body = 78; o.wide = 0.94; o.legs = 30; o.footL = [-18, -4, 0.7]; o.footR = [10, 0, 0.4]; o.handL = [-20, 24]; o.handR = [24, 18]; o.eyes = 'pop'; o.mouth = f < 0.4 ? 'hic' : 'dots'; o.hat = [-3, 5 + Math.sin(f * pi) * 14, 0.1]; o.rot = (f - 0.4) * 0.8; o.pivot = 60; o.lookY = f < 0.5 ? -0.4 : 0.8; o.red = 0.3 * (1 - f); o.cover = 0; o.held = 0; o.cheekL = o.cheekR = 0;
    if (f < 0.12) { o.mouth = 'roar'; o.roar = 1; }
    if (s < 0.075 && h.gag !== 'doormat' && h.gag !== 'withThePost' && h.gag !== 'birdBox') { const a = Math.min(k.y * 100, 90); o.rot = 0; o.legs = 30; o.body = 108; o.wide = 0.72; o.footL = [-12, -a, 0.3]; o.footR = [12, -a, 0.3]; o.thin = 1; o.handR = [clamp(-rel * 100 - 34, 10, 130), 84 - a - 88]; o.elbowR = 2; } // for one moment the hand is still at the lock
  }
  switch (h.gag) {
    case 'spoon': o.keyNose = near ? rel > -5 : true; if (near && rel > -5) { o.item = 'spoon'; if (p < 0.8) { o.handR = [13, 34]; o.lookY = -0.7; if (!k.holding) o.mouth = 'grin'; } } if (fly) { o.item = 'spoon'; if (s < 0.4) { o.handR = [30 + Math.cos(s * 34) * 8, 6 + Math.sin(s * 34) * 9]; r.dx = (-0.5 - rel) * (1 - smooth((s - 0.26) / 0.14)); r.y = k.y * smooth((s - 0.22) / 0.18); o.rot = 0; o.legs = 28; o.body = 71; o.footL = [-12, 0, 0]; o.footR = [12, 0, 0]; o.mouth = 'think'; } } break;
    case 'doormat': if (app && p > 0.3) { o.footL = [-10 + wipe, 0, 0]; o.footR = [12 - wipe, 0, 0]; o.lookY = 0.9; o.lookX = 0.2; if (!k.holding) o.mouth = 'smile'; }
      if (fly) { r.y = 0.09; o.item = ''; o.rot = -0.12; o.pivot = 0; o.hat = [-4, 5, -0.1]; o.legs = 15; o.body = 58; o.wide = 1.06; o.footL = [-24, 0, 0]; o.footR = [22, 0, 0]; o.handL = [-28, 14]; o.handR = [30, 14]; } else if (on && g < 0.3) { o.footL = [-10 + wipe, 0, 0]; o.footR = [12 - wipe, 0, 0]; o.mouth = 'smile'; r.y = 0.05; } break;
    case 'straightThrough': if (fly) { o.item = ''; const out = clamp((rel - 3) / 1.5); r.y = rel < 3 ? 0.62 * smooth((rel + 1.2) / 0.9) : 0.62 * (1 - out * out); o.rot = 1.2 * smooth((rel + 1.2) / 0.9) * (1 - smooth(out * 1.2)); r.hide = rel > 0.35 && rel < 2.9; } break;
    case 'withThePost': if (app && p > 0.6) { o.item = ''; o.lookY = 0.1; if (!k.holding) o.lean = 0.24; }
      if (on) { o.item = ''; if (fly) { o.noMug = true; o.mugL = false; }
        if (fly && s < 0.36) { // half posted, legs kicking
          const q = smooth(s / 0.07), kick = t * 24; r.dx = lerp(0, 0.3 - rel, q); r.y = 0.5 * q; o.rot = 1.5 * q; o.pivot = 58; o.legs = 28; o.body = 71; o.wide = 1.02; o.noHat = q > 0.4; o.footL = [-14 + Math.sin(kick) * 13, 3 + Math.cos(kick) * 5, 0.5]; o.footR = [14 - Math.sin(kick) * 13, 3 - Math.cos(kick) * 5, -0.3]; o.handL = [-6, 26]; o.handR = [6, 26]; o.hat = [0, 0, 0.1]; r.cut = h.x + 0.41;
        } else if (f < 0.6) r.hide = true;
        else if (fly) { const q = (f - 0.6) / 0.4; o.noHat = true; o.eyes = 'droop'; o.mouth = 'flat'; o.rot = Math.sin(q * 9) * 0.6; o.letters = true; o.flatX = 0.3 + 0.16 * Math.abs(Math.sin(q * 11)); r.y = q < 0.25 ? lerp(3.5, 4.6, Math.sin((q / 0.25) * pi * 0.5)) : 4.6 * (1 - Math.pow((q - 0.25) / 0.75, 1.7)); }
        else { if (g < 0.14) o.flatX = lerp(0.3, 1, back(g / 0.14)); if (g < 0.2) o.hat = [0, 70 * (1 - smooth(g / 0.18)), 0.2 + 6 * (1 - smooth(g / 0.18))]; } } break;
    case 'houseHasIt': case 'otherSide': if (fly) { calmWalk(o, k.stride); r.y = 0; }
      if (h.gag === 'houseHasIt') { if (on && g < 0.6) { o.lookX = fly ? 1 : -0.7; o.lookY = -0.8; o.mouth = 'dots'; } }
      else if (fly) { const s = Math.floor(f * 2.6) % 2 ? 1 : -1, stay = 0.48 + s * 0.78; r.dx = lerp(stay - rel, 0, smooth((f - 0.72) / 0.28)) * smooth(f * 6); o.lean = s * 0.3; o.bend = s * 0.2; o.lookX = s < 0 ? 1 : -1; o.mouth = 'dots'; o.item = 'key'; } break;
    case 'birdBox': if (app && p > 0.6) { o.item = ''; o.handR = [12, 2]; if (!k.holding) { o.lean = 0.26; o.eyes = 'pop'; } }
      if (fly && s < 0.42) { o.item = ''; const q = smooth((s - 0.2) / 0.2); r.dx = (0.04 - rel) * smooth(s / 0.06) * (1 - q); r.y = k.y * q; if (s < 0.22) { o.rot = 0; o.legs = 30; o.body = 74; o.lean = 0.24; o.footL = [-24, 0, 0.3]; o.footR = [4, 0, 0]; o.eyes = 'cross'; o.mouth = 'wavy'; o.handL = [-20, 20]; o.handR = [14, 20]; o.hat = [-2, 2, -0.1]; } } break;
    case 'highDoor': if (app) { o.lookY = -1; o.handR = [7, 47]; o.keyUp = true; } if (fly) { o.item = ''; o.rot = 0; if (f < 0.32) { o.handR = [38, 12]; o.lookX = 1; } else if (f > 0.7) { o.handL = [-38, 10]; o.mugL = false; o.noMug = false; o.handR = [20, 16]; o.lookX = -1; } } break;
    case 'goodEvening': if (app && p > 0.3) { const b = smooth((p - 0.3) * 3.5); o.item = ''; o.noHat = b > 0.35; o.hatHand = o.noHat; o.handR = [22 + b * 8, 26 - b * 10]; if (!k.holding) { o.lean = 0.1 + b * 0.36; o.bend = b * 0.4; o.mouth = 'smile'; } } if (fly) { o.noHat = f < 0.7; o.hatHand = f < 0.7; o.item = ''; o.handR = [28, 20]; } break;
    case 'lace': if (app && p > 0.35) { const b = smooth((p - 0.35) * 3); o.item = ''; if (!k.holding) { o.legs = lerp(o.legs, 9, b); o.lean = 0.32 * b; o.bend = 0.3 * b; o.footL = [-26 * b, 0, 0.5 * b]; o.footR = [12, 0, 0]; } o.handR = [26, lerp(10, -30, b) + Math.sin(t * 9) * 3]; o.lookY = 0.9; } if (fly) o.item = ''; break;
    default: break;
  }
  return r;
}
function calmWalk(o: Pose, s: number): void { const d = stand(); o.legs = d.legs; o.body = d.body; o.wide = 1; o.rot = 0; o.hat = [0, 0, 0.2]; o.eyes = 'droop'; o.footL = [Math.sin(s) * 20, Math.max(0, Math.cos(s)) * 12, 0]; o.footR = [-Math.sin(s) * 20, Math.max(0, -Math.cos(s)) * 12, 0]; o.handL = [-20, 14]; }
// the only accurate drawing in the game: how far he was from home
export function dimension(ctx: Ctx, p: Pen, c: Cam, cm: number, x0: number, x1: number, y: number): void {
  const u = c.w / 390, size = (script.lang === 'fa' ? 24 : 27) * u, text = Math.round(cm) + ' cm', m = measureText(text, size, { weight: 0.15 }), w = x1 - x0, fits = w > m.width + 34 * u, lw = 2.6 * u; p.halo = 0; p.mono = ''; p.amp = 0; p.begin(3);
  const L = (q: number[], paper: boolean): void => p.line({ closed: false, p: q }, paper ? lw + 3.4 * u : lw, paper ? '#fffdf4' : '#cf1126', 1), mid = (x0 + x1) / 2, a = 7 * u, left = Math.max(4 * u, Math.min(mid - m.width / 2 - 32 * u, x1 - m.width - 26 * u)); // clear of the porch lamp
  for (const paper of [true, false]) {
    for (const x of [x0, x1]) L([x, y - 11 * u, x, y - 2 * u, x, y + 8 * u], paper); // short: his hat is right under it
    if (fits) { L([x0, y, (x0 + mid - m.width / 2) / 2, y, mid - m.width / 2 - 5 * u, y], paper); L([mid + m.width / 2 + 5 * u, y, (mid + m.width / 2 + x1) / 2, y, x1, y], paper); } else { L([left + m.width * 0.62, y, (left + m.width * 0.62 + x0) / 2, y, x0, y], paper); L([x1 + 26 * u, y, x1 + 13 * u, y, x1, y], paper); }
    const d = fits ? 1 : -1; for (const [x, e] of [[x0, d], [x1, -d]] as const) { L([x + e * a, y - a * 0.62, x + e * a * 0.5, y - a * 0.31, x, y], paper); L([x + e * a, y + a * 0.62, x + e * a * 0.5, y + a * 0.31, x, y], paper); }
    if (!fits) L([left + m.width * 0.62, y - 25 * u, left + m.width * 0.62, y - 16 * u, left + m.width * 0.62, y - 7 * u], paper); // it no longer fits, so it stands above the line
  }
  drawText(ctx, text, fits ? mid - m.width / 2 : left, fits ? y + size * 0.27 : y - 31 * u, size, { weight: 0.15, color: '#cf1126', halo: '#fffdf4', seed: 6, drunk: 0 });
}
