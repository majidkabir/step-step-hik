/** Bots that play whole nights. npx vite-node tools/party-bots.ts [nights] */
import * as P from '../src/party/rules'
export type Skill = 'mash' | 'greedy' | 'human' | 'think'
const pr = (r: P.Room) => { let s = 0; for (const g of r.guests) if (g.cell >= 0) s += g.hits / P.needs(g.kind); return s }
function value(n: P.Night, r: P.Room, depth: number, width: number): number {
  if (P.won(r)) return 1e6 + r.swipes * 10; if (P.lost(r)) return r.score - 1e5
  if (!depth) return r.score + pr(r) * r.goal * .02 + (r.goal * .03 * P.people(r))
  let b = -1e9; for (let d = 0; d < 4; d++) if (P.canGo(r, d)) { const m = P.copyNight(n), q = P.copyRoom(r); P.swipe(m, q, d as P.Dir, null); b = Math.max(b, value(m, q, depth - 1, width)) } return b
}
export function choose(n: P.Night, r: P.Room, skill: Skill, x: P.Rand): P.Dir {
  const ok = [0, 1, 2, 3].filter(d => P.canGo(r, d)); if (skill === 'mash') return ok[Math.floor(x() * ok.length)] as P.Dir
  let b = -1e9, best = ok[0]!; for (const d of ok) { const m = P.copyNight(n), q = P.copyRoom(r); P.swipe(m, q, d as P.Dir, null); const v = (skill === 'greedy' ? q.score + pr(q) * .5 : value(m, q, skill === 'human' ? 1 : 3, 0) + (skill === 'human' && x() < .2 ? x() * r.goal * .3 : 0)) + x() * .01; if (v > b) { b = v; best = d } } return best as P.Dir
}
export function play(seed: number, skill: Skill, cap = 30, pick?: (n: P.Night, o: P.Offer[], x: P.Rand) => P.Offer) {
  const x = P.rng(seed), n = P.newNight(), y = P.rng(seed + 99); let swipes = 0, best = 0, close = 0, bigs = 0; const mult: number[] = []
  while (n.room <= cap) { const r = P.openRoom(n, x); let l = 0
    while (!P.won(r) && !P.lost(r)) { const ev = P.swipe(n, r, choose(n, r, skill, y)); swipes++; const c = ev.filter(e => e.t === 'pop').length; best = Math.max(best, c); if (c >= 6) bigs++; l = r.swipes }
    if (P.lost(r)) return { room: n.room, swipes, best, close, bigs, n, mult, near: r.score / r.goal }
    if (l <= 1) close++; mult.push(r.score / r.goal); const o = P.offers(n, x); P.take(n, pick ? pick(n, o, y) : o[Math.floor(y() * o.length)]!) }
  return { room: cap + 1, swipes, best, close, bigs, n, mult, near: 1 }
}
