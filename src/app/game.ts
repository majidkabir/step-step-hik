// What happens when: scenes, pages, slips. It owns the state and asks the drawing and the sound to follow.
import { begin, blank, type Dir, type Level, move, type Moved, parse, type State } from '../core/rules';
import { solve } from '../core/solve';
import { CHAPTERS, type Page } from '../content/levels';
import { type Lang, LINES, say, type Slip, SLIPS, type UiKey } from '../content/story';
import { lasts, PageArt, type Scene } from '../art/page';
import { caption, forgetPictures, SCENES, type SceneId, type Stage, titleCard } from '../art/scenes';
import { type Hit, tr, Ui } from '../art/ui';
import type { Dropped } from '../art/things';
import { drawText, fromRight, learn, script } from '../hik/art/lettering';
import { clamp, type Ctx, smooth } from '../hik/art/pen';
import { INK } from '../art/look';
import { Leaf } from '../art/life';
import type { Sound } from '../audio/index';
import { type Save, store } from './saves';

export interface Buzz { tick(): void; firm(): void; thump(): void }
export const idOf = (ch: number, i: number): string => `${ch + 1}.${i + 1}`;
const BEAT = 0.46, ENDS: Record<number, SceneId> = { 0: 'end1', 1: 'end2', 2: 'end3', 3: 'end4', 4: 'finale', 5: 'end6' };
type Screen = { k: 'title' } | { k: 'scene'; id: SceneId; shot: number; t: number; tapped: number; then: () => void; cues: number } | { k: 'play' } | { k: 'slip'; t: number; item?: Dropped; moves: number; dance?: { i: number; t: number; wait: number } } | { k: 'pages'; chapter: number } | { k: 'room' } | { k: 'settings'; back: Screen };
/** Lines of the last page: when each begins, in seconds after the one before was read. */
const TALK = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] as const;

export class Game {
  screen: Screen; ch = 0; i = 0; page!: Page; level!: Level; scene!: Scene; past: { s: State; m: Moved; before: State }[] = []; wait: Dir[] = []; time = 0; since = 0; hits: Hit[] = []; pressed = ''; idle = 0; talk?: { n: number; t: number }; leaf = new Leaf(); turning = false; back0: { q: { s: State; m: Moved; before: State }[]; rate: number; end: State } | undefined; opened = 0; art = new PageArt(); fade = 1; f = { w: 390, h: 844, dpr: 1, top: 0, bottom: 0 }; best = new Map<string, number>(); says = ''; tried = false;
  constructor(public save: Save, private sound: Sound, private buzz: () => Buzz, private calmByPhone: () => boolean) { this.screen = { k: 'title' }; [this.ch, this.i] = save.at; if (!CHAPTERS[this.ch]?.[this.i]) { this.ch = 0; this.i = 0; } this.open(this.ch, this.i, false); this.screen = { k: 'title' }; }
  get calm(): boolean { return this.save.calm ?? this.calmByPhone(); }
  resize(f: Game['f']): void { this.f = f; this.art.resize(f); forgetPictures(); }
  solved(ch: number, i: number): boolean { return idOf(ch, i) in this.save.solved; }
  /** The first page that is not solved; everything before it can be opened. */
  reach(): [number, number] { for (let c = 0; c < CHAPTERS.length; c++) for (let i = 0; i < CHAPTERS[c]!.length; i++) if (!this.solved(c, i)) return [c, i]; const c = CHAPTERS.length - 1; return [c, CHAPTERS[c]!.length - 1]; }
  can(ch: number, i: number): boolean { const [c, j] = this.reach(); return ch < c || (ch === c && i <= j) || this.solved(ch, i); }
  /** Is anything moving that has to be smooth? */
  get busy(): boolean { const s = this.screen, v = this.scene; return this.fade < 1 || this.leaf.on || !!this.back0 || this.time - this.opened < 1.8 || !!this.pressed || s.k === 'scene' || (s.k === 'slip' && (s.t < 1 || !!s.dance)) || (s.k === 'play' && (v.t < 1.1 || !!v.bump || this.wait.length > 0 || !!v.hint || v.now.won || !!this.talk)); }
  /** The last page, while something is being said. */
  get talking(): boolean { return !!this.talk && this.talk.n < TALK.length; }
  get last(): boolean { return this.ch === 4 && this.i === CHAPTERS[4]!.length - 1; }

