/** Hiccup Party: the whole game as plain rules. No drawing, no clock, no chance except through a seed. */
export type Kind = 'plain' | 'granny' | 'big' | 'skid' | 'trumpet' | 'twin' | 'giggler' | 'photo' | 'social' | 'waiter' | 'baby' | 'cat' | 'copy' | 'prof' | 'dj' | 'late'
export type Thing = 'door' | 'soap' | 'beam' | 'hat' | 'lungs' | 'cake' | 'echo' | 'bell'
export type Dir = 0 | 1 | 2 | 3
export const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]
export const KINDS: Kind[] = ['granny', 'big', 'skid', 'trumpet', 'twin', 'giggler', 'photo', 'social', 'waiter', 'baby', 'cat', 'copy', 'prof', 'dj', 'late']
export const THINGS: Thing[] = ['door', 'soap', 'beam', 'hat', 'lungs', 'cake', 'echo', 'bell']

/** Someone on the guest list, for the whole night. `worth` can grow. */
export interface Name { kind: Kind; worth: number }
export interface Guest { name: number; kind: Kind; hits: number; cell: number; pops: number }
export interface Room { w: number; h: number; hik: number; at: number[]; guests: Guest[]; swipes: number; beat: number; score: number; goal: number; served: number }
export interface Night { room: number; list: Name[]; things: Thing[]; mult0: number }
export type Ev =
  | { w: number; t: 'dash'; from: number; to: number; d: number; bump: number }
  | { w: number; t: 'hic'; g: number; hits: number; from: number }
  | { w: number; t: 'move'; g: number; from: number; to: number; d: number }
  | { w: number; t: 'thud'; g: number; d: number }
  | { w: number; t: 'pop'; g: number; cell: number; kind: Kind; n: number; gain: number; stays: boolean }
  | { w: number; t: 'hik'; cell: number }
  | { w: number; t: 'enter'; g: number; cell: number }
  | { w: number; t: 'swipe' }
  | { w: number; t: 'echo' }
  | { w: number; t: 'grow'; g: number; by: number }
  | { w: number; t: 'empty'; gain: number }

export const START_WORTH: Partial<Record<Kind, number>> = { prof: 15, late: 0, cat: 0, copy: 4, baby: 2, trumpet: 2, big: 3, granny: 2, waiter: 3, skid: 2 }
export const needs = (k: Kind) => k === 'granny' ? 1 : k === 'prof' ? 4 : 2
export const lives = (k: Kind) => k === 'big' ? 3 : 1
export const named = (kind: Kind): Name => ({ kind, worth: START_WORTH[kind] ?? 1 })
export const newNight = (): Night => ({ room: 1, list: Array.from({ length: 8 }, () => named('plain')), things: [], mult0: 0 })

export function rng(seed: number) { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export type Rand = () => number
export function shuffle<T>(a: T[], r: Rand) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j]!, a[i]!] } return a }

export const tune = { goal0: 8, grow: 1.45, late: 0, swipes: 9, fill: .62, chain: true, hik: true, spread: true }
export const goalFor = (room: number) => { const x = tune.goal0 * Math.pow(tune.grow, room - 1) * (1 + tune.late * Math.max(0, room - 8)); const s = x < 50 ? 1 : x < 500 ? 5 : x < 5000 ? 50 : 500; return Math.round(x / s) * s }
export function sizeFor(n: number): [number, number] { for (const s of [[4, 4], [4, 5], [5, 5], [5, 6], [5, 7], [6, 7], [6, 8]] as [number, number][]) if (n / (s[0] * s[1]) <= tune.fill) return s; return [7, 8] }

