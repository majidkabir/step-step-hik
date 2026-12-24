// Hik, rigged. Local units are centimetres, y down, origin on the pavement between his feet.
import type { FetchId, HikView } from '../contract';
import { drawFetched } from './wishes';
import { bag } from './home';
import { circle, clamp, hash, lerp, moved, noodle, type Pen, poly, S, seg, smooth, spline, trace } from './pen';
import { HAT_SIZE, hatFace, type Ride, tower } from './juice';

export type Eyes = 'apart' | 'droop' | 'pop' | 'squeeze' | 'oneShut' | 'shut' | 'cross' | 'level' | 'down' | 'wide' | 'proud';
export type Mouth = 'roar' | 'grin' | 'puff' | 'hic' | 'wavy' | 'sleep' | 'flat' | 'think' | 'smile' | 'dots' | 'smug';
export interface Pose {
  legs: number;            // hip height
  body: number;            // body height, 70 standing
  wide: number;            // body width factor
  lean: number; bend: number; rot: number; pivot: number; dx: number; dy: number;
  footL: [number, number, number]; footR: [number, number, number]; // x, y (up), turn; L is the sock
  handL: [number, number]; handR: [number, number]; mug: number;    // hands from the shoulder, y up; mug tilt in radians
  elbowL: number; elbowR: number;
  hat: [number, number, number]; hatOver: boolean; noHat: boolean; hatLook: number;
  eyes: Eyes; mouth: Mouth; lookX: number; lookY: number;
  red: number; cheekL: number; cheekR: number; // cheeks: radius in cm, 0 = none
  held: number; cover: number; face: number; roar: number; tint: string; thin: number; // held: 0..1 pulled-together face. cover: hand over the mouth. face: size of the face. thin: arm at the door
  specs: boolean; shoes: boolean; carry: '' | FetchId; bag: boolean; sandwich: boolean; noMug: boolean; item: '' | 'key' | 'spoon'; tie: boolean;
  noArms: boolean; mugL: boolean; keyUp: boolean; keyNose: boolean; hatHand: boolean; letters: boolean; flatX: number; flatY: number; // for the visits
  hats: [number, number][]; join: number; lay: number; layAt: number; layStep: number; spill: number; splash: number; // cones on top: [air under it, turn]. join: the newest on its way up. lay: thrown ahead, and standing in a row from layAt on. spill: 0..1 the beer up and back, splash: how high
}
export const stand = (): Pose => ({
  legs: 28, body: 71, wide: 1, lean: 0, bend: 0, rot: 0, pivot: 0, dx: 0, dy: 0,
  footL: [-12, 0, 0], footR: [12, 0, 0], handL: [-19, 24], handR: [20, 14], mug: 0, elbowL: -11, elbowR: 13,
  hat: [0, 0, 0.2], hatOver: false, noHat: false, hatLook: 0, eyes: 'droop', mouth: 'grin', lookX: 0.3, lookY: 0.3,
  red: 0, cheekL: 0, cheekR: 0, held: 0, cover: 0, face: 1, roar: 0, tint: '', thin: 0, specs: false, shoes: false, carry: '', bag: false, sandwich: false, noMug: false, item: '', tie: false, noArms: false, mugL: false, keyUp: false, keyNose: false, hatHand: false, letters: false, flatX: 1, flatY: 1, hats: [], join: 1, lay: 0, layAt: 80, layStep: 29, spill: 0, splash: 0,
});

export const HC = { pink: '#ff8ab3', pinkD: '#e8427c', pinkL: '#ffc2d8', red: '#f5222d', nose: '#e8112d', hat: '#ff5b04', hatD: '#c43600', sock: '#ffffff', green: '#00884f', shoe: '#2742e8', beer: '#ffb400', beerD: '#e07b00', mouth: '#5c0a2c', tongue: '#ff4b6e' };
const mixCache = new Map<number, string>();
export function mix(a: string, b: string, t: number): string {
  const k = Math.round(clamp(t) * 24), key = k + 100 * parseInt(a.slice(1), 16) + parseInt(b.slice(1), 16) * 7;
  let r = mixCache.get(key);
  if (!r) {
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = k / 24;
    r = '#' + [16, 8, 0].map((sh) => Math.round(lerp((A >> sh) & 255, (B >> sh) & 255, f)).toString(16).padStart(2, '0')).join('');
    mixCache.set(key, r);
  }
  return r;
}

const BODY = [[-1, -3], [-23, 2], [-28, 14], [-24, 34], [-21, 54], [-14, 67], [2, 71.5], [17, 67], [23, 54], [24, 36], [28.5, 16], [22, 1]];
export const SOCK = '4,-7 4,-1 2,5 -5,7.5 -15,7 -18,3 -14,-1 -7,-2 -6,-7 z';
export const SHOE = '-7,-7! 4,-8! 9,-2 19,0 21,7! -8,7! z';
const HAT = '-14,-3 -5,-33 0,-37 5,-34 14,-3! z', HATBAND = '-9.5,-14 0,-11.5 10,-14! 6.8,-24.5! 0,-22.5 -6.8,-24.5! z';
const BRIM = '-21,-4 0,-6 21,-4 22,2 0,6 -22,2 z';

export function drawHat(p: Pen, x: number, y: number, rot: number, lw: number, look = 0): void {
  p.shape(moved(S(HAT), x, y, rot), HC.hat, lw);
  p.fill(moved(S(HATBAND), x, y, rot), '#fff');
  if (p.halo <= 0) {
    p.line(moved(S('9,-7 4.5,-31'), x, y, rot), lw * 1.5, HC.hatD);
    p.line(moved(S('-10,-14 0,-11.5 10,-14'), x, y, rot), lw * 0.6); p.line(moved(S('-7,-25 0,-23 7,-25'), x, y, rot), lw * 0.6);
  }
  p.shape(moved(S(BRIM), x, y, rot), HC.hat, lw);
  if (look) { // among family, the hat has eyes too
    const c = Math.cos(rot), s = Math.sin(rot);
    for (const e of [-4, 4]) { const ex = e, ey = -18; const X = x + ex * c - ey * s, Y = y + ex * s + ey * c; p.shape(circle(X, Y, 3.6), '#fff', lw * 0.5); p.fill(circle(X + look * 1.4, Y, 1.7), p.ink); }
  }
}

