// For looking at pages without playing them: gallery.html?moves=RRU&t=0.2
import { begin, blank, type Dir, move, parse } from '../core/rules';
import { PageArt, type Scene } from './page';
import { SCENES, type SceneId } from './scenes';
import { learn, script } from '../hik/art/lettering';
const Q = new URLSearchParams(location.search), rows = (Q.get('rows') ?? '.S. #|. b.D| .co.|~~.h.|.wi..').split('|'), list = Q.get('ch')?.split(',').map(Number) ?? [0, 1, 2, 3, 4, 5];
await learn((Q.get('lang') ?? 'en') as typeof script.lang);
if (Q.get('scene')) for (const id of Q.get('scene')!.split(',') as SceneId[]) for (const [i, sh] of SCENES[id].entries()) for (const t of Q.get('t') ? Q.get('t')!.split(',').map(Number) : [Math.max(sh.min, 3.4)]) {
  if (Q.get('only') && Number(Q.get('only')) !== i) continue; const c = document.createElement('canvas'), w = 390, h = 844, dpr = 1.5; c.width = w * dpr; c.height = h * dpr; c.style.width = '230px'; document.body.append(c); const x = c.getContext('2d')!; x.scale(dpr, dpr); sh.draw({ ctx: x, w, h, dpr, top: 47, bottom: 24, calm: true, step: 0, ended: false }, t, sh.taps ? 2 : 0); if (sh.line) { const { caption } = await import('./scenes'); caption({ ctx: x, w, h, dpr, top: 47, bottom: 24, calm: true, step: 0, ended: false }, sh.line, 9); }
}
else for (const ch of list) {
  const c = document.createElement('canvas'), W = 390, H = Number(Q.get('h') ?? 844), dpr = 2; c.width = W * dpr; c.height = H * dpr; document.body.append(c); const x = c.getContext('2d')!; x.scale(dpr, dpr);
  const art = new PageArt(); art.resize({ w: W, h: H, dpr, top: 47, bottom: 24 }); const level = parse('g', rows, ch === 5); let now = begin(level), was = now, moved = undefined as Scene['moved'];
  for (const m of Q.get('moves') ?? '') { const o = blank(), t = move(level, now, 'URDL'.indexOf(m) as Dir, o); if (typeof t === 'string') { console.log('refused', m, t); break; } was = now; now = t; moved = o; }
  const v: Scene = { level, chapter: ch, number: 1, item: 'teapot', now, was, moved, t: Number(Q.get('t') ?? 2), time: 0.6, calm: false }; const t0 = performance.now(); art.draw(x, v); const t1 = performance.now(); for (let i = 0; i < 20; i++) { v.time += 0.016; art.draw(x, v); } console.log(ch, 'first', (t1 - t0).toFixed(0), 'then', ((performance.now() - t1) / 20).toFixed(1));
}
document.title = 'ready';
