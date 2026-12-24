import type { Lang } from '../content/story';
import type { Kept } from './box';
export const KEY = 'careful-hik';
export interface Save { best: number; top: number; houses: number; rounds: number; held: number; helped: number[]; sound: boolean; calm: boolean; lang?: Lang; box?: Kept }
export const fresh = (): Save => ({ best: 0, top: 0, houses: 0, rounds: 0, held: 0, helped: [], sound: true, calm: false });
/** The box itself is checked where it is opened, in Box.from. */
export function read(text: string | null): Save { const s = fresh(); try { const o = JSON.parse(text ?? '{}') as Partial<Save> | null; if (!o || typeof o !== 'object') return s; for (const k of ['best', 'top', 'houses', 'rounds', 'held'] as const) if (Number.isFinite(o[k]) && o[k]! >= 0) s[k] = o[k]!; s.top = Math.min(8, s.top); if (o.sound === false) s.sound = false; if (o.calm === true) s.calm = true; if (o.lang === 'en' || o.lang === 'da' || o.lang === 'fa') s.lang = o.lang; if (Array.isArray(o.helped)) s.helped = o.helped.filter((x) => Number.isFinite(x)); if (o.box) s.box = o.box; } catch { /* a new box */ } return s; }
let copy: ((t: string) => void) | undefined; export const alsoTo = (f: (t: string) => void): void => { copy = f; };
export function store(s: Save): void { const t = JSON.stringify(s); try { localStorage.setItem(KEY, t); } catch { /* private window */ } copy?.(t); }