  open(ch: number, i: number, show = true): void {
    this.ch = ch; this.i = i; this.page = CHAPTERS[ch]![i]!; this.level = parse(idOf(ch, i), this.page.rows, ch === 5); this.past = []; this.wait = []; this.since = 0; this.idle = 0; this.talk = undefined; this.tried = false; this.reset(); if (show) { this.save.at = [ch, i]; store(this.save); this.screen = { k: 'play' }; this.turning = true; this.opened = this.time; this.sound.newPage(); this.sound.ready(ch); this.sound.play('kit:paper', 0.3); this.sound.play('kit:alight', 0.32, 0.62); const l = this.page.lesson; this.says = l ? tr(l) : `${tr(`place${ch + 1}` as UiKey)} ${i + 1}`; }
  }
  private reset(): void { this.scene = { level: this.level, chapter: this.ch, item: this.page.item, number: this.i, now: begin(this.level), t: 9, time: this.time, calm: this.calm, lesson: !!this.page.lesson }; }

  // ---------- moving ----------
  go(d: Dir): void {
    if (this.screen.k !== 'play') { return; } if (this.talking) return; this.settle(); if (this.wait.length < 2) this.wait.push(d); this.idle = 0;
  }
  private take(): void {
    const v = this.scene; if (v.moved && v.t < lasts(v.moved) - 0.02) return; const d = this.wait.shift(); if (d === undefined || v.now.won) return;
    if (this.last && v.now.n === 2 && !this.talk) { this.wait = []; this.talk = { n: -1, t: 0 }; v.said = 0; v.hint = undefined; this.sound.hush(9); this.says = say(LINES.f1, script.lang); return; } // and this time somebody else says it
    const from = v.now, m = blank(), t = move(this.level, from, d, m); v.hint = undefined;
    if (typeof t === 'string') { v.bump = { d, t: 0 }; this.sound.play(t === 'locked' ? 'kit:latch' : from.n === 2 ? 'kit:oof' : 'kit:pshoe', 0.26); this.buzz().tick(); this.wait = []; return; }
    this.past.push({ s: t, m, before: from }); v.was = from; v.now = t; v.moved = m; v.t = 0; v.bump = undefined; this.noise(m, from.n, false);
    if (t.won) { this.sound.play('kit:creak', 0.2, 0.05); }
  }
  private noise(m: Moved, n: number, full: boolean): void {
    const s = this.sound, late = m.kind === 'hic' ? 0.42 : 0.12, hers = this.level.hers; s.beat(m.kind === 'hic' ? 2 : n, { full, hers }); if (!full) { if (m.kind === 'hic') this.buzz().thump(); else this.buzz().tick(); }
    m.via.forEach((_, i) => s.play(`lid:bin:${[62, 66, 69][Math.min(i, 2)]}`, 0.6, 0.42 * (i + 1))); if (m.pushed) { s.play('kit:freewheel', 0.18); if (m.pushed.fell) s.play('kit:bin', 0.5, 0.15); } if (m.cones.some(([a, b]) => a !== b)) { s.play('hic:cone', 0.24, 0.12); s.play('lid:cone:74', 0.2, 0.42); } if (m.drank) s.play('kit:glug', 0.4, late); if (m.item) { s.play('bell:78', 0.22, late); s.play('bell:81', 0.2, late + 0.09); } if (m.rubbed !== undefined) s.play('kit:rub', 0.16, 0.1); if (m.opened) { s.play('bell:74', 0.26, late); s.play('kit:latch', 0.3, late + 0.06); } if (m.shut) s.play('kit:shut', 0.2, late); if (m.house && m.house[0] !== m.house[1]) s.play('kit:hop', 0.3, 0.4);
  }
  /** Runs moves backwards, like a film: one for undo, all of them for a fresh start. */
  private film(q: { s: State; m: Moved; before: State }[], seconds: number): void { const v = this.scene, end = q[0]!.before; v.hint = undefined; if (this.calm) { v.now = end; v.moved = v.was = undefined; v.t = 9; return; } const all = q.reduce((n, x) => n + lasts(x.m), 0); this.back0 = { q: [...q], rate: Math.max(1.6, all / seconds), end }; this.frame0(); }
  private frame0(): void { const b = this.back0!, x = b.q.pop(), v = this.scene; if (!x) { this.settle(); return; } v.was = x.before; v.now = x.s; v.moved = x.m; v.t = lasts(x.m); v.rewind = true; }
  private settle(): void { const b = this.back0; if (!b) return; const v = this.scene; this.back0 = undefined; v.now = b.end; v.moved = v.was = undefined; v.t = 9; v.rewind = false; }
  undo(): void { if (this.screen.k !== 'play' || this.talk) return; this.settle(); const q = this.past.pop(); if (!q) return; this.wait = []; this.idle = 0; this.film([q], 0.2); this.sound.undo(); this.buzz().tick(); }
  again(): void { if (this.screen.k !== 'play' || !this.past.length || this.talk) return; this.settle(); const q = this.past; this.past = []; this.wait = []; this.idle = 0; this.film(q, Math.min(0.95, 0.25 + q.length * 0.07)); this.sound.play('kit:tear', 0.25); this.sound.newPage(); }
  /** The hat knows the way from wherever he stands; and if there is none, it says so. */
  hat(): void {
    if (this.screen.k !== 'play' || this.scene.now.won) return; this.settle(); const v = this.scene; this.wait = []; this.idle = 0; if (this.talk) return; if (this.last && v.now.n === 2) { v.hint = { d: 0, t: 0, no: true }; this.shrug = true; this.says = tr('hatShrug'); return; }
    let r = this.page.item && !this.save.items.includes(this.page.item) && !v.now.item ? solve(this.level, v.now, true, 60_000) : undefined; if (!r?.moves) r = solve(this.level, v.now, false, 150_000); this.shrug = false; if (r.moves?.length) { v.hint = { d: r.moves[0]!, t: 0 }; this.sound.play('kit:hat1', 0.2); this.sound.play('kit:circle', 0.16, 0.1); this.says = ['↑', '→', '↓', '←'][r.moves[0]!]!; } else { v.hint = { d: 0, t: 0, no: true }; this.sound.play('kit:hatBye', 0.2); this.says = tr('hatNo'); }
  }
  shrug = false;

