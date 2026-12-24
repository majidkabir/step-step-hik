// Every move is a beat. A step is a one, a step is a two, and the three is his. So whoever finds the way through a page has
// played a waltz, slowly; and when it is found, it is played once more in time.
// While somebody is thinking it is quiet: a street at night, and nothing that repeats itself.
import { bake } from '../hik/audio/bake';
import { seedRnd } from '../hik/audio/dsp';

/** Bass, two notes for the second beat, and the tune: three notes to the bar, 0 is a rest. The third is his. */
interface Waltz { lead: string; bass: string; pah: string; bars: [bass: number, a: number, b: number, tune: [number, number, number]][] }
const G2 = 43, A2 = 45, B2 = 47, C3 = 48, D3 = 50, E3 = 52, F3 = 53, Fs3 = 54;
// One tune for each place. All of them stop one step before home, as everything on this street does. The home note is hers to play, at the end.
const WALTZES: Waltz[] = [
  { lead: 'reed', bass: 'pizz', pah: 'box', bars: [[D3, 66, 69, [74, 72, 69]], [G2, 62, 67, [71, 69, 67]], [A2, 64, 67, [72, 71, 67]], [D3, 60, 66, [69, 66, 0]], [E3, 64, 67, [71, 74, 76]], [C3, 64, 67, [74, 72, 67]], [D3, 60, 66, [69, 71, 72]], [D3, 60, 66, [66, 69, 0]]] },
  { lead: 'recorder', bass: 'bom', pah: 'pizz', bars: [[C3, 64, 67, [79, 76, 72]], [A2, 64, 69, [76, 72, 69]], [D3, 65, 69, [77, 74, 69]], [G2, 65, 71, [74, 71, 0]], [E3, 67, 71, [79, 83, 79]], [A2, 64, 69, [76, 81, 76]], [D3, 65, 69, [77, 76, 74]], [G2, 65, 71, [71, 74, 0]]] },
  { lead: 'clarinet', bass: 'bom', pah: 'reed', bars: [[A2, 64, 69, [76, 75, 76]], [E3, 64, 68, [71, 74, 71]], [A2, 60, 69, [72, 76, 81]], [E3, 62, 68, [80, 76, 0]], [D3, 65, 69, [77, 76, 74]], [A2, 64, 69, [76, 72, 69]], [B2, 63, 69, [71, 75, 78]], [E3, 62, 68, [76, 74, 0]]] },
  { lead: 'piano', bass: 'cello', pah: 'glass', bars: [[B2, 62, 66, [78, 0, 74]], [E3, 64, 67, [79, 78, 0]], [Fs3, 61, 64, [76, 73, 70]], [B2, 62, 66, [74, 0, 0]], [G2, 62, 67, [71, 74, 79]], [E3, 64, 67, [78, 76, 0]], [Fs3, 61, 64, [73, 76, 78]], [Fs3, 61, 64, [70, 73, 0]]] },
  { lead: 'whistler', bass: 'pizz', pah: 'reed', bars: [[G2, 62, 67, [74, 79, 78]], [E3, 64, 67, [76, 74, 71]], [A2, 64, 69, [72, 76, 81]], [D3, 60, 66, [78, 74, 0]], [G2, 62, 67, [74, 71, 74]], [C3, 64, 67, [76, 79, 84]], [A2, 60, 64, [81, 79, 76]], [D3, 60, 66, [74, 78, 0]]] },
  { lead: 'trumpet', bass: 'bom', pah: 'reed', bars: [[F3, 69, 72, [72, 77, 76]], [D3, 65, 69, [74, 72, 69]], [G2, 65, 70, [70, 74, 79]], [C3, 64, 70, [76, 72, 0]], [A2, 64, 69, [72, 76, 81]], [D3, 65, 69, [79, 77, 74]], [G2, 65, 70, [77, 74, 70]], [C3, 64, 70, [72, 76, 0]]] },
];
const HICS = ['plain', 'squeak', 'double', 'swallowed', 'cork', 'whistle', 'inhat', 'hollow', 'yodel', 'croak', 'stutter', 'sneeze', 'slide', 'hinge', 'horse', 'echo'];
/** What small things sound like, each with a few takes so that no two are the same. */
const TAKES: Record<string, number> = { 'kit:shoe': 5, 'kit:sock': 4, 'kit:pshoe': 4, 'kit:psock': 4, 'hic:small': 6, 'kit:alight': 5, 'hic:cone': 3, 'kit:strokelet': 3, 'kit:paper': 2, 'kit:chirp': 3 };
const QUIET = [['fardog', 'cutlery', 'chirp'], ['tele', 'freewheel', 'halyard'], ['relay', 'tape', 'engine'], ['pen', 'sharpen', 'crumple'], ['blackbird', 'pigeon', 'freewheel'], ['blackbird', 'coffee', 'newspaper']];

