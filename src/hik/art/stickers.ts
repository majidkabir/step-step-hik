// Small standing pictures: the notes and excuses on the fridge, the buttons, the icon. Drawn with the same pen and the same kit.
import type { GagId, GameView, HikView, HouseView, ObstacleId, ObstacleView } from '../contract';
import { drawHat, drawHik, drawMug, drawSandwich, HC, poseOf, SHOE, SOCK, stand } from './hik';
import { hole } from './ground';
import { drawHouse, visitPose } from './house';
import { drawText, local, script } from './lettering';
import { circle, clamp, type Ctx, hash, moved, noodle, parse, Pen, poly, spline } from './pen';
import { GRID, INK, PAPER, RED } from './places';
import { drawObstacle, drips, type Env } from './things';
import { drawFetched, FETCH } from './wishes';

const GAGS: Record<GagId, [HouseView['phase'], number, number, number]> = { // phase, p, middle and width of the picture in cm
  overRoof: ['tag', 0.13, 165, 700], spoon: ['approach', 0.3, 40, 470], turnsRound: ['approach', 0.95, 90, 500], doormat: ['tag', 0.1, 165, 580], straightThrough: ['tag', 0.31, 235, 540], withThePost: ['tag', 0.25, 230, 660], houseHasIt: ['tag', 0.1, 165, 650], otherSide: ['tag', 0.12, 40, 560],
  birdBox: ['approach', 0.95, -30, 210], highDoor: ['turn', 0.55, 90, 540], goodEvening: ['approach', 0.95, 90, 500], lace: ['tag', 0.34, 270, 600] };
const THINGS: Record<ObstacleId, [number, number, number]> = { kerb: [0.3, 0, 0.2], bin: [0.7, 0, 1], lamp: [0.6, 0.7, 3.4], washing: [1.8, 2, 3.4], bikes: [3, 0, 1], hammock: [2.4, 1.05, 3.4], undrawn: [1.2, 0, 0], cone: [0.5, 0, 0.7], barrier: [0.3, 0, 1.6], crossout: [0.9, 0, 1.5], ducks: [2, 0, 0.35], jogger: [0.5, 0, 1.25] };
const hikAt = (o: Partial<HikView>): HikView => ({ x: 0, y: 0, vy: 0, speed: 3, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 1, airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: 0, hatOff: 0, sandwich: false, safe: 0, ...o });
const env = (lw: number): Env => ({ lw, t: 0.4, step: 0, calm: true, night: 1, hikDx: 1, tr: (k) => (k === 'wordBin' ? local('BIN') : k === 'booSheet' ? local('BOO') : k), ink: INK, biro: false });

export const STICKERS = [...Object.keys(GAGS), ...Object.keys(THINGS), 'oneEye', 'dejaVu', 'words', 'lean', 'slipped', 'water', 'sandwich', 'gear', 'fridge', 'pause', 'play', 'back', 'hik', 'house', 'x', 'o', 'magnet', 'icon', 'icon-source'];