  // ---------- from one thing to the next ----------
  private won(): void {
    const id = idOf(this.ch, this.i), n = this.past.length, s = this.save, item = this.scene.now.item && this.page.item && !s.items.includes(this.page.item) ? this.page.item : undefined; s.solved[id] = Math.min(n, s.solved[id] ?? 1e9); if (item) s.items.push(item); store(s);
    if (this.last) { this.show('finale', () => this.after(4)); return; } this.screen = { k: 'slip', t: 0, item, moves: n }; const q = this.slipOf(); this.says = say(q.t, script.lang); const who = q.who === 'her' ? 'hHmm' : q.who === 'him' ? 'mumble' : q.who === 'preben' ? 'preben' : q.who === 'cone' ? 'cones' : q.who === 'door' ? 'hEvening' : ''; this.sound.play('kit:paper', 0.3); if (who) this.sound.play(`kit:${who}`, 0.24, 0.35); else this.sound.play('kit:pen', 0.25, 0.2);
  }
  slipOf(): Slip { return SLIPS[this.ch]![this.i]!; }
  next(): void {
    if (this.screen.k !== 'slip' || this.screen.t < 0.45) return; const end = this.i === CHAPTERS[this.ch]!.length - 1; if (!end) { this.open(this.ch, this.i + 1); return; } const ch = this.ch; this.show(ENDS[ch]!, () => this.after(ch));
  }
  private after(ch: number): void { if (ch < CHAPTERS.length - 1) this.open(ch + 1, 0); else this.toPages(ch); }
  dance(): void { if (this.screen.k === 'slip') { this.sound.newPage(); this.screen.dance = { i: -1, t: 0, wait: 0.35 }; } }
  show(id: SceneId, then: () => void): void { this.screen = { k: 'scene', id, shot: 0, t: 0, tapped: 0, then, cues: 0 }; this.turning = true; if (!this.save.seen.includes(id)) { this.save.seen.push(id); store(this.save); } this.speak(); this.sound.ready(id === 'prologue' ? 0 : this.ch); for (const k of ['end:g0', 'hic:itself', 'kit:mmHm']) this.sound.play(k, 0); }
  private speak(): void { const s = this.screen; if (s.k !== 'scene') return; const sh = SCENES[s.id][s.shot]!; this.says = sh.line ? say(LINES[sh.line], script.lang) : s.id === 'prologue' && s.shot === 2 ? say(LINES.p3, script.lang) : ''; }
  private forward(): void { const s = this.screen; if (s.k !== 'scene') return; s.shot++; s.t = 0; s.tapped = 0; s.cues = 0; if (s.shot >= SCENES[s.id].length) { s.then(); return; } this.speak(); }
  start(): void { this.sound.unlock(); if (!this.save.seen.includes('prologue')) this.show('prologue', () => this.open(0, 0)); else this.open(this.ch, this.i); }
  toPages(ch = this.ch): void { this.screen = { k: 'pages', chapter: ch }; this.turning = true; this.opened = this.time; this.sound.play('kit:paper', 0.3); this.says = tr(`place${ch + 1}` as UiKey); }
  back(): boolean { const s = this.screen; if (s.k === 'settings') { this.screen = s.back; return true; } if (s.k === 'room') { this.toPages(); return true; } if (s.k === 'play' || s.k === 'slip') { this.toPages(); return true; } if (s.k === 'pages') { this.screen = { k: 'title' }; return true; } return false; }
  async speakIn(l: Lang): Promise<void> { await learn(l); this.save.lang = l; store(this.save); forgetPictures(); this.art.clear(); document.documentElement.lang = l; document.documentElement.dir = l === 'fa' ? 'rtl' : 'ltr'; document.title = tr('title'); this.says = tr('language'); }