export interface Sound { unlock(): void; need(what: string[]): void; on(sound: boolean, music: boolean): void; ready(chapter: number): void; beat(n: number, o?: { full?: boolean; hers?: boolean; steps?: number }): void; play(what: string, gain?: number, delay?: number, rate?: number): void; hush(seconds: number): void; frame(time: number, chapter: number, thinking: boolean): void; newPage(): void; undo(): void; suspend(): void; resume(): void }

export function createSound(): Sound {
  let ac: AudioContext | undefined, out: GainNode, wet: GainNode, music: GainNode, sound = true, tunes = true, chapter = 0, bar = 0, nextQuiet = 12, lastHic = '', turn = 0, hushed = 0;
  const shelf = new Map<string, AudioBuffer>(), asked = new Set<string>(), todo: string[] = []; // todo: without a worker, one a frame, while he stands still
  let worker: Worker | undefined;
  try { worker = new Worker(new URL('../hik/audio/worker.ts', import.meta.url), { type: 'module' }); worker.onmessage = ({ data }: MessageEvent<{ slot: string; data: Float32Array<ArrayBuffer>; sr: number }>) => keep(data.slot, data.data, data.sr); worker.onerror = () => { worker = undefined; todo.push(...[...asked].filter((s) => !shelf.has(s))); }; worker.postMessage({ seed: (Math.random() * 1e9) | 0 }); } catch { worker = undefined; } // a page opened from a file has no workers; then it is made when it is needed
  seedRnd((Math.random() * 1e9) | 0);
  function keep(slot: string, data: Float32Array<ArrayBuffer>, sr: number): AudioBuffer | undefined { if (!ac) return undefined; const b = ac.createBuffer(1, data.length, sr); b.copyToChannel(data, 0); shelf.set(slot, b); return b; }
  function want(what: string, take = 0): void { const slot = `${what}#${take}`; if (asked.has(slot) || !ac) return; asked.add(slot); if (worker) worker.postMessage({ slot, what }); else todo.push(slot); }
  function get(what: string): AudioBuffer | undefined { const n = TAKES[what] ?? 1, start = Math.floor(Math.random() * n); for (let i = 0; i < n; i++) { const b = shelf.get(`${what}#${(start + i) % n}`); if (b) return b; } const slot = `${what}#0`; if (worker) { want(what); return undefined; } try { const { data, sr } = bake(what); return keep(slot, data as Float32Array<ArrayBuffer>, sr); } catch { return undefined; } }
  function voice(what: string, gain: number, delay: number, rate: number, to: GainNode, pan = 0, length = 0): void {
    if (!ac || !sound || ac.state !== 'running') return; const b = get(what); if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + delay; s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; if (length) { g.gain.setValueAtTime(gain, t + length); g.gain.exponentialRampToValueAtTime(0.0008, t + length + 0.22); } let last: AudioNode = g; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; } s.connect(g); last.connect(to); last.connect(wet); s.start(t); if (length) s.stop(t + length + 0.3);
  }
  const play = (what: string, gain = 0.5, delay = 0, rate = 1): void => voice(what, gain, delay, rate, out);
  function room(): AudioBuffer { const n = ac!.sampleRate * 1.1, b = ac!.createBuffer(2, n, ac!.sampleRate); for (const c of [0, 1]) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) * Math.exp((-5.5 * i) / n) - lp) * 0.35; d[i] = lp * (i < 500 ? i / 500 : 1); } } return b; }
  function ready(ch: number): void {
    chapter = ch; if (!ac) return; const pencil = ch === 3; for (const [k, n] of Object.entries(TAKES)) { if (k.startsWith('kit:p') && k !== 'kit:paper' && !pencil) continue; for (let i = 0; i < n; i++) want(k, i); }
    for (const k of ['kit:knock', 'kit:keys', 'kit:tear', 'kit:creak', 'kit:shut', 'kit:latch', 'lid:bin:62', 'lid:bin:66', 'lid:bin:69', 'lid:cone:74', 'kit:land', 'bell:74', 'bell:78', 'bell:81', 'kit:oof', ...HICS.map((h) => `hic:${h}`)]) want(k); if (ch >= 4) for (const k of ['hic:itself', 'kit:land']) want(k);
    const w = WALTZES[ch]!; for (const [b, x, y, tune] of w.bars) { want(`inst:${w.bass}:${b}`); want(`inst:${w.pah}:${x}`); want(`inst:${w.pah}:${y}`); for (const m of tune) if (m) want(`inst:${w.lead}:${m}`); }
  }
  /** n: which beat this move is, 0 1 2. full: everybody plays (the page is danced once more). */
  function beat(n: number, o: { full?: boolean; hers?: boolean; steps?: number } = {}): void {
    if (!ac) return; const w = WALTZES[chapter]!, q = w.bars[bar % w.bars.length]!, full = !!o.full, k = full ? 1 : 0.72, pencil = chapter === 3;
    if (n < 2) { const foot = o.hers ? 'kit:knock' : n === 0 ? (pencil ? 'kit:psock' : 'kit:sock') : pencil ? 'kit:pshoe' : 'kit:shoe'; play(foot, o.hers ? 0.24 : 0.34, 0, 0.94 + Math.random() * 0.12); }
    if (tunes && ac.currentTime > hushed) {
      if (n === 0) voice(`inst:${w.bass}:${q[0]}`, 0.5 * k, 0, 1, music, -0.15, full ? 0.34 : 0.7); else { for (const m of [q[1], q[2]]) voice(`inst:${w.pah}:${m}`, (n === 1 ? 0.2 : 0.15) * k, 0, 1, music, 0.25, full ? 0.2 : 0.4); }
      const m = q[3][n]; if (m) voice(`inst:${w.lead}:${m}`, (n === 2 ? 0.26 : 0.32) * k, n === 2 ? 0.16 : 0, 1, music, 0.05, full ? 0.36 : 0.62);
    }
    if (n === 2) { hic(!!o.hers, full); bar++; }
  }
  function hic(hers: boolean, full: boolean): void { if (hers) { play('hic:itself', full ? 0.3 : 0.5, 0, 0.94 + Math.random() * 0.12); play('kit:land', 0.4, 0.44, 0.8); return; } turn++; if (full || turn % 3) play('hic:small', full ? 0.36 : 0.55, 0, 0.94 + Math.random() * 0.12); else { let h = lastHic; while (h === lastHic) h = HICS[Math.floor(Math.random() * HICS.length)]!; lastHic = h; play(`hic:${h}`, 0.42); } play('kit:alight', 0.4, 0.44); } // two small ones, and then one of the others. Never the same twice running
  return {
    unlock() { if (!ac) { const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!A) return; ac = new A(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16; lim.connect(ac.destination); out = ac.createGain(); out.gain.value = 1.9; out.connect(lim); music = ac.createGain(); music.gain.value = 1; music.connect(out); wet = ac.createGain(); wet.gain.value = 0.16; const c = ac.createConvolver(); c.buffer = room(); wet.connect(c); c.connect(lim); ready(chapter); } if (ac.state === 'suspended') void ac.resume(); },
    on(s, m) { sound = s; tunes = m; if (ac && !s) { shelfStop(); } function shelfStop(): void { out.gain.setTargetAtTime(0, ac!.currentTime, 0.02); } if (ac && s) out.gain.setTargetAtTime(1.9, ac.currentTime, 0.02); },
    need(l) { for (const k of l) want(k); }, ready, beat, play, hush(s) { if (ac) { hushed = ac.currentTime + s; music.gain.setTargetAtTime(0, ac.currentTime, 0.05); music.gain.setTargetAtTime(1, ac.currentTime + s, 0.1); } },
    newPage() { bar = 0; }, undo() { play('kit:strokelet', 0.22); if (bar > 0 && Math.random() < 0.34) bar--; },
    frame(time, ch, thinking) { if (!ac) return; if (thinking && !worker) { const slot = todo.shift(); if (slot && !shelf.has(slot)) try { const { data, sr } = bake(slot.split('#')[0]!); keep(slot, data as Float32Array<ArrayBuffer>, sr); } catch { /* one sound less */ } } if (time < nextQuiet) return; nextQuiet = time + 11 + Math.random() * 13; if (!thinking || ac.currentTime < hushed) return; const l = QUIET[ch]!, k = l[Math.floor(Math.random() * l.length)]!; voice(`kit:${k}`, 0.07 + Math.random() * 0.05, 0, 0.92 + Math.random() * 0.16, out, Math.random() * 1.4 - 0.7); },
    suspend() { if (ac?.state === 'running') void ac.suspend(); }, resume() { if (ac?.state === 'suspended') void ac.resume(); },
  };
}
