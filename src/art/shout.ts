// The hiccup as a word: three letters that do not touch each other. In Persian they hold hands.
import { drawText, measureText, script } from '../hik/art/lettering';
import { back, clamp, type Ctx } from '../hik/art/pen';

/** Width of the shout at this size. */
export const shoutWidth = (size: number): number => (script.lang === 'fa' ? measureText('HIK', size, { weight: 0.155 }).width : size * 1.72);
/** x: its left edge, y: the line it stands on. t: seconds since it was said, letter by letter. rim: the outline, in pixels. */
export function shout(ctx: Ctx, x: number, y: number, size: number, color: string, edge: string, rim: number, t = 9, seed = 5): void {
  if (script.lang === 'fa') { const k = back(clamp(t / 0.16)); if (k < 0.05) return; ctx.save(); ctx.translate(x + shoutWidth(size) / 2, y - size * 0.3); ctx.scale(k, k); drawText(ctx, 'HIK', 0, size * 0.3, size, { weight: 0.155, align: 'center', color, halo: edge, rim: (rim * 200) / size, seed, drunk: 1.2 }); ctx.restore(); return; }
  const at = [0, 0.69, 1.02], up = [0, -0.05, 0.03];
  for (const pass of [0, 1]) for (let n = 0; n < 3; n++) { const k = back(clamp((t - n * 0.035) / 0.13)); if (k < 0.05) continue; ctx.save(); ctx.translate(x + at[n]! * size * clamp(t / 0.12), y + up[n]! * size); ctx.scale(k, k); drawText(ctx, 'HIK'[n]!, 0, 0, size, { weight: pass ? 0.185 : 0.185 + (rim * 2) / size, color: pass ? color : edge, seed: seed + n * 3, drunk: 1.4 }); ctx.restore(); }
}