  /** A tap anywhere. True if it meant something. */
  tap(x: number, y: number): boolean {
    this.sound.unlock(); for (let i = 0; i < this.hits.length; i++) { const h = this.hits[i]!; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.go(); this.buzz().tick(); return true; } }
    const s = this.screen; if (s.k === 'title') { this.start(); return true; }
    if (s.k === 'scene') { const sh = SCENES[s.id][s.shot]!; if (sh.taps && s.tapped < sh.taps) { if (s.t > 0.35 || !s.tapped) { s.tapped++; s.t = 0; this.sound.play('kit:stroke', 0.4); this.sound.play('kit:strokelet', 0.3, 0.2); this.sound.play(`bell:${[74, 78, 81][s.tapped - 1]}`, 0.16, 0.2); } return true; } if (s.t > sh.min * 0.5) this.forward(); return true; }
    if (s.k === 'play') { if (this.talking) { if (this.talk!.t > 0.7) this.talk!.t = 99; return true; } const [hx, hy] = this.art.at(this.level, this.scene.now.p), dx = x - hx, dy = y - hy, c = this.art.c; if (Math.max(Math.abs(dx), Math.abs(dy)) > c * 0.45 && Math.min(Math.abs(dx), Math.abs(dy)) < c * 0.62 && Math.max(Math.abs(dx), Math.abs(dy)) < c * 5) { this.go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0); return true; } } // on a square beside him, or further on in that direction
    return false;
  }

  // ---------- time ----------
  tick(dt: number): void {
    this.time += dt; this.since += dt; this.idle += dt; this.fade = 1; this.leaf.tick(dt); const s = this.screen, v = this.scene; v.time = this.time; v.age = s.k === 'play' ? this.time - this.opened : 9; v.idle = this.idle; v.loud = v.moved?.kind === 'hic' && !v.rewind && v.was ? v.t : 9; const dir = v.moved && !v.rewind ? v.moved.dir : -1, want = dir === 1 ? 1 : dir === 3 ? -1 : (v.face ?? 1) < 0 ? -1 : 1; v.face = (v.face ?? 1) + (want - (v.face ?? 1)) * Math.min(1, dt * (this.calm ? 99 : 17)); if (Math.abs(want - v.face) < 0.02) v.face = want; v.calm = this.calm; if (v.hint) { v.hint.t += dt; if (v.hint.t > 3.4) v.hint = undefined; } if (v.bump) { v.bump.t += dt; if (v.bump.t > 0.5) v.bump = undefined; }
    if (s.k === 'scene') { s.t += dt; const sh = SCENES[s.id][s.shot]!; while (sh.cues && s.cues < sh.cues.length && s.t >= sh.cues[s.cues]!.at) this.cue(sh.cues[s.cues++]!.what); if (sh.auto && s.t > sh.auto) this.forward(); if (sh.taps && s.tapped >= sh.taps && s.t > 1.5) this.forward(); return; }
    if (s.k === 'play') {
      if (this.back0) { v.t -= dt * this.back0.rate; if (v.t <= 0) this.frame0(); return; }
      v.t += dt; this.take(); if (v.said !== undefined) v.said += dt; if (this.talk) this.converse(dt); if (v.now.won) { const D = lasts(v.moved!); if (v.t > D + 0.1) v.gone = clamp((v.t - D - 0.1) / 0.5); if (v.t > D + 0.85 && (v.gone ?? 0) >= 1) this.won(); } this.sound.frame(this.time, this.ch, v.t > 1.5); if (this.idle > 21 && !v.now.n && !this.level.hers && !v.now.won && Math.floor(this.idle / 9) !== Math.floor((this.idle - dt) / 9) && this.idle < 90) this.sound.play('kit:hiksnore', 0.14); return;
    }
    if (s.k === 'slip') { s.t += dt; if (!s.dance && s.t > 2.1 && !this.calm && this.save.music && this.past.length > 4) s.dance = { i: -1, t: 0, wait: 0.3 }; if (s.dance) this.step(s.dance, dt); }
  }
  private step(d: { i: number; t: number; wait: number }, dt: number): void { // the same moves once more, in time
    const v = this.scene, all = this.past; if (d.wait > 0) { d.wait -= dt; if (d.wait <= 0) { v.now = begin(this.level); v.moved = v.was = undefined; v.face = 1; v.gone = undefined; v.quiet = true; v.t = 9; } return; }
    d.t -= dt; if (d.t <= 0) { d.i++; const q = all[d.i]; if (!q) { if (d.i === all.length) { v.gone = 1; } d.t = 1e9; return; } v.was = q.before; v.now = q.s; v.moved = q.m; v.t = 0; d.t += BEAT; this.noise(q.m, q.before.n, true); }
    const m = v.moved; v.t += dt * (m ? Math.max(1, lasts(m) / BEAT) : 1);
  }
  private converse(dt: number): void {
    const k = this.talk!, v = this.scene; k.t += dt; const wait = [1.7, 2.1, 1.7, 2.2, 1.9, 2.3][k.n] ?? 1.9; if (k.t < (k.n < 0 ? 1.5 : wait)) return; if (k.n >= TALK.length) return; k.n++; k.t = 0; if (k.n >= TALK.length) { this.says = tr('swipe'); return; }
    if (k.n === 1) { v.cured = true; v.now = { ...v.now, n: 0 }; v.moved = undefined; v.t = 9; this.sound.play('end:exhale', 0.3); } // it has gone. It only wanted to be said by somebody else
    this.says = say(LINES[TALK[k.n]!], script.lang); this.sound.play(k.n === 0 ? 'end:g0' : [1, 3].includes(k.n) ? 'kit:ohq' : k.n === 2 ? 'kit:hQ' : k.n === 4 ? 'kit:hOh' : 'kit:hYes', k.n === 0 ? 0.6 : 0.34); if (k.n === 0) { this.buzz().firm(); this.sound.play('kit:hYes', 0.3, 0.05); }
  }
  private cue(w: string): void {
    const p = (k: string, g = 0.4, d = 0, r = 1): void => this.sound.play(k, g, d, r); switch (w) {
      case 'steps': for (let i = 0; i < 5; i++) p(i % 2 ? 'kit:shoe' : 'kit:sock', 0.3, i * 0.36); break; case 'keys': p('kit:keys', 0.3); break; case 'latch': p('kit:gasp', 0.2, 0.9); p('kit:keys', 0.24); break; case 'hq': p('kit:ohq', 0.4); break; case 'paper': p('kit:paper', 0.4); break; case 'HIC': p('hic:yodel', 0.6); this.buzz().thump(); break; case 'title': p('kit:whoosh', 0.2); break;
      case 'hhop': p('kit:hop', 0.36); p('kit:hWorry', 0.2, 0.3); break; case 'hik': p('hic:small', 0.3); break; case 'hsigh': p('kit:hSigh', 0.4); break; case 'sigh': p('kit:sigh', 0.4); break; case 'rub': p('kit:rub', 0.4); p('kit:rub', 0.34, 0.5); break; case 'pencil': p('kit:pen', 0.4); p('kit:stroke', 0.4, 0.15); break; case 'hoh': p('kit:hOh', 0.4); break; case 'shut': p('kit:shut', 0.4); break; case 'stairs': for (let i = 0; i < 5; i++) p('end:floor', 0.3, i * 0.3, 0.9 + i * 0.03); break; case 'hyes': p('kit:hYes', 0.4); break; case 'switch': p('kit:tick', 0.4); break; case 'last': p('end:g0', 0.5); break; case 'herhic': p('hic:itself', 0.55); p('kit:clatter', 0.14, 0.3); this.buzz().firm(); break; case 'bless': p('kit:mmHm', 0.4); break; case 'thud': p('kit:land', 0.6, 0, 0.7); p('kit:clatter', 0.2, 0.05); this.buzz().thump(); break; case 'creak': p('kit:creak', 0.35); break; }
  }

  // ---------- drawing ----------
  draw(ctx: Ctx): void {
    if (this.turning) { this.turning = false; if (!this.calm && this.time > 0.1) this.leaf.take(ctx.canvas, fromRight()); }
    const { w, h } = this.f, s = this.screen, ui = new Ui(ctx, this.f, this.time, this.calm); ui.pressed = this.pressed; const stage: Stage = { ctx, w, h, dpr: this.f.dpr, top: this.f.top, bottom: this.f.bottom, calm: this.calm, step: this.calm ? 0 : Math.floor(this.time * 7) % 4, ended: this.save.seen.includes('finale') };
    if (s.k === 'title') { titleCard(stage, this.time, true); ui.next(w / 2, h - this.f.bottom - h * 0.075, () => this.start(), 74); ui.hits.at(-1)!.name = tr('go'); ui.icon('gear', w - 40, h - this.f.bottom - h * 0.075, 40, () => { this.screen = { k: 'settings', back: { k: 'title' } }; }, (p) => { p.ctx.translate(50, 50); p.ctx.scale(1, 1); p.ctx.translate(-50, -50); gear(p); }, tr('settings')); if (this.save.seen.includes('prologue')) ui.icon('book', 40, h - this.f.bottom - h * 0.075, 40, () => this.toPages(), book, tr('book')); }
    else if (s.k === 'scene') { const sh = SCENES[s.id][s.shot]; if (sh) { ctx.save(); if (!this.calm) { const z = 1 + 0.055 * smooth(s.t / 7), hit = sh.cues?.find((c) => c.what === 'HIC' || c.what === 'thud'), a = hit ? s.t - hit.at : -1, j = a > 0 && a < 0.6 ? 9 * Math.exp(-a * 8) : 0; ctx.translate(w * (sh.focus ?? 0.5) + j * Math.sin(a * 70), h * 0.83 + j * Math.cos(a * 57)); ctx.scale(z + j * 0.002, z + j * 0.002); ctx.translate(-w * (sh.focus ?? 0.5), -h * 0.83); } sh.draw(stage, s.t, s.tapped); ctx.restore(); if (sh.line) caption(stage, sh.line, s.t - 0.35, sh.night ? '#fff3d6' : INK); if (s.t > sh.min + 1.4 && !sh.taps) { const b = this.calm ? 0 : Math.sin(this.time * 4) * 3; ctx.globalAlpha = 0.7 * clamp(s.t - sh.min - 1.4); ui.text('…', w - 28, h - this.f.bottom - 10 + b, 34, { align: 'center', color: sh.night ? '#fff3d6' : INK }); ctx.globalAlpha = 1; } if (this.save.seen.includes(s.id) && (s.id !== 'finale')) ui.icon('skip', fromRight() ? 34 : w - 34, this.f.top + 26, 30, () => { s.then(); }, (p) => { p.halo = 8; p.paper = '#fff'; skip(p); p.halo = 0; p.begin(4); skip(p); }, tr('skip')); } }
    else if (s.k === 'play' || s.k === 'slip') this.board(ctx, ui, s);
    else if (s.k === 'pages') { const of = CHAPTERS[s.chapter]!, [rc] = this.reach(); this.hue(s.chapter); ui.pages(this.art, { chapter: s.chapter, last: Math.min(rc, CHAPTERS.length - 1), count: of.length, solved: (i) => this.solved(s.chapter, i), open: (i) => this.can(s.chapter, i), at: s.chapter === this.ch ? this.i : -1, items: (i) => of[i]!.item, has: (d) => this.save.items.includes(d), pick: (i) => this.open(s.chapter, i), since: this.time - this.opened, turn: (d) => this.toPages(s.chapter + d), room: () => { this.screen = { k: 'room' }; this.sound.play('kit:creak', 0.3); this.says = tr('room'); }, settings: () => { this.screen = { k: 'settings', back: s }; }, story: () => { const c = s.chapter; const back = (): void => this.toPages(c); if (c === 0) this.show('prologue', () => (this.solvedAll(0) ? this.show('end1', back) : back())); else if (this.solvedAll(c)) this.show(ENDS[c]!, back); else if (this.solvedAll(c - 1)) this.show(ENDS[c - 1]!, back); } }); }
    else if (s.k === 'room') ui.room({ has: (d) => this.save.items.includes(d), home: this.save.seen.includes('end6'), found: this.save.items.length, close: () => this.toPages() });
    else ui.settings({ on: { sound: this.save.sound, music: this.save.music, vibration: this.save.vibration, calm: this.calm }, flip: (k) => { if (k === 'calm') this.save.calm = !this.calm; else this.save[k] = !this.save[k]; store(this.save); this.sound.on(this.save.sound, this.save.music); this.sound.play('kit:tick', 0.4); }, lang: (l) => { void this.speakIn(l); }, close: () => { this.screen = s.back; } });
    this.leaf.draw(ctx, w, h, this.f.dpr); this.hits = ui.hits;
  }
  private solvedAll(c: number): boolean { return CHAPTERS[c]!.every((_, i) => this.solved(c, i)); }
  private hue(c: number): void { void c; }
  private board(ctx: Ctx, ui: Ui, s: Screen & { k: 'play' | 'slip' }): void {
    const { w, h, bottom } = this.f, v = this.scene; this.art.draw(ctx, v); const n = v.now.won ? 3 : v.moved && v.t < lasts(v.moved) && v.was ? v.was.n : v.now.n;
    if (s.k === 'play') {
      ui.top(this.ch, this.i, CHAPTERS[this.ch]!.length, () => this.toPages()); const quiet = v.said !== undefined ? 1 - smooth(v.said / 1.4) : 1; ui.beats(n, v.t, this.level.hers, quiet);
      if (!this.talk) ui.tools({ undo: () => this.undo(), again: () => this.again(), hat: () => this.hat() }, this.past.length > 0, this.idle > 45); if (this.page.lesson && !this.talk) ui.lesson(this.page.lesson, this.ch, this.since - 0.3);
      if (v.hint?.no) { const text = tr(this.shrug ? 'hatShrug' : 'hatNo'); let z = 20; ui.text(text, w * 0.5, h - bottom - 84, z, { align: 'center', color: '#a80a1c', halo: '#fff', rim: 16 }); z = 0; }
      if (this.talk) this.words(ctx, ui);
    } else { const best = this.shortest(); v.lift = this.calm ? 1 : smooth(s.t / 0.32); if (this.page.item && s.dance) v.item = this.page.item; ui.slip(this.slipOf(), s.t, { moves: s.moves, best, item: s.item, found: this.save.items.length, next: () => this.next(), dance: () => this.dance() }); }
  }
  shortest(): number { const id = idOf(this.ch, this.i); let b = this.best.get(id); if (b === undefined) { const r = solve(this.level); b = r.moves?.length ?? this.past.length; this.best.set(id, b); } return b; }
  /** What is said on the last page: hers large and calm, his small. */
  private words(ctx: Ctx, ui: Ui): void {
    const k = this.talk!, { w, h, bottom } = this.f; if (!k || k.n < 0 || this.scene.now.won) return; if (!this.talking && k.t > 6) ui.text(tr('swipe'), w / 2, h - bottom - 40, 21, { align: 'center' }); const key = TALK[Math.min(k.n, TALK.length - 1)]!, text = say(LINES[key], script.lang), his = k.n === 1 || k.n === 3, H = this.art.horizon, [x, y] = this.art.at(this.level, this.scene.now.p), q = this.calm || k.n >= TALK.length ? 1 : clamp(k.t / Math.max(0.3, text.length * 0.04));
    if (k.n === 0) { const z = script.lang === 'fa' ? w * 0.27 : w * 0.24; drawText(ctx, text, w / 2, H + (y - H) * 0.52, z, { weight: 0.15, align: 'center', color: '#8a2a16', halo: '#ffe36b', rim: 13, seed: 8, drunk: 0.35, reveal: this.calm ? 1 : clamp(k.t / 0.9) }); return; }
    if (his) drawText(ctx, text, Math.max(70, x - 6), y - this.art.c * 1.75, 30, { weight: 0.125, align: 'center', color: INK, halo: '#fff', rim: 14, reveal: q }); else drawText(ctx, text, w / 2, H + (y - H) * 0.42, 38, { weight: 0.135, align: 'center', maxWidth: w * 0.86, color: '#8a2a16', halo: '#ffe36b', rim: 12, seed: 8, drunk: 0.5, reveal: q });
  }
}
import { type Pen, poly, S, spline, circle } from '../hik/art/pen';
const gear = (p: Pen): void => { const q: number[][] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + 0.12, r = i % 2 ? 44 : 32; q.push([50 + Math.cos(a - 0.13) * r, 50 + Math.sin(a - 0.13) * r, 1], [50 + Math.cos(a + 0.13) * r, 50 + Math.sin(a + 0.13) * r, 1]); } p.shape(spline(q, true), '#ffd23c', 5.5); p.shape(circle(51, 50, 13), '#fdfdf8', 5); };
const book = (p: Pen): void => { p.shape(poly([6, 18, 48, 26, 48, 88, 6, 80]), '#fff', 6); p.shape(poly([52, 26, 94, 18, 94, 80, 52, 88]), '#fff', 6); for (const q of ['16,38 38,42', '16,54 38,58', '62,42 84,38', '62,58 84,54']) p.line(S(q), 5); };
const skip = (p: Pen): void => { p.line(S('18,20 40,50! 18,80'), 12); p.line(S('54,20 76,50! 54,80'), 12); };