export function drawSticker(ctx: Ctx, id: string, size: number): void {
  const p = new Pen(ctx); p.amp = 0; p.fine = size > 300 ? 4 : size > 130 ? 2 : 1; ctx.save();
  // cm box -> size. cx is the middle, y0 the pavement line, span the width shown
  const frame = (cx: number, span: number, low = 0.1): number => { const k = size / span; ctx.translate(size / 2 - cx * k, size * (1 - low)); ctx.scale(k, k); return clamp((1.9 / k) * Math.max(1, size / 110), 2.4, 11); };
  const floor = (x0: number, x1: number, lw: number): void => { p.halo = 0; p.begin(2); p.line({ closed: false, p: [x0, 1, x0 * 0.6 + x1 * 0.4, 0, x0 * 0.3 + x1 * 0.7, 2, x1, 0] }, lw * 1.2); };
  if (id in GAGS) {
    ctx.beginPath(); ctx.rect(0, 0, size, size); ctx.clip(); const gag = id as GagId, [phase, k, mid, span] = GAGS[gag], s = phase === 'tag' ? 0.35 + k * 2.25 : phase === 'turn' ? k * 0.35 : 0, f = clamp(s / 1.2), rel = phase === 'approach' ? -0.75 : -0.6 + 5.1 * f + Math.max(0, s - 1.2) * 3.6;
    const over = phase !== 'approach', under = ['doormat', 'houseHasIt', 'otherSide'].includes(gag), high = gag === 'straightThrough' ? 0.9 : under ? 0 : 5;
    const h: HouseView = { x: 0, gag, phase, p: k, keyCm: phase === 'approach' ? 30 : undefined }, hik = hikAt({ mode: 'visit', x: rel, y: over ? 4 * high * f * (1 - f) : 0, vy: (0.5 - f) * 30, airT: f, speed: 1 }), v = { t: 0.3, hik, house: h, night: 1, tricks: [], obstacles: [] } as unknown as GameView;
    const lw = frame(mid, span, 0.09), e = env(lw); floor(mid - span * 0.48, mid + span * 0.48, lw);
    const o = poseOf(hik, true, 0, { oneEye: false, family: 0, face: 1.05 }), r = visitPose(o, v, h, true); p.ink = INK; p.begin(3); drawHouse(p, h, v, e, 'back');
    if (!r.hide) { ctx.save(); ctx.translate((rel + r.dx) * 100, -r.y * 100); p.begin(9); drawHik(p, o, lw * 0.9); ctx.restore(); } p.begin(4); drawHouse(p, h, v, e, 'front');
  } else if (id in THINGS || ['oneEye', 'dejaVu', 'words', 'lean', 'slipped'].includes(id)) {
    const thing = (t: ObstacleId, o: Partial<ObstacleView> = {}): ObstacleView => ({ key: 3, id: t, x: 0, w: THINGS[t][0], lo: THINGS[t][1], hi: THINGS[t][2], t: 0.2, act: 1, ...o });
    const at = (x: number, f: () => void): void => { ctx.save(); ctx.translate(x, 0); p.begin(5); f(); ctx.restore(); };
    if (id === 'undrawn') { const lw = frame(60, 200, 0.46); p.fill(poly([-38, 0, 158, 0, 158, 84, -36, 86]), '#d8c0f2'); hole(ctx, p, 2, 118, 0, 0, 66, INK, lw / 2.4); p.line(poly([-38, 0, 0, 0], false), lw * 1.3); p.line(poly([120, 0, 158, 0], false), lw * 1.3); at(-14, () => drawHat(p, 0, -8, 0.1, lw)); }
    else if (id === 'words') { const lw = frame(50, 130, 0.2); at(8, () => drawObstacle(p, thing('bin', { word: true, w: 0.84, hi: 0.9 }), env(lw))); }
    else if (id === 'oneEye') { const lw = frame(70, 190); at(10, () => drawObstacle(p, thing('bin', { act: 0 }), env(lw))); ctx.globalAlpha = 0.35; at(78, () => { ctx.translate(0, -9); drawObstacle(p, thing('bin', { act: 0 }), env(lw)); }); ctx.globalAlpha = 1; floor(-10, 84, lw); }
    else if (id === 'dejaVu') { const lw = frame(75, 190, 0.3); at(0, () => drawObstacle(p, thing('cone', { act: 0 }), env(lw))); at(50, () => drawObstacle(p, thing('cone', { act: 0 }), env(lw))); at(103, () => { drawObstacle(p, thing('cone', { act: 1 }), env(lw * 1.5)); drips(p, thing('cone'), env(lw * 0.9)); }); floor(-6, 160, lw); }
    else if (id === 'lean') { ctx.scale(size / 60, size / 60); ctx.translate(27, 36); drawMug(p, 0, 0, 0.42, 2.6); ctx.restore(); return; }
    else if (id === 'slipped') { const lw = frame(0, 170, 0.12); p.begin(5); const o = poseOf(hikAt({ holding: true, hold: 1.3, strain: 1, hitH: 0.6 }), true, 0, { oneEye: false, family: 0, face: 1.05 }); drawHik(p, o, lw); }
    else { const t = id as ObstacleId, B: Record<string, [number, number]> = { kerb: [15, 60], bin: [35, 130], lamp: [64, 330], washing: [90, 330], bikes: [150, 330], hammock: [120, 420], cone: [25, 100], barrier: [15, 185], crossout: [45, 170], ducks: [100, 230], jogger: [25, 150] }; const [cx, sp] = B[t], lw = frame(cx, sp, t === 'ducks' ? 0.32 : 0.08); floor(cx - sp * 0.42, cx + sp * 0.42, lw); p.begin(7); drawObstacle(p, thing(t, { act: t === 'kerb' || t === 'bin' ? 0 : t === 'hammock' ? 1 : 1, fallen: t === 'bikes' ? [1, 1, 0.8, 0.4, 0.1, 0] : undefined }), env(lw)); }
  } else {
    const u = size / 100; ctx.scale(u, u); const lw = size < 60 ? 6.4 : 5; p.begin(6);
    const thing = FETCH.find((q) => q === id); if (thing) { ctx.translate(50, 50); drawFetched(p, thing, 0, 0, lw / 1.9, 0, 1.9); ctx.restore(); return; }
    switch (id) {
      case 'gear': { const q: number[][] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + 0.12, r = i % 2 ? 41 : 30 + hash(i, 2) * 3, d = 0.13; q.push([50 + Math.cos(a - d) * r, 50 + Math.sin(a - d) * r, 1], [50 + Math.cos(a + d) * r, 50 + Math.sin(a + d) * r, 1]); } p.shape(spline(q, true), '#ffd23c', lw); p.shape(circle(51, 50, 12), PAPER, lw); break; } // a cog with one tooth too many
      case 'fridge': p.shape(poly([22, 8, 78, 6, 80, 90, 21, 91]), '#fff', lw); p.line(poly([22, 37, 79, 36], false), lw); p.line(poly([31, 17, 31, 29], false), lw * 1.1); p.line(poly([31, 46, 32, 64], false), lw * 1.1); p.shape(poly([46, 45, 68, 47, 66, 68, 44, 66]), '#ffd23c', lw * 0.8); p.fill(circle(57, 47, 5), RED); p.line(poly([28, 91, 28, 97], false), lw); p.line(poly([72, 90, 72, 97], false), lw); break;
      case 'pause': p.shape(poly([26, 18, 42, 16, 44, 84, 27, 83]), INK, 2); p.shape(poly([58, 17, 74, 19, 73, 83, 57, 85]), INK, 2); break;
      case 'play': { // his feet, about to
        ctx.translate(45, 80); ctx.scale(1.75, 1.75); const w = lw / 1.75; p.tube(noodle(-12, -36, -11, -8, 5), 7, HC.pink, w * 0.8); p.tube(noodle(6, -36, 13, -12, 6), 7, HC.pink, w * 0.8);
        p.shape(moved(parse(SOCK), -11, -2, 0.1, -1, 1), '#fff', w); p.line(moved(parse('-4,-5 5,-5.5'), -11, -2, 0.1, -1, 1), w * 1.2, HC.green); p.line(moved(parse('-5,0 4,-0.5'), -11, -2, 0.1, -1, 1), w * 1.2, HC.green);
        p.shape(moved(parse(SHOE), 13, -7, -0.35), HC.shoe, w); p.line(moved(parse('-7,5 7,5.5 20,5'), 13, -7, -0.35), w, '#fff'); p.line(moved(parse('2,-3 9,-8 10,-1 15,-5'), 13, -7, -0.35), w * 0.8, '#fff'); break;
      }
      case 'back': p.line(parse('88,52 60,46 22,51'), lw * 1.7); p.line(parse('44,24 30,40 16,51! 32,62 46,80'), lw * 1.7); break;
      case 'x': p.line(parse('16,18 50,50 86,84'), 14, RED); p.line(parse('84,16 50,50 14,86'), 14, RED); break;
      case 'o': p.line(circle(50, 50, 35, 32), 13, RED); break;
      case 'magnet': magnet(p, magnets++ % 8, lw * 1.25); break;
      case 'sandwich': ctx.translate(50, 44); drawSandwich(p, 0, 0, 3, lw); break;
      case 'water': ctx.translate(50, 52); ctx.scale(2, 2); p.shape(parse('-13,-19! 13,-19! 10,18! -10,18! z'), '#f0fbff', lw / 2); p.fill(poly([-11, -7, 11.5, -7, 9, 16, -9, 16]), '#35b6ff'); break;
      case 'hik': { ctx.scale(0.62, 0.62); ctx.translate(80, 152); drawHik(p, stand(), size > 200 ? 3.4 : 4.4); break; }
      case 'house': { ctx.scale(0.235, 0.235); ctx.translate(46, 408); const h: HouseView = { x: 0, gag: 'overRoof', phase: 'waiting', p: 0 }; drawHouse(p, h, { t: 0, hik: hikAt({ x: -4 }), house: h } as unknown as GameView, env(13), 'back'); break; }
      case 'icon': icon(ctx, p); break;
      case 'icon-source': p.fine = 6; about(ctx, p, 1.02); break; // see-through, for tools/store-icon.py
      default: p.shape(circle(50, 50, 30), '#ffd23c', lw); drawText(ctx, '?', 50, 68, 56, { align: 'center' });
    }
  }
  ctx.restore();
}
// eight of them, handed out in turn. Nobody buys the same magnet twice
let magnets = 0;
function magnet(p: Pen, k: number, w: number): void {
  const F = (s: string, c: string): void => p.shape(parse(s), c, w), L = (s: string, c = INK, m = 1): void => p.line(parse(s), w * m, c);
  switch (k) {
    case 0: p.shape(circle(50, 50, 34), RED, w); L('34,40 42,32 52,30', '#fff', 1.2); break;
    case 1: F('12,40 30,64 60,68 88,44 90,58 68,88 34,86 10,58 z', '#ffd400'); L('86,42 92,34'); L('28,70 50,78 70,72', '#c98200', 0.8); break; // a banana
    case 2: F('22,34 10,24 14,42 24,48 26,74 40,90 60,90 74,74 76,48 86,42 90,24 78,34 64,22 36,22 z', '#fff'); p.fill(circle(38, 48, 7), INK); F('32,68 50,62 68,68 66,86 34,86 z', '#ff9dbd'); p.fill(circle(64, 46, 4), INK); p.fill(circle(43, 76, 3), INK); p.fill(circle(57, 76, 3), INK); break; // a cow
    case 3: if (script.lang === 'fa') { drawText(p.ctx, 'H', 52, 78, 104, { weight: 0.21, align: 'center', color: '#2742e8', halo: INK, rim: 11, drunk: 0, seed: 3 }); break; } drawText(p.ctx, 'H', 50, 86, 100, { weight: 0.34, align: 'center', color: INK, drunk: 0, seed: 3 }); drawText(p.ctx, 'H', 50, 86, 100, { weight: 0.22, align: 'center', color: '#2742e8', drunk: 0, seed: 3 }); break;
    case 4: p.shape(circle(50, 56, 33, 26), '#00a86b', w); F('28,36 34,18 46,32 z', '#00a86b'); F('72,36 66,18 54,32 z', '#00a86b'); p.fill(circle(38, 50, 4), INK); p.fill(circle(62, 50, 4), INK); L('34,66 50,72 66,66'); break; // a frog, or a cat
    case 5: p.shape(circle(50, 50, 35), '#ffd23c', w); p.shape(circle(50, 50, 12), PAPER, w); for (const q of ['26,34 32,40', '70,28 66,36', '76,60 68,62', '34,74 38,66']) L(q, '#f5222d', 1.1); break; // a ring cake
    case 6: F('50,84 16,48 24,22 44,24 50,36 58,22 78,24 84,48 z', '#ff5b8f'); L('28,40 34,32', '#fff', 1.2); break;
    default: F('30,84! 26,76 46,20 54,20 74,76 72,84! z', HC.hat); p.fill(poly([35, 56, 65, 56, 60, 40, 40, 40]), '#fff'); F('16,82! 84,80! 86,92! 15,93! z', HC.hat);
  }
}
// 100 x 100, full bleed: the second before
function icon(ctx: Ctx, p: Pen): void {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 100, 100); ctx.clip();
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 100, 100); ctx.strokeStyle = GRID; ctx.lineWidth = 0.5; ctx.beginPath(); for (let i = 0; i < 14; i++) { ctx.moveTo(i * 8 + 3, 0); ctx.lineTo(i * 8 + 3, 100); ctx.moveTo(0, i * 8 + 5); ctx.lineTo(100, i * 8 + 5); } ctx.stroke();
  // coloured in round him, one stroke after the other, missing the corner
  p.begin(4); p.amp = 0.6; for (let i = 0; i < 17; i++) { const o = -58 + i * 11, a = i < 3 ? 34 - i * 9 : -20 + 9 * hash(i, 1), b = i > 14 ? 74 - (i - 14) * 14 : 118 - 9 * hash(i, 2); p.line({ closed: false, p: [o + 62 - a * 0.42 + 20, a, o + 62 - (a + b) * 0.21 + 20, (a + b) / 2, o + 62 - b * 0.42 + 20, b] }, 13.4, i % 3 === 1 ? '#ffc81f' : '#ffd23c', 0.9); }
  p.amp = 0; ctx.translate(-25, -25); ctx.scale(1.5, 1.5); about(ctx, p, 1.02); ctx.restore();
}
// in a square of 100, the face in the middle two thirds: he will not be able to hold it, and the hat knows
function about(ctx: Ctx, p: Pen, lw: number): void {
  const o = stand(); o.held = 0.75; o.body = 74; o.legs = 10; o.wide = 1.56; o.cheekL = 17; o.cheekR = 15; o.face = 1.62; o.red = 0.5; o.noArms = true; o.eyes = 'pop'; o.mouth = 'puff'; o.lookX = 0; o.lookY = -0.35; o.noMug = true; o.hat = [3, 7, 0.22];
  ctx.save(); ctx.translate(49.6, 99); ctx.scale(0.6, 0.6); p.begin(7); drawHik(p, o, lw * 3.7); ctx.restore();
}