// The beer in it is always level, whatever the mug does.
export function drawMug(p: Pen, x: number, y: number, tilt: number, lw: number, spill = 0, splash = 0): void {
  if (spill > 0 && spill < 1) { // it all goes up, and all of it comes back. That is why it never empties
    const top = (f: number): number => 4 * f * (1 - f) * splash, a = top(spill), tail = spill < 0.5 ? 0 : a * smooth((spill - 0.5) * 3), sw = Math.sin(spill * 9) * 5;
    if (a > 4) p.shape(spline([[x - 7, y - 8 - tail, 1], [x - 6 + sw * 0.4, y - 10 - lerp(tail, a, 0.45)], [x - 9 + sw, y - 10 - a * 0.86], [x - 2 + sw, y - 14 - a], [x + 6 + sw, y - 10 - a * 0.84], [x + 5 + sw * 0.4, y - 10 - lerp(tail, a, 0.4)], [x + 7, y - 8 - tail, 1]], true), HC.beer, lw * 0.85);
    for (const [i, dx, k] of [[0, -11, 1.22], [1, 9, 1.38], [2, -2, 1.6]]) { const h = top(clamp(spill * 1.06 - 0.03 * i)) * k; if (h > 9) p.shape(circle(x + dx * (0.4 + spill) + sw, y - 14 - h, 4.6 - i * 0.7, 5.4 - i * 0.7), i === 1 ? '#fff' : HC.beer, lw * 0.7); }
  }
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const g = [-10, -12, 10, -12, 9, 13, -9, 13], w: number[] = [];
  for (let i = 0; i < 8; i += 2) w.push(x + g[i] * c - g[i + 1] * s, y + g[i] * s + g[i + 1] * c);
  p.line(moved(S('9,-6 19,-7 19,7 9,8'), x, y, tilt), lw * 2.6);
  p.line(moved(S('9,-6 19,-7 19,7 9,8'), x, y, tilt), lw * 0.9, '#fff');
  const glass = poly(w);
  if (p.halo > 0) { p.shape(glass, '#fff', lw); return; }
  p.fill(glass, '#f4fbff');
  const level = y - 5, q: number[] = [];
  for (let i = 0; i < 8; i += 2) { // cut the glass at the level
    const j = (i + 2) % 8, ax = w[i], ay = w[i + 1], bx = w[j], by = w[j + 1];
    if (ay >= level) q.push(ax, ay);
    if ((ay >= level) !== (by >= level)) { const t = (level - ay) / (by - ay); q.push(ax + (bx - ax) * t, level); }
  }
  if (q.length >= 6) {
    p.fill(poly(q), HC.beer);
    let x0 = 1e9, x1 = -1e9;
    for (let i = 0; i < q.length; i += 2) if (Math.abs(q[i + 1] - level) < 0.01) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); }
    if (x1 > x0) {
      p.line({ p: [x0 + 3, level + 8, x0 + 4, level + 13], closed: false }, lw * 0.8, HC.beerD); p.line({ p: [x1 - 6, level + 6, x1 - 6, level + 14], closed: false }, lw * 0.8, HC.beerD);
      p.line(glass, lw);
      const r = (x1 - x0) / 5;
      p.shape(spline([[x0 - 1.5, level + 1.5, 1], [x0 - 1, level - r * 1.2], [x0 + r * 1.4, level - r * 1.7], [(x0 + x1) / 2, level - r * 1.1], [x1 - r * 1.2, level - r * 1.9], [x1 + 2, level - r], [x1 + 1.5, level + 1.5, 1]], true), '#fff', lw * 0.85);
      return;
    }
  }
  p.line(glass, lw);
}
const INKD = '#17131f';
const HAND = '-5,3 -7,-2 -8,-7 -4,-6 -3,-11 1,-7 4,-10 5,-5 7,-1 4,4 z';
const FIST = '-6,-4 0,-6.5 6,-4 6.5,3 0,6 -6,3 z';
function hand(p: Pen, x: number, y: number, rot: number, open: boolean, col: string, lw: number): void { p.shape(moved(S(open ? HAND : FIST), x, y, rot), col, lw * 0.85); }

export function drawKey(p: Pen, x: number, y: number, lw: number): void {
  p.line(circle(x + 5, y, 4), lw * 0.95); p.line({ p: [x + 9, y, x + 14, y, x + 19, y], closed: false }, lw); p.line({ p: [x + 17, y, x + 17, y + 5], closed: false }, lw);
}
function drawSpoon(p: Pen, x: number, y: number, lw: number): void { // a soup spoon. 60 cm, and proud of it
  const c = p.ctx; c.save(); c.translate(x, y); c.rotate(-0.95); p.line({ p: [-9, 0, 14, -1, 36, 0], closed: false }, lw * 2.3); if (p.halo <= 0) p.line({ p: [-7, 0, 14, -1, 36, 0], closed: false }, lw * 1.05, '#dfe7ee', 1);
  p.shape(S('32,0 36,-8 45,-10.5 54,-6 57,0 54,6 45,10.5 36,8 z'), '#dfe7ee', lw * 1.05); if (p.halo <= 0) { p.line(S('40,-4 46,-6 51,-3'), lw * 1.1, '#fff'); p.line(S('40,5 47,6 52,3'), lw * 0.7, '#8fa3b5'); } c.restore();
}
export function drawSandwich(p: Pen, x: number, y: number, s: number, lw: number): void {
  p.shape(moved(S('-13,3! 13,3! 12,9! -12,9! z'), x, y, 0, s), '#7a4526', lw * 0.8);
  p.shape(moved(S('-13,3 -6,-4 5,-3 14,3! z'), x, y, 0, s), '#d99a72', lw * 0.8);
  p.line(moved(S('-6,-1 -2,-3'), x, y, 0, s), lw, '#2f8f4e'); p.line(moved(S('3,-2 7,0'), x, y, 0, s), lw, '#2f8f4e');
}

