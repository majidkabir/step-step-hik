// What is remembered: which pages are solved and in how many moves, what was picked up, and the switches. Nothing else.
import type { Lang } from '../content/story';
export const KEY = 'step-step-hik';
export interface Save { v: 1; lang?: Lang; sound: boolean; music: boolean; vibration: boolean; calm?: boolean; solved: Record<string, number>; items: string[]; at: [number, number]; seen: string[] }
export const fresh = (): Save => ({ v: 1, sound: true, music: true, vibration: true, solved: {}, items: [], at: [0, 0], seen: [] });
export function read(text: string | null): Save {
  const s = fresh(); if (!text) return s;
  try { const q = JSON.parse(text) as Partial<Save>; if (q.v !== 1) return s;
    if (q.lang === 'en' || q.lang === 'da' || q.lang === 'fa') s.lang = q.lang; for (const k of ['sound', 'music', 'vibration'] as const) if (typeof q[k] === 'boolean') s[k] = q[k]!; if (typeof q.calm === 'boolean') s.calm = q.calm;
    if (q.solved && typeof q.solved === 'object') for (const [k, n] of Object.entries(q.solved)) if (typeof n === 'number' && n > 0) s.solved[k] = n; if (Array.isArray(q.items)) s.items = [...new Set(q.items.filter((i) => typeof i === 'string'))]; if (Array.isArray(q.seen)) s.seen = [...new Set(q.seen.filter((i) => typeof i === 'string'))]; if (Array.isArray(q.at) && q.at.length === 2 && q.at.every((n) => Number.isInteger(n) && n >= 0)) s.at = [q.at[0]!, q.at[1]!];
  } catch { /* somebody else's words, or half of ours */ } return s;
}
let copy: ((text: string) => void) | undefined; export const alsoTo = (f: (text: string) => void): void => { copy = f; };
export function load(): Save { try { return read(localStorage.getItem(KEY)); } catch { return fresh(); } }
export function store(s: Save): void { const t = JSON.stringify(s); try { localStorage.setItem(KEY, t); } catch { /* private window */ } copy?.(t); }
