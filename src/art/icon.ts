// The picture on the phone: he has it in his cheeks, and there is the cross. Drawn at any size; tools/shots.py makes the files.
import { drawHik, stand } from '../hik/art/hik';
import { circle, type Ctx, Pen, poly, S } from '../hik/art/pen';
import { stone } from './things';
import { HUES, INK, RED } from './look';
/** 100 x 100 and the middle two thirds of it are what an iPhone shows. */
export function iconBack(ctx: Ctx, size: number): void { ctx.save(); ctx.scale(size / 100, size / 100); const p = new Pen(ctx); p.amp = 0.3; p.fine = 3; p.begin(3); ctx.fillStyle = HUES[0]!.ground; ctx.fillRect(0, 0, 100, 100); p.scrib(poly([-9, -9, 109, -9, 109, 109, -9, 109]), HUES[0]!.mark, 4.4, 9, -1.05, 10); ctx.translate(50, 72); ctx.scale(0.8, 0.62); p.amp = 0.8; p.begin(8); stone(p, HUES[0]!, 47, 40, 5, true, 2.6, 'stone'); ctx.restore(); }
export function iconFront(ctx: Ctx, size: number): void {
  ctx.save(); ctx.scale(size / 100, size / 100); const p = new Pen(ctx); p.amp = 0; p.fine = 6; const o = stand(); o.held = 0.75; o.body = 74; o.legs = 10; o.wide = 1.5; o.cheekL = 17; o.cheekR = 15; o.face = 1.62; o.red = 0.45; o.noArms = true; o.noMug = true; o.eyes = 'pop'; o.mouth = 'puff'; o.lookX = 0; o.lookY = -0.3; o.hat = [3, 7, 0.22];
  ctx.save(); ctx.translate(49, 80); ctx.scale(0.47, 0.47); p.begin(7); drawHik(p, o, 3.9); ctx.restore();
  p.begin(4); for (const [w, c] of [[9.4, '#fff'], [5.6, RED]] as const) { p.line(S('60,62 66,68 73,75'), w, c, 0.8); p.line(S('73,62 66,69 60,75'), w, c, 0.8); } ctx.restore(); void circle; void INK;
}