export function drawHik(p: Pen, o: Pose, lw: number): void {
  const c = p.ctx;
  c.save();
  c.translate(o.dx, -o.dy);
  if (o.rot) { c.translate(0, -o.pivot); c.rotate(o.rot); c.translate(0, o.pivot); }
  if (o.letters) { p.shape(poly([30, -84, 62, -94, 67, -72, 35, -62]), '#fff', lw * 0.9); p.line({ closed: false, p: [30, -84, 51, -76, 62, -94] }, lw * 0.7); p.shape(poly([-62, -40, -32, -34, -36, -13, -66, -20]), '#fff', lw * 0.9); p.line({ closed: false, p: [-62, -40, -50, -25, -32, -34] }, lw * 0.7); }
  if (o.flatX !== 1 || o.flatY !== 1) { c.translate(0, -50); c.scale(o.flatX, o.flatY); c.translate(0, 50); }
  const hip = o.legs, H = o.body / 71, W = o.wide;
  const pink = o.tint || mix(HC.pink, HC.red, o.red * 0.86), pinkD = o.tint ? '#6f7fb0' : mix(HC.pinkD, '#a30016', o.red);
  // body space: x right, y up from the hip
  const bx = (x: number, y: number): number => { const f = y / 71; return x * W + (o.lean * 71 * f + o.bend * 30 * f * f) * H; };
  const by = (y: number): number => -(hip + y * H);
  // legs behind the body
  const leg = (side: number, f: [number, number, number], sock: boolean): void => {
    const hx = bx(side * 11, 4), hy = by(4), fx = f[0], fy = -f[1] - 8, d = Math.hypot(fx - hx, fy - hy), slack = clamp((hip + 6 - d) * 0.8, 1, 16);
    p.tube(noodle(hx, hy, fx, fy, -slack - 1), 6.6, pink, lw * 0.78);
    if (sock && !o.shoes) {
      p.shape(moved(S(SOCK), fx, fy, f[2], -1, 1), HC.sock, lw * 0.9);
      if (p.halo <= 0) { p.line(moved(S('-4,-5 5,-5.5'), fx, fy, f[2], -1, 1), lw * 1.1, HC.green); p.line(moved(S('-5,0 4,-0.5'), fx, fy, f[2], -1, 1), lw * 1.1, HC.green); }
    } else {
      p.shape(moved(S(SHOE), fx, fy, f[2]), HC.shoe, lw * 0.9);
      if (p.halo <= 0) { p.line(moved(S('-7,5 7,5.5 20,5'), fx, fy, f[2]), lw * 0.8, '#fff'); p.line(moved(S('2,-3 9,-8 10,-1 15,-5'), fx, fy, f[2]), lw * 0.62, '#fff'); }
    }
  };
  // far arm
  const sLx = bx(-21, 42), sLy = by(42), hLx = sLx + o.handL[0], hLy = sLy - o.handL[1];
  if ((!o.cover || o.carry) && !o.noArms) { p.tube(noodle(sLx + 3, sLy, hLx, hLy, o.elbowL), 6.2, pink, lw * 0.78); hand(p, hLx, hLy, o.handL[0] * -0.02, !o.sandwich, pink, lw); }
  if (o.sandwich) drawSandwich(p, hLx - 1, hLy - 5, 1, lw);
  if (o.carry) drawFetched(p, o.carry, hLx - (o.sandwich ? 24 : 5), hLy - 15, lw * 0.95, -0.12); if (o.bag) bag(p, hLx - 1, hLy + 42, lw);
  if (o.mugL && !o.sandwich && !o.carry) drawMug(p, hLx - 3, hLy - 8, o.mug - o.rot, lw, o.spill, o.splash);
  leg(-1, o.footL, true); leg(1, o.footR, false);
  // body
  const pts = BODY.map(([x, y]) => [bx(x, y), by(y)]);
  const body = spline(pts, true);
  p.shape(body, pink, lw * 1.15);
  if (p.halo <= 0) {
    // shaded with the same marker, a second time over
    p.line(spline([[bx(19, 60), by(60)], [bx(17, 40), by(40)], [bx(22, 20), by(20)], [bx(18, 6), by(6)]], false), lw * 1.7, pinkD, 0.7);
    p.line(spline([[bx(13, 5), by(5)], [bx(15, 14), by(14)], [bx(13, 21), by(21)]], false), lw * 1.3, pinkD, 0.6);
    p.fill(moved(S('-16,0 -4,-8 9,-3 8,7 -5,9 z'), bx(-6, 12), by(12), 0.1, 1, H), mix(HC.pinkL, '#ff8f8f', o.red));
    // the belly button is an x. so is the place where it will happen
    const nx = bx(-2, 12 - o.held * 6), ny = by(12 - o.held * 6), kx = 3.5 + o.held * 3.5, ky = 3.3 - o.held * 1.5; // pulled flat while he holds
    p.line({ p: [nx - kx, ny - ky, nx, ny, nx + kx, ny + ky], closed: false }, lw * 0.75); p.line({ p: [nx + kx, ny - ky, nx, ny, nx - kx, ny + ky], closed: false }, lw * 0.75);
    if (o.tie) { p.shape(moved(S('0,0 -8,-5! -8,5! 0,0! 8,-5! 8,5! z'), bx(0, 22), by(22)), p.ink, lw * 0.4); }
  }
  // cheeks: two real ones, outside the line of the body
  const cy = by(lerp(31, 27, o.held)), light = mix('#ffb3cd', '#ff7d74', o.red);
  for (const [d, r] of [[-1, o.cheekL], [1, o.cheekR]] as const) if (r > 0.5) { const cx = bx(d * 23, 28) + d * r * 0.42, q = circle(cx, cy, r * 1.04, r); p.shape(q, light, lw); if (p.halo <= 0) p.line(spline([[cx - r * 0.45, cy - r * 0.25], [cx - r * 0.25, cy - r * 0.52], [cx + r * 0.1, cy - r * 0.6]], false), lw * 0.95, '#fff', 0.9); }
  if (p.halo <= 0) face(p, o, bx, by, lw, pink, pinkD);
  if (o.cover && !o.sandwich && !o.carry) { // the free hand, over the mouth. everybody knows this one
    const mx = bx(2, 24), my = by(24) + 2 + (1 - o.cover) * 12, ax = bx(-25, 12), ay = by(12), pale = mix('#ffc2d8', '#ffa9a4', o.red);
    p.tube(noodle(ax, ay, mx - 9, my + 4, 8), 6.2, pale, lw * 0.78); p.shape(moved(S('-12,0 -10,-6 -3,-8 6,-8 13,-4 14,2 9,7 -2,8 -10,6 z'), mx, my), pale, lw * 0.95); if (p.halo <= 0) p.line(moved(S('-8,-5 -2,-2 -3,4'), mx, my), lw * 0.8); // a mitten. one line, for the thumb
  }
  if (o.noHat && !o.hats.length && !o.keyUp) { const X = bx(2, 71), Y = by(71); p.line(spline([[X - 3, Y + 1], [X - 7, Y - 11], [X + 2, Y - 14], [X + 1, Y - 6]], false), lw); p.line(spline([[X + 4, Y + 1], [X + 9, Y - 9], [X + 13, Y - 7]], false), lw * 0.9); } // so that is what is under it. Two
  // hat
  if (!o.noHat) {
    const drop = o.hatOver ? 25 : 0, hx = bx(1, 69) + o.hat[0], hy = by(69 - drop) - o.hat[1] + 1;
    drawHat(p, hx, hy, o.hat[2] + o.lean * 0.5 + o.bend * 0.5, lw, o.hatLook);
  }
  if (o.hats.length) { // the ones that came along. When he takes his hat off there is another one under it
    let X = bx(1, 69) + o.hat[0], Y = by(69) - o.hat[1] + 1, R = o.hat[2] + o.lean * 0.5 + o.bend * 0.5; const n = o.hats.length, put: [number, number, number, number][] = [];
    o.hats.forEach(([gap, rot], i) => { const up = i === 0 && o.noHat ? 0 : 17.5 * (i ? HAT_SIZE[i - 1] : 1) + gap; X += Math.sin(R) * up; Y -= Math.cos(R) * up; R = rot + (i ? 0 : (o.lean + o.bend) * 0.25);
      let x = X, y = Y, r = R; if (o.join < 1 && i === n - 1) { const j = o.join, a = seg(j, 0, 0.55), b = seg(j, 0.55, 1); x = X - 38 * Math.sin(clamp(j * 1.1) * Math.PI); y = b > 0 ? Y - 26 * (1 - b * b) : lerp(-6, Y - 26, 1 - (1 - a) ** 2); r = R - (1 - j) * 6.3; } // the newest comes up behind his back
      if (o.lay > 0) { const l = smooth(clamp(o.lay * 1.5 - i * 0.22)); x = lerp(X, o.layAt + i * o.layStep, l); y = lerp(Y, -5 * HAT_SIZE[i] + i * 1.5, l * l) - Math.sin(l * Math.PI) * 34; r = lerp(R, -0.07 + 0.06 * i, l) + Math.sin(l * Math.PI) * 1.4; }
      put.push([x, y, r, HAT_SIZE[i]]); });
    put.forEach(([x, y, r, s], i) => { if (o.join < 0.18 && i === n - 1) return; c.save(); // still flat under his feet
      c.translate(x, y); c.rotate(r); c.scale(s, s); drawHat(p, 0, 0, 0, lw / s); if (o.lay > 0.9) hatFace(p, 'shut', lw / s); else if (i === n - 1) hatFace(p, o.eyes === 'wide' || o.join < 1 ? 'o' : 'open', lw / s); c.restore(); });
  }
  if (o.keyNose) { p.ctx.save(); p.ctx.translate(bx(3, 37), by(37)); p.ctx.rotate(1.45); drawKey(p, -2, 0, lw * 0.95); p.ctx.restore(); }
  // near arm and the mug
  const sRx = bx(22, 38), sRy = by(38), hRx = sRx + o.handR[0], hRy = sRy - o.handR[1];
  {
    if (!o.noMug) drawMug(p, hRx + 3, hRy - 7, o.mug - o.rot, lw, o.spill, o.splash);
    if (o.item === 'key') { if (o.keyUp) { p.ctx.save(); p.ctx.translate(hRx, hRy - 2); p.ctx.rotate(-Math.PI / 2); drawKey(p, 2, 0, lw); p.ctx.restore(); } else drawKey(p, hRx + 2, hRy - 1, lw); } if (o.hatHand) drawHat(p, hRx + 6, hRy - 6, 0.9, lw); if (o.item === 'spoon') drawSpoon(p, hRx + 2, hRy - 2, lw);
    if (!o.noArms) { p.tube(noodle(sRx - 3, sRy, hRx, hRy, o.elbowR), 6.2 - 3.4 * o.thin, pink, lw * 0.78); hand(p, hRx, hRy, 0, false, pink, lw); }
  }
  c.restore();
}