export function openRoom(n: Night, r: Rand): Room {
  const extra = n.things.includes('door') ? 3 : 0, count = Math.min(n.list.length, 34) + extra, [w, h] = sizeFor(count), cells = shuffle([...Array(w * h).keys()], r), hik = cells.pop()!
  const at = new Array<number>(w * h).fill(-1), who = [...shuffle([...n.list.keys()], r).slice(0, count - extra), ...Array<number>(extra).fill(-1)]
  const guests = who.map((name, i): Guest => { const cell = cells.pop()!; at[cell] = i; return { name, kind: name < 0 ? 'plain' : n.list[name]!.kind, hits: 0, cell, pops: 0 } })
  return { w, h, hik, at, guests, swipes: tune.swipes, beat: 0, score: 0, goal: goalFor(n.room), served: 0 }
}
export const copyRoom = (r: Room): Room => ({ ...r, at: r.at.slice(), guests: r.guests.map(g => ({ ...g })) })
export const copyNight = (n: Night): Night => ({ ...n, list: n.list.map(x => ({ ...x })), things: n.things })
export const next = (r: Room, c: number, d: number) => { const x = c % r.w + DX[d]!, y = Math.floor(c / r.w) + DY[d]!; return x < 0 || y < 0 || x >= r.w || y >= r.h ? -1 : y * r.w + x }
export const canGo = (r: Room, d: number) => next(r, r.hik, d) >= 0
export const BEAT = 3
export const people = (r: Room) => r.guests.reduce((s, g) => s + (g.cell >= 0 && g.kind !== 'cat' ? 1 : 0), 0)

