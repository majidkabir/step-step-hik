// Who else would bring them.
import { circle, type Ctx, moved, noodle, Pen, S } from '../hik/art/pen';
const WING = '-6,0 -2,-9 10,-15 26,-17 46,-13! 40,-7! 44,-3! 34,-1! 36,4! 22,4 4,6 z', TIP = '30,-15 46,-13! 40,-7! 44,-3! 34,-1! 36,4! 25,3 27,-6 z', INK = '#17131f';
/** x, y: where his feet hold on. k: size. flap: -1 (down) to 1 (up). d: which way he looks. */
export function stork(c: Ctx, x: number, y: number, k: number, flap: number, d: number, tilt: number, look: number, calm: boolean, step: number): void {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k * d, k); const p = new Pen(c), lw = 2.2; p.amp = calm ? 0 : 0.4; p.begin(21 + step); const a = -0.15 - flap * 0.95;
  const wing = (dx: number, dy: number, s: number, col: string): void => { p.shape(moved(S(WING), dx, dy, s * a, s, 1), col, lw); p.fill(moved(S(TIP), dx, dy, s * a, s, 1), INK); };
  wing(2, -23, 1, '#dfe4f2'); for (const q of [-5, 4]) { p.line({ closed: false, p: [q, -13, q - 1, -6, q + 1, 1] }, 3, '#ff7a00'); }
  p.shape(S('-22,-20 -12,-29 6,-30 19,-24 21,-16 8,-10 -10,-11 -24,-14! -33,-20! z'), '#fff', lw); p.fill(S('-24,-14! -33,-20! -22,-20 -19,-14 z'), INK); p.tube(noodle(15, -22, 25, -40, -5), 7, '#fff', lw * 0.8); p.shape(circle(27, -43, 7.5), '#fff', lw); p.shape(S('32,-47! 60,-39! 33,-39! z'), '#ff7a00', lw); p.line(S('33,-43 52,-40'), 1.2);
  c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.arc(28, -45, 3.6, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(28.6 + 1.2 * (1 - look), -45 + 1.6 * look, 1.9, 0, 7); c.fill(); p.shape(S('19,-48! 21,-56 30,-57 34,-50! z'), '#2742e8', lw * 0.8); p.line(S('18,-48 37,-50'), 3, '#17131f');
  wing(-2, -22, -1, '#fff'); c.restore();
}