function face(p: Pen, o: Pose, bx: (x: number, y: number) => number, by: (y: number) => number, lw: number, pink: string, pinkD: string): void {
  const F = o.face, up = o.held * 6, E: [number, number, number][] = [[-7.5, 50 + up, 10.8 * F * (1 - o.held * 0.12)], [10.5, 52 + up, 8.2 * F]];
  const c = p.ctx;
  E.forEach(([x, y, r0], i) => {
    if (o.hatOver) return;
    let m = o.eyes; if (m === 'oneShut') m = i === 0 ? 'squeeze' : 'pop'; if (m === 'apart') m = 'pop'; const wide = m === 'wide'; if (wide) m = 'pop';
    const two = o.eyes === 'apart', r = wide ? 11.6 * F : r0 * (two ? 1.3 : m === 'pop' ? 1.12 : 1), X = bx(x, y), Y = by(y), L = lw * 0.72;
    if (m === 'squeeze') {
      const d = i ? -1 : 1;
      const z = F * (o.held ? (i ? 0.92 : 1.2) : 1); if (o.held) p.shape(circle(X, Y, 8.6 * z, 7.2 * z), mix('#ffd3e2', '#ffb3ac', o.red), lw * 0.6, p.ink, 0, 0); // pale lids, so that they are still two eyes at the size of a stamp
      { const q = o.held ? 0.62 : 1; p.line(spline([[X - 7.5 * z * d * q, Y - 6 * z * q], [X + 6 * z * d * q, Y, 1], [X - 7.5 * z * d * q, Y + 5 * z * q]], false), lw * (o.held ? 1 : 1.25)); } return;
    }
    if (m === 'proud') { p.shape(circle(X, Y, r, r * 0.94), pink, L); p.line(spline([[X - r * 0.72, Y + r * 0.3], [X - r * 0.1, Y - r * 0.32], [X + r * 0.74, Y + r * 0.22]], false), lw * 1.35); return; } // so good that he need not look
    if (m === 'shut') { p.shape(circle(X, Y, r, r * 0.92), pink, L); p.line(spline([[X - r * 0.9, Y + 1], [X, Y + r * 0.5], [X + r * 0.9, Y + 0.5]], false), lw * 0.9); return; }
    p.shape(circle(X, Y, r, r * 0.97), '#fff', L, p.ink, 0, 0);
    if (m === 'cross') { const q = r * 0.42; p.line({ p: [X - q, Y - q, X, Y, X + q, Y + q], closed: false }, L); p.line({ p: [X + q, Y - q, X, Y, X - q, Y + q], closed: false }, L); return; }
    const pr = m === 'pop' ? r * 0.25 : r * 0.34;
    // crossed: each eye looks at the nose first and at the world second
    const inX = m === 'level' ? 0.1 : i ? -0.3 : 0.3, sag = m === 'level' ? 0 : m === 'pop' ? -0.05 : 0.2;
    if (wide) { p.fill(circle(X, Y, r * 0.2), p.ink); return; } // nothing moves. not even these
    if (two) { p.fill(circle(X + (i ? 0.46 : -0.46) * r, Y + (i ? -0.4 : 0.36) * r, r * 0.22), p.ink); return; } // one to each side of the street
    p.fill(circle(X + (inX + o.lookX * 0.4) * r, Y + clamp(sag + o.lookY * 0.35, -0.6, 0.5) * r, pr, pr * 1.1), p.ink);
    if (m === 'droop' || m === 'down') {
      const cut = m === 'down' ? 0.25 : i ? -0.12 : 0.02, tl = i ? 0.22 : -0.2; // lids hang at different heights
      c.save(); trace(c, circle(X, Y, r + 0.3, r * 0.97 + 0.3), 0, 0); c.clip();
      p.fill(poly([X - r * 1.3, Y - r * 1.4, X + r * 1.3, Y - r * 1.4, X + r * 1.3, Y + (cut + tl) * r, X - r * 1.3, Y + (cut - tl) * r]), pinkD);
      c.restore();
      p.line({ p: [X - r * 1.02, Y + (cut - tl) * r, X, Y + cut * r, X + r * 1.02, Y + (cut + tl) * r], closed: false }, L * 1.15);
      p.line(circle(X, Y, r, r * 0.97), L);
    }
  });
  if (o.specs && !o.hatOver) { // somebody else's. They make everything bigger, his eyes too
    const [a, b] = E.map(([x, y]) => [bx(x, y), by(y)]), R = 14.5 * F; for (const q of [a, b]) { c.globalAlpha = 0.28; p.fill(circle(q[0], q[1], R, R * 0.94), '#bfe8ff'); c.globalAlpha = 1; p.line(circle(q[0], q[1], R, R * 0.94), lw * 1.75, INKD); p.line({ closed: false, p: [q[0] - R * 0.6, q[1] - R * 0.25, q[0] - R * 0.25, q[1] - R * 0.62] }, lw * 0.9, '#fff', 0.9); }
    p.line({ closed: false, p: [a[0] + R - 1, a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2, b[0] - R + 1, b[1]] }, lw * 1.6, INKD); p.fill(poly([(a[0] + b[0]) / 2 - 4, (a[1] + b[1]) / 2 - 5, (a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 - 5, (a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 + 2, (a[0] + b[0]) / 2 - 4, (a[1] + b[1]) / 2 + 2]), '#fff'); // and tape
  }
  // cheeks: three quick strokes each
  if (!o.held) for (const k of [0, 1, 2]) { p.line({ p: [bx(-19 + k * 3.4, 33), by(33), bx(-17 + k * 3.4, 37), by(37)], closed: false }, lw * 0.6, HC.nose); if (k < 2) p.line({ p: [bx(17.5 + k * 3.2, 35), by(35), bx(19 + k * 3.2, 39), by(39)], closed: false }, lw * 0.6, HC.nose); }
  const my = by(29), mx = bx(2, 29);
  switch (o.hatOver && o.mouth === 'grin' ? 'wavy' : o.mouth) {
    case 'grin':
      p.shape(moved(S('-14,-6 0,-2 16,-9 15,2 5,10 -6,9 -13,2 z'), mx, my), HC.mouth, lw * 0.8);
      p.shape(moved(S('3,2 11,0 14,8 11,16 6,14 z'), mx, my), HC.tongue, lw * 0.66); p.shape(moved(S('-8,-4! -3,-3! -4,2! -8,1! z'), mx, my), '#fff', lw * 0.4); break;
    case 'roar': { const R = o.roar, w = (13 + 6 * R) * F * o.wide * 1.2, h = (13 + 12 * R) * F, y = my + 2; p.shape(circle(mx, y, w, h), HC.mouth, lw * 1.1); p.fill(spline([[mx - w * 0.62, y + h * 0.5], [mx, y + h * 0.22], [mx + w * 0.62, y + h * 0.5], [mx + w * 0.3, y + h * 0.86], [mx - w * 0.3, y + h * 0.86]], true), HC.tongue); p.shape(poly([mx - w * 0.42, y - h * 0.86, mx - w * 0.02, y - h * 0.94, mx - w * 0.06, y - h * 0.58, mx - w * 0.36, y - h * 0.54]), '#fff', lw * 0.5); break; }
    case 'puff': { const y = by(30.5); p.line(spline([[mx - 8, y + 3.2, 1], [mx - 4, y], [mx + 4, y - 0.3], [mx + 8.5, y + 2.8, 1]], false), lw * 1.5, p.ink, 0.95); break; }
    case 'hic': p.shape(circle(mx + 1, my + 2, 7, 9.5), HC.mouth, lw * 0.85); p.fill(circle(mx + 2, my + 7, 4, 3), HC.tongue); break;
    case 'wavy': p.line(moved(S('-10,2 -5,-2 0,3 5,-2 11,2'), mx, my), lw); break;
    case 'sleep': p.shape(circle(mx + 3, my, 5, 4), HC.mouth, lw * 0.7); p.shape(moved(S('0,0 3,5 0,9 -3,5 z'), mx + 9, my + 5), '#bfe8ff', lw * 0.45); break;
    case 'flat': p.line(moved(S('-8,0! 8,0!'), mx, my), lw * 0.8); break;
    case 'smile': p.line(moved(S('-10,-3 0,4 12,-5'), mx, my), lw * 0.95); break;
    case 'smug': p.line(moved(S('-11,-1 -4,4 5,3 14,-8'), mx, my), lw * 1.25); p.line(moved(S('10,-10 14,-8 17,-4'), mx, my), lw * 0.8); break;
    case 'dots': p.line(moved(S('-4,0 4,1'), mx, my), lw); break;
    case 'think': p.line(moved(S('-9,-1 0,1 9,-4'), mx, my), lw * 0.9); p.shape(moved(S('3,0 10,-2 13,5 8,9 4,6 z'), mx, my), HC.tongue, lw * 0.6); break;
  }
  // the nose stands out over everything, also over the edge of the eyes
  const nx = bx(3, 41 + o.held * 3), ny = by(41 + o.held * 3);
  p.shape(circle(nx, ny, (7.2 - o.held * 0.8) * F, (6.2 - o.held * 0.9) * F), HC.nose, lw * 0.75); p.line(moved(S('-3,-2 -1,-3.6 2,-3.4'), nx, ny), lw * 0.7, '#fff', 0.9);
}

// 0..1, how big the hic was: read back from how fast he left the ground
const v0Of = (v: HikView): number => (v.mode === 'air' && !v.spin ? v.vy + 24 * v.sinceHic : 0);
export function powerOf(v: HikView): number {
  if (v.mode === 'visit') return 1; const v0 = v.vy + 24 * v.sinceHic, h = v.mode === 'air' ? (v0 * v0) / 48 : 3 * (v.sinceHic - v.sinceLand) ** 2; return clamp((h - 0.8) / 1.8);
}
// ---------- from the simulation to a pose ----------
// One lid after the other: he cannot believe it, he looks round to see who did it, he gets used to it, and then he always could.
const RIDE: Partial<Pose>[] = [
  { eyes: 'pop', mouth: 'hic', lookX: 0.2, lookY: 1, handL: [-30, 25], handR: [27, 32], footL: [-21, 9, 0.7], footR: [19, 4, -0.4], lean: 0.06 },
  { eyes: 'pop', mouth: 'dots', lookX: 0.9, lookY: -0.2, handL: [-33, 3], handR: [32, 10], footL: [-7, 1, 0.2], footR: [8, 4, 0.1], lean: -0.04 },
  { eyes: 'droop', mouth: 'smile', lookX: 0.8, lookY: -0.3, handL: [-1, -20], elbowL: -21, handR: [27, 27], footL: [-17, 3, 0], footR: [2, 13, -0.5], lean: -0.1 },
  { eyes: 'proud', mouth: 'smug', handL: [-30, 27], handR: [26, 41], elbowL: 9, footL: [-30, 17, 0.9], footR: [4, 0, 0.3], lean: 0.1, bend: 0.1 },
  { eyes: 'proud', mouth: 'smug', handL: [-24, 42], handR: [21, 48], elbowL: 9, elbowR: -9, footL: [-57, 24, 1.3], footR: [50, 29, -0.45], legs: 36, lean: 0.06 }, // a grand jeté
  { eyes: 'proud', mouth: 'smug', rot: -1.18, pivot: 45, handL: [9, 20], elbowL: 16, handR: [19, 22], footL: [-8, 2, 0.2], footR: [9, 9, 0.1], lean: 0.1, bend: 0.2 }, // lying down. somebody bring him a cushion
];
function act(o: Pose, a: Partial<Pose>, w: number): void { // go over into another pose
  const q = o as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(a)) q[k] = Array.isArray(v) ? (v as number[]).map((n, i) => lerp((q[k] as number[])[i], n, w)) : typeof v === 'number' ? lerp(q[k] as number, v, w) : w > 0.45 ? v : q[k];
}
export function poseOf(v: HikView, calm: boolean, step: number, extra: { oneEye: boolean; family: number; face: number; paused?: number; ride?: Ride; join?: number }): Pose {
  const o = stand(), s = v.stride;
  const n = Math.floor(s / Math.PI), odd = hash(n, 5) - 0.5, slope = v.slope;
  const swing = (ph: number, amp: number): [number, number, number] => { // one foot: half the time on the pavement, half in the air
    const a = ((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (a < Math.PI) return [lerp(amp, -amp, a / Math.PI), 0, 0];
    const t = (a - Math.PI) / Math.PI; return [lerp(-amp, amp, smooth(t)) + Math.sin(t * Math.PI) * 5, Math.sin(t * Math.PI) * 13 + (t < 0.4 ? 3 : 0), lerp(0.7, -0.45, t) * Math.sin(t * Math.PI)];
  };
  o.sandwich = v.sandwich; o.hatLook = extra.family; o.shoes = !!v.shoes; o.carry = v.carry ?? '';
  const walk = (k = 1): void => {
    o.footL = swing(s, 21); o.footR = swing(s + Math.PI, 23);
    // he is always half a step late: the feet go, the body follows, the hat follows the body
    o.lean = (Math.sin(s * 0.5 + 0.4) * 0.17 + Math.sin(s * 0.25) * 0.07 + 0.05) * k + slope * 0.12;
    o.bend = Math.sin(s * 0.5 - 0.5) * 0.22 * k;
    const heavy = Math.pow(Math.abs(Math.cos(s)), 1.4); // lands with weight twice a stride
    o.legs = 28 - heavy * 5 * k + (odd > 0.3 ? -2.5 : 0); o.body = 71 - heavy * 3 * k; o.wide = 1 + heavy * 0.04 * k;
    o.hat = [Math.sin(s * 0.5 - 1) * 2 * k, Math.max(0, Math.sin(s * 2 + 0.6)) * 2.2 * k, 0.2 + Math.sin(s * 0.5 - 1.2) * 0.14 * k];
    o.handL = [-21 + Math.sin(s + 0.6) * 9, 14 + Math.sin(s * 0.5 + 1) * 17 * k]; o.elbowL = -10;
    o.handR = [19 + Math.cos(s * 0.5) * 3, 13 + Math.sin(s + 1.1) * 3]; o.mug = slope * 0.62 + (Math.abs(slope) > 0.02 ? 0 : Math.sin(s * 0.5 + 0.8) * 0.13);
    o.lookX = 0.35 + Math.sin(s * 0.2) * 0.3; o.lookY = 0.15;
  };
  // Three drawings that grow into each other: caught it, full, too late.
  const holdFace = (): void => {
    const k = clamp(v.hold / 0.08), full = clamp(v.hold / 0.9), st = v.strain, gulp = v.hold < 0.14 ? Math.sin(clamp(v.hold / 0.14) * Math.PI) : 0;
    const t30 = Math.floor(v.hold * 24), j = (a: number): number => (calm ? 0 : (hash(t30, a) - 0.5) * (full > 0.75 ? 0.35 + st * 1.2 : 0)), throb = calm ? 0 : Math.sin(v.hold * (14 + 16 * st)) * (0.4 + st);
    o.held = k; o.lean *= 0.35; o.bend *= 0.35; o.mouth = 'puff'; o.cover = k;
    o.body = lerp(o.body, 44 + full * 4.5 - gulp * 6, k); o.legs = lerp(o.legs, 13 + full * 2.5 - gulp * 3, k); // the last centimetres are on tiptoe
    o.wide = lerp(o.wide, 1.04 + full * 0.27 + gulp * 0.12 + st * 0.05, k);
    const r = k * (4.5 + 8.2 * full); o.cheekL = r + st * 3.2 + throb * 0.8; o.cheekR = r - st * 1.2 - throb * 0.9;
    o.red = clamp(0.12 + full * 0.6 + st * 0.4) * k;
    o.eyes = extra.oneEye ? 'oneShut' : v.hold < 0.3 ? 'oneShut' : st > 0.02 ? 'apart' : 'squeeze'; o.lookX = 0.15; o.lookY = -0.5;
    if (extra.oneEye && st > 0.02) { o.lookX = 0.9; }
    if (full > 0.55) { const q = (full - 0.55) / 0.45; o.footL[2] += 0.42 * q; o.footR[2] += 0.42 * q; o.footL[1] += 2.5 * q; o.footR[1] += 2.5 * q; }
    o.hat = [j(1) * 5, 9 * k + full * 1.5 + st * 11 + Math.abs(j(6)) * 3, 0.14 + j(2) * 0.5 - gulp * 0.1]; o.dx = j(3) * 2.6;
    o.handL = [-14, 6]; o.handR = [15 + full * 5, 13 + full * 17]; o.elbowR = 10 + full * 5; // shoulders come up
    if (Math.abs(slope) < 0.02) o.mug = j(5) * 0.5;
    if (v.homing) { o.dx = 0; o.eyes = 'wide'; o.cheekL = o.cheekR = 13.5; o.red = 0.75; o.body = 50; o.legs = 17; o.wide = 1.26; o.hat = [0, 13, 0.1]; o.mug = 0; } // no trembling. He is going to do it
    else if (v.big) { // and then everything stops
      const q = smooth((v.hold - 1.15) / 0.05); o.dx = 0; o.eyes = 'wide'; o.cheekL = o.cheekR = 15.5; o.red = 1; o.body = 50.5; o.legs = 17; o.wide = 1.3; o.lean = o.bend = 0; o.footL = [-12, 3.5, 0.55]; o.footR = [12, 3.5, 0.55]; o.hat = [0, 17 + 10 * q, 0.06]; o.mug = slope * 0.62; o.handR = [23, 33];
    }
  };
  switch (v.mode) {
    case 'visit': case 'walk':
      if (v.speed > 0.05 || v.mode === 'walk') walk(v.mode === 'visit' ? 0.6 : 1); else { o.lean = Math.sin(step * 0.3) * 0.05; }
      if (v.holding) holdFace();
      if (v.sinceLand < 0.3 && v.mode === 'walk') { // flat, and the hat comes down a moment later, too far
        const fell = clamp((v.sinceHic - v.sinceLand) / 0.93, 0.5, 1), q = 1 - smooth((v.sinceLand - 0.07) / 0.13), z = v.sinceLand;
        o.body = lerp(o.body, 41, q); o.legs = lerp(o.legs, 11, q); o.wide = Math.max(o.wide, 1 + 0.42 * q * fell); if (q > 0.3) { o.lean *= 1 - q; o.bend = 0; if (!v.holding) { o.eyes = 'squeeze'; o.mouth = 'wavy'; o.handL = [-20, -6]; } o.handR = [22, 2]; o.footL = [-18, 0, 0]; o.footR = [18, 0, 0]; }
        o.hat[1] = z < 0.08 ? 27 * fell * (1 - z / 0.08) + 1 : -13 * fell * (1 - smooth((z - 0.12) / 0.17)); o.hat[2] = 0.16;
      }
      if (extra.ride && !v.holding && v.mode === 'walk' && v.sinceLand >= 0.16) { // and the finish, like a gymnast
        const n = extra.ride.n, w = smooth((v.sinceLand - 0.16) / 0.07) * (1 - smooth((v.sinceLand - 0.42) / 0.16));
        if (w > 0) act(o, n > 1 ? { eyes: n > 2 ? 'proud' : 'droop', mouth: n > 2 ? 'smug' : 'smile', handL: [-29, 30], handR: [27, 38], elbowL: 9, lean: -0.06 } : { mouth: 'smile', lookX: -0.9 }, w);
      }
      break;
    case 'air': {
      const t = v.airT, up = smooth(1 - t * 2.4), dn = smooth((t - 0.5) * 2.2), pw = powerOf(v), z = v.sinceHic;
      o.body = 71 + up * 12 - dn * 2; o.wide = 1 - up * 0.13 + dn * 0.03; o.legs = 26 + up * 6 - dn * 3;
      o.footL = [-13 - up * 3 + dn * 3, -2 * up + dn * 7 + 3, 0.7 * up - 0.3]; o.footR = [11 + dn * 8, 3 + dn * 3 - up * 4, 0.7 * up - 0.45 * dn];
      o.handL = [-20, lerp(-12, 27, smooth(t * 3)) - dn * 4]; o.handR = [19, 17 + dn * 5]; o.elbowL = -9;
      o.lean = -0.05 + dn * 0.1; o.hat = [-1 - up * 2, 4 + Math.sin(clamp(t) * Math.PI) * (10 + 12 * pw), 0.2 - Math.sin(t * Math.PI) * (0.2 + 0.5 * pw)];
      const loud = 0.12 + 0.16 * pw; o.eyes = z < loud || v.vy > 2 ? 'pop' : 'droop'; o.lookY = v.vy > 0 ? -0.5 : 0.5; o.red = 0.6 * pw * (1 - clamp(z / 0.3));
      if (z < loud) { o.mouth = 'roar'; o.roar = pw * (1 - 0.5 * clamp(z / loud)); } else o.mouth = t < 0.4 ? 'hic' : t < 0.75 ? 'dots' : 'grin';
      const ride = extra.ride && (v.holding ? extra.ride.t < 0.2 : Math.abs(extra.ride.t - z) < 0.06) ? extra.ride : undefined, flat = ride ? 1 - smooth((ride.t - 0.034) / 0.034) : 0, big = v0Of(v) > 12;
      if (ride && !v.spin && !v.holding) act(o, RIDE[ride.n < 6 ? ride.n - 1 : ride.n % 2 ? 4 : 5], smooth((z - (pw > 0.3 ? 0.2 : 0.11)) / 0.09) * (1 - smooth((t - 0.76) / 0.18)));
      if ((ride || big) && !v.spin && !v.holding) { o.spill = clamp((z - 0.03) / (big ? 0.8 : 0.5)); o.splash = 26 + 40 * pw + (ride ? 4 * Math.min(ride.n, 5) : 0); }
      const pull = (z < 0.075 ? 1 : 1 - smooth((z - 0.075) / 0.06)) * (1 - flat); // for a moment his feet have not heard yet
      if (pull > 0 && !v.spin) {
        const d = clamp((v.y - (ride?.y ?? 0)) * 100, 0, 78) * pull, a = pull * ((ride ? 0.55 : 0.35) + (ride ? 0.45 : 0.65) * pw + (big ? 0.25 : 0));
        o.legs = 26 + 4 * a; o.body = lerp(o.body, 71 * (1 + 0.62 * a), pull); o.wide = lerp(o.wide, 1 - 0.32 * a, pull); o.footL = [-12, -d, 0.35 * a]; o.footR = [12, -d, 0.35 * a]; o.handL = [-13, -34 * a]; o.elbowL = -4; o.handR = [15, -8 - 14 * a]; o.lean = 0.1 * a; o.hat = [-3 * a, 10 + 24 * a, 0.05 - 0.4 * a];
      }
      o.mug = clamp(v.vy * 0.03, -0.3, 0.3) + slope * 0.6;
      if (flat > 0 && ride) { // the hit itself: for two pictures he and the lid are the same height as a pancake
        const n = Math.min(ride.n, 5); o.dy = -(Math.max(0, v.y - ride.y) * 100 + 26) * flat; act(o, { legs: 8, body: 36, wide: 1.5 + 0.03 * n, lean: 0, bend: 0, footL: [-22, 0, 0], footR: [21, 0, 0], handL: [-29, 27], handR: [31, 30], elbowL: 6, elbowR: -6, hat: [-2, 20, 0.05], red: 0.3 }, flat); if (flat > 0.4 && !v.holding) { o.eyes = 'squeeze'; o.mouth = 'wavy'; }
      }
      if (v.holding) { const f = clamp(v.hold / 0.9); o.held = 0.6; o.cover = 1; o.cheekL = 4.5 + 7 * f; o.cheekR = 4.5 + 6 * f; o.red = 0.1 + f * 0.55; o.mouth = 'puff'; o.eyes = extra.oneEye || v.hold < 0.3 ? 'oneShut' : 'squeeze'; o.body = 62 - 9 * f; o.wide = 1.02 + 0.18 * f; o.hat[1] += 4; }
      if (v.spin) { o.rot = v.spin; o.pivot = 60; o.eyes = 'cross'; o.mouth = 'wavy'; o.handL = [-24, 20]; o.handR = [22, 22]; o.footL = [-22, 8, 0.5]; o.footR = [20, 6, -0.5]; }
      break;
    }
    case 'cured': // upright, for once
      o.body = 72; o.legs = 29; { const a = swing(s, 15), b = swing(s + Math.PI, 15); a[1] *= 0.4; b[1] *= 0.4; o.footL = a; o.footR = b; }
      o.eyes = 'level'; o.mouth = 'flat'; o.lookX = 0.3; o.lookY = 0; o.hat = [0, 0, 0]; o.handL = [-6 + Math.sin(s) * 5, -21]; o.elbowL = -3; o.handR = [13, 6]; o.elbowR = 8; o.tie = true; o.mug = slope * 0.6; break;
    case 'sit': sit(o, step, calm); break;
    case 'asleep': sit(o, step, calm); o.eyes = 'shut'; o.mouth = 'sleep'; o.lean = -0.22; o.bend = -0.25; o.hat = [-2, 0, -0.05]; o.handL = [-13, -29]; o.handR = [13, -18]; break;
    case 'fall': fallPose(o, v, step, calm); break;
  }
  if (v.hatOff > 0 && v.hatOff < 1) { const t = v.hatOff, a = Math.sin(t * Math.PI); o.hat = [o.hat[0] - a * 9, o.hat[1] + a * 46, o.hat[2] - t * Math.PI * 2]; o.lookY = -0.9; o.eyes = v.holding ? o.eyes : 'pop'; }
  const z = extra.paused;
  if (z !== undefined && !v.fall) { // stopped in the middle of a step, on one leg. Only the eyes go looking for whoever did it
    const look = Math.sin(z * 1.1), blink = z % 3.4 > 3.25;
    if (v.mode === 'walk' && !v.holding) { Object.assign(o, stand(), { sandwich: v.sandwich, hatLook: extra.family, shoes: o.shoes, carry: o.carry }); o.footR = [3, 0, 0]; o.footL = [-15, 17, 0.35]; o.lean = 0.09; o.bend = -0.12; o.handL = [-25, 14]; o.handR = [23, 15]; o.mouth = 'think'; o.hat = [2, 0, 0.27]; }
    if (o.eyes === 'droop' || o.eyes === 'pop') { o.lookX = look; o.lookY = 0.1; if (blink) o.eyes = 'shut'; }
  }
  o.face = extra.face; tower(o, v, calm, extra.join ?? 1);
  return o;
}
export function sit(o: Pose, step: number, calm: boolean): void {
  o.legs = 5; o.body = 66; o.wide = 1.06; o.footL = [33, 0, -0.25]; o.footR = [40, 1, -0.75]; o.lean = -0.08; o.bend = -0.1;
  o.handL = [-10, -30]; o.elbowL = -7; o.handR = [17, 8]; o.lookX = 0.9; o.lookY = 0.3; o.mouth = 'wavy'; o.eyes = 'droop'; if (!calm) o.hat = [0, 0, 0.2 + Math.sin(step * 0.4) * 0.04];
}
// holding on to the edge of the paper with one hand
export function hang(o: Pose): void {
  const look = o.lookX, tint = o.tint, s = o.sandwich; Object.assign(o, stand(), { tint, lookX: look, lookY: -0.1, hatLook: o.hatLook, face: o.face, sandwich: false, hats: o.hats, shoes: o.shoes }); o.noMug = s; o.handL = [4, 50]; o.elbowL = 6; o.handR = [21, 4]; o.legs = 29; o.body = 74; o.wide = 0.95; o.footL = [-9, -3, 0.6]; o.footR = [9, 2, 0.5]; o.lean = -0.08; o.hat = [3, 0, 0.32]; o.mouth = 'dots';
}
// the friendly kerb: a trip that he walks away from
export function stumble(o: Pose, t: number): void {
  const k = Math.sin(t * Math.PI); o.rot = 0.5 * k; o.pivot = 14; o.dy += 5 * k; o.handL = [-16, 30]; o.handR = [27, 17]; o.eyes = 'pop'; o.mouth = 'hic'; o.hat = [3 + 4 * k, 3 + 11 * k, 0.4]; o.lookY = 0.7; o.footL = [-24 * k - 6, 14 * k, 0.8 * k];
}
function fallPose(o: Pose, v: HikView, step: number, calm: boolean): void {
  const f = v.fall; if (!f) { sit(o, step, calm); return; }
  const t = f.t;
  if (f.kind === 'trip') {
    if (t < 0.55) { // the moment of understanding
      const k = smooth(t / 0.4); o.rot = lerp(0.5, 0.95, k); o.pivot = 14; o.footL = [-30, 18, 1]; o.footR = [-6, 3, 0.7]; o.handL = [-13, 34]; o.handR = [28, 16]; o.eyes = 'pop'; o.mouth = 'hic'; o.hat = [4 + k * 7, 5 + k * 12, 0.5]; o.lookY = 0.6; o.mug = 0.2; o.dy = 6;
    } else { sit(o, step, calm); const k = seg(t, 0.55, 0.75); o.body -= Math.sin(k * Math.PI) * 12; o.wide += Math.sin(k * Math.PI) * 0.14; o.hat[1] = (1 - k) * 34; o.eyes = t < 1.1 ? 'cross' : 'droop'; }
  } else if (f.kind === 'bonk') {
    o.hatOver = true; o.body = 60 - Math.sin(clamp(t * 4) * Math.PI) * 10; o.legs = 24; o.wide = 1.08; o.mouth = 'wavy'; o.hat = [0, -2, 0.06]; o.handL = [-24, 22]; o.handR = [23, 14];
    if (t > 0.7) { sit(o, step, calm); o.hatOver = true; o.hat = [0, 0, 0.04]; }
  } else if (f.kind === 'woken') {
    o.handL = [-13, -8]; o.handR = [8, 14]; o.mug = 0.1; o.lookY = -0.9; o.lookX = 0.6; o.eyes = 'droop'; o.mouth = 'smile'; o.lean = -0.06; o.handL = [2, 36 + (calm ? 0 : Math.sin(t * 14) * 3)]; o.elbowL = 9; // shakes hands
  } else { o.eyes = 'pop'; o.mouth = 'hic'; o.lookY = 0.8; o.handL = [-15, 38]; o.handR = [15, 38]; o.hat = [0, 14, 0.1]; o.footL = [-16, 4, 0.5]; o.footR = [15, 7, -0.4]; }
}