/** One swipe. Changes the room and the night; returns everything that happened, in waves. */
export function swipe(n: Night, r: Room, d: Dir, log: Ev[] | null = []): Ev[] {
  const has = (t: Thing) => n.things.includes(t), ev = (e: Ev) => { log?.push(e) }
  let wave = 0, chain = 0, mult = n.mult0 + (has('hat') ? 3 : 0), gained = 0, echoed = false, last: Kind = 'plain', now: number[] = [], soon: number[] = []
  const before = people(r)
  const hic = (i: number, by: number, from: number) => { const g = r.guests[i]!; if (g.cell < 0 || g.kind === 'cat' || g.hits >= needs(g.kind)) return; g.hits += by; ev({ w: wave, t: 'hic', g: i, hits: g.hits, from }); if (g.hits >= needs(g.kind)) soon.push(i) }
  const shove = (cell: number, dir: number, depth = 0) => {
    if (cell < 0) return; const i = r.at[cell]!; if (i < 0) return; const g = r.guests[i]!
    if (g.kind === 'big') { hic(i, 1, cell); return }
    let to = cell, steps = g.kind === 'skid' || g.kind === 'cat' ? 99 : has('soap') ? 2 : 1, t = next(r, to, dir)
    while (steps > 0 && t >= 0 && r.at[t]! < 0 && t !== r.hik) { to = t; steps--; t = next(r, to, dir) }
    if (g.kind === 'cat') mult += 3; if (to !== cell) { r.at[cell] = -1; r.at[to] = i; g.cell = to; ev({ w: wave, t: 'move', g: i, from: cell, to, d: dir }) } else ev({ w: wave, t: 'thud', g: i, d: dir })
    const stopped = steps > 0
    if (stopped && t >= 0 && r.at[t]! >= 0) { if (g.kind === 'cat') { hic(r.at[t]!, 2, to); around(to); if (depth < 6) shove(t, dir, depth + 1) } else hic(r.at[t]!, g.kind === 'skid' ? 2 : 1, to) }
    hic(i, stopped && t < 0 && has('beam') ? 2 : 1, cell)
  }
  const around = (c: number) => { for (let q = 0; q < 4; q++) { const j = next(r, c, q); if (j >= 0 && r.at[j]! >= 0) hic(r.at[j]!, 2, c) } }
  const corners = (cell: number) => { const x = cell % r.w, y = Math.floor(cell / r.w); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) if (x + a >= 0 && x + a < r.w && y + b >= 0 && y + b < r.h) { const j = r.at[(y + b) * r.w + x + a]!; if (j >= 0) hic(j, 1, cell) } }
  const effect = (k: Kind, i: number, cell: number) => {
    const g = r.guests[i]!
    if (k === 'trumpet') for (let q = 0; q < 4; q++) { let c = next(r, cell, q); while (c >= 0 && r.at[c]! < 0) c = next(r, c, q); shove(c, q) }
    else for (let q = 0; q < 4; q++) shove(next(r, cell, q), q)
    if (k === 'baby') corners(cell)
    if (k === 'twin') r.guests.forEach((o, j) => { if (j !== i && o.cell >= 0 && (o.kind === 'twin' || o.kind === 'copy')) hic(j, 1, cell) })
    if (k === 'photo') mult += 4
    if (k === 'waiter' && r.served < 3) { r.served++; r.swipes++; ev({ w: wave, t: 'swipe' }) }
    if (k === 'giggler' && g.name >= 0) { n.list[g.name]!.worth += 2; ev({ w: wave, t: 'grow', g: i, by: 2 }) }
    if (k === 'dj' && chain >= 8) { n.mult0 += 2; ev({ w: wave, t: 'grow', g: i, by: 0 }) }
  }
  const run = () => {
    while (soon.length) {
      now = soon; soon = []; wave++
      for (const i of now) {
        const g = r.guests[i]!; if (g.cell < 0) continue
        const cell = g.cell, k = g.kind === 'copy' ? last : g.kind; chain++; if (tune.chain) mult++; else mult = 1; g.pops++
        let worth = g.name >= 0 ? n.list[g.name]!.worth : 1; if (g.kind === 'plain' && has('cake')) worth += 2; if (g.kind === 'late') worth = chain
        const gain = worth * mult; gained += gain; const stays = g.pops < lives(g.kind)
        g.hits = 0; if (!stays) { r.at[cell] = -1; g.cell = -1 }
        ev({ w: wave, t: 'pop', g: i, cell, kind: k, n: chain, gain, stays })
        effect(k, i, cell); if (g.kind !== 'copy') last = g.kind
        if (k === 'social' && r.at[cell]! < 0 && cell !== r.hik && r.guests.length < 80) { r.guests.push({ name: -1, kind: 'plain', hits: 0, cell, pops: 0 }); r.at[cell] = r.guests.length - 1; ev({ w: wave, t: 'enter', g: r.guests.length - 1, cell }) }
      }
      if (has('echo') && !echoed && chain >= 7) { echoed = true; wave++; ev({ w: wave, t: 'echo' }); r.guests.forEach((g, i) => { if (g.cell >= 0) hic(i, 1, g.cell) }) }
    }
  }
  r.swipes--
  const from = r.hik; let to = from, t = next(r, to, d)
  while (t >= 0 && r.at[t]! < 0) { to = t; t = next(r, to, d) }
  r.hik = to; const bump = t >= 0 ? r.at[t]! : -1
  ev({ w: 0, t: 'dash', from, to, d, bump })
  if (bump >= 0) { if (r.guests[bump]!.kind === 'cat') shove(t, d); else hic(bump, 1, to) }
  run()
  if (tune.hik && ++r.beat >= BEAT) { r.beat = 0; wave++; ev({ w: wave, t: 'hik', cell: r.hik }); for (let q = 0; q < 4; q++) shove(next(r, r.hik, q), q); if (has('lungs')) corners(r.hik); run() }
  if (before > 0 && people(r) === 0) { wave++; const more = gained * (has('bell') ? 3 : 1); ev({ w: wave, t: 'empty', gain: more }); gained += more }
  r.score += gained
  return log ?? []
}
export const won = (r: Room) => r.score >= r.goal
export const lost = (r: Room) => !won(r) && (r.swipes <= 0 || people(r) === 0)

export type Offer = { guest: Kind } | { thing: Thing }
export function offers(n: Night, r: Rand, open: { kinds: Kind[]; things: Thing[] } = { kinds: KINDS, things: THINGS }): Offer[] {
  const k = shuffle(open.kinds.slice(), r), t = shuffle(open.things.filter(x => !n.things.includes(x)), r), out: Offer[] = [{ guest: k[0]! }, { guest: k[1]! }]
  out.push(t.length && n.room % 2 === 0 ? { thing: t[0]! } : { guest: k[2]! }); return out
}
export function take(n: Night, o: Offer): void { if ('thing' in o) n.things = [...n.things, o.thing]; else { n.list.push(named(o.guest)); if (o.guest === 'twin') n.list.push(named('twin')) } n.room++ }
