// Every evening is another page of the same exercise book: its own paper, its own two or three pens. This file is only the colours.
import type { TonightId } from '../contract';
import type { Look, Palette } from './places';

export type Eve = TonightId | '';
interface Page { p: Partial<Palette>; keep: number; night?: boolean } // keep: how much of the place's own colours stays. night: things get a pale rim, writing above the wall is pale
const PAGES: Partial<Record<Eve, Page>> = {
  // squared paper left bare: that is the snow
  snow: { keep: 0.12, p: { sky: '#8ea6dd', skyMark: '#7f98d4', wall: ['#e6b9c6', '#b9c9ef', '#f0d6b8', '#c7b8e6'], roof: ['#ffffff', '#ffffff', '#ffffff'], leaf: '#ffffff', fence: '#e4ecfa', win: '#ffe58a', line: '#33457e', dark: '#7f92c8', pave: '#fbfdff', paveMark: '#d3dff4', road: '#c3d2f0', far: '#f4f8ff', shadow: '#b4c6ea' } },
  moon: { keep: 0.1, night: true, p: { sky: '#2b3cb4', skyMark: '#3a4dcb', wall: ['#8797f2', '#a99cf5', '#6a7de6', '#8fb4f7'], roof: ['#18226e', '#24308a', '#111a5c'], leaf: '#3558a8', fence: '#ccd5ff', win: '#fff0a0', line: '#0d154e', dark: '#4a58b8', pave: '#dbe1ff', paveMark: '#b1bcf4', road: '#4456c0', far: '#7f8ff0', shadow: '#a0adee', knock: '#fff3c4' } },
  hush: { keep: 0.1, night: true, p: { sky: '#3b2a63', skyMark: '#46336f', wall: ['#5d4a86', '#6b5594', '#54427c', '#644f8e'], roof: ['#2c1e4e', '#34255a', '#271a46'], leaf: '#3f5a6e', fence: '#cbbfe6', win: '#2a1d4a', line: '#1b1036', dark: '#4a3a72', pave: '#ddd3f2', paveMark: '#c0b2e0', road: '#5a4788', far: '#76629f', shadow: '#ab9bd0', knock: '#f3e6ff' } },
  laundry: { keep: 0.22, p: { sky: '#aee3ff', skyMark: '#97d8fb', wall: ['#fff7e8', '#ffe1ec', '#e6f6d9', '#fff2b8'], roof: ['#ff8f6b', '#6fb7e8', '#f4b13c'], leaf: '#4fb98a', fence: '#ffffff', win: '#dff4ff', line: '#1f5f94', dark: '#9cc3de', pave: '#d9f0f7', paveMark: '#aad8e6', road: '#7cc0dc', far: '#ffffff', shadow: '#93c6da' } },
  birthday: { keep: 0.15, p: { sky: '#ffb3d1', skyMark: '#ff9dc3', wall: ['#fff3c2', '#bdf0e6', '#ffd9a8', '#dcd0ff'], roof: ['#7a4be0', '#ff7a00', '#12a5a0'], leaf: '#35c08e', fence: '#fff6ea', win: '#fff29a', line: '#6b1f6e', dark: '#c779b0', pave: '#fff0b8', paveMark: '#f3d56a', road: '#ff8fb8', far: '#c9f2ea', shadow: '#e6c35a' } },
  digging: { keep: 0.12, p: { sky: '#ffdf6b', skyMark: '#f7cf45', wall: ['#e9c590', '#d8a878', '#f0dcb0', '#c99a72'], roof: ['#8a5a3a', '#a06a44', '#74492e'], leaf: '#8b9a4a', fence: '#fbeccd', win: '#fff8df', line: '#4a2a14', dark: '#9a6a40', pave: '#efd9b4', paveMark: '#cfae7c', road: '#a87a4e', far: '#e4c08c', shadow: '#c79c66' } },
  ducks: { keep: 0.15, p: { sky: '#8fdcf2', skyMark: '#76d0ea', wall: ['#fff1a6', '#ffe06a', '#fdf8dc', '#ffd34d'], roof: ['#ff9a1f', '#ff7f11', '#ffb347'], leaf: '#2fae8f', fence: '#f3fbff', win: '#ffffff', line: '#1c4f6b', dark: '#d8a51d', pave: '#fff6c9', paveMark: '#ecd978', road: '#5fc4e2', far: '#c4eefa', shadow: '#dfc658' } },
  family: { keep: 0.2, p: { sky: '#f6e3cf', skyMark: '#efd2b6', wall: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'], roof: ['#b5473c', '#2f5fb0', '#3f8f63'], leaf: '#6f9f6a', fence: '#fdf3e6', win: '#ffe9a8', line: '#5c2a2a', dark: '#b78a7a', pave: '#e9dff0', paveMark: '#cdbcdc', road: '#a98fbf', far: '#f7c9b8', shadow: '#bfa9d0' } },
  bins: { keep: 0.3, p: { sky: '#a6e4d4', skyMark: '#8fd8c5', fence: '#eefaf4', far: '#7fcdbd', pave: '#e6efe4', paveMark: '#c2d3c4', shadow: '#a9c2b0', road: '#4fae9c' } },
  glasswater: { keep: 0.25, p: { sky: '#cfeeff', skyMark: '#b4e2fb', wall: ['#ffffff', '#e8f6ff', '#d8efff', '#f3fbff'], win: '#8fd4ff', line: '#1d5f9e', fence: '#ffffff', far: '#a5dbf8', pave: '#dcf1fb', paveMark: '#aed9ee', shadow: '#98cbe4', road: '#5ab4e6' } },
  bed: { keep: 0, p: { pave: '#f5f4ec', paveMark: '#c6cad4', road: '#d9dbe0', far: '#efeee6', shadow: '#b4b9c6', skyMark: '#d5d8e0' } },
  glasses: { keep: 0, p: { pave: '#eef6f7', paveMark: '#a9dbe2', road: '#ff9cc6', far: '#ffd9ea', shadow: '#e9a9c8', skyMark: '#f7b3d2' } },
  other: { keep: 0.15, p: { sky: '#c3b1fb', skyMark: '#b39df5', wall: ['#ffe3a8', '#ffc9b0', '#fff3c8', '#ffd6e2'], roof: ['#e0508f', '#c93c7c', '#f0739f'], leaf: '#4fae8c', fence: '#fff4e4', win: '#fff9e0', line: '#4a1f66', dark: '#a86aa0', pave: '#ffe9c2', paveMark: '#eec98a', road: '#9b7fe0', far: '#6fd6e8', shadow: '#ddb878' } },
  swapped: { keep: 0.05, p: { sky: '#ff9fbf', skyMark: '#ff89ae', wall: ['#ffd9e5', '#ffc3d6', '#ffe9ee', '#ffb3cb'], roof: ['#2742e8', '#3f5af0', '#1f35c4'], leaf: '#00884f', fence: '#fff1f4', win: '#ffffff', line: '#7a1340', dark: '#e0709a', pave: '#ffd9b5', paveMark: '#f3b57c', road: '#ff7a2a', far: '#ffb16b', shadow: '#e6a56c' } },
  turned: { keep: 0.12, p: { sky: '#7fd3c6', skyMark: '#6ac5b7', wall: ['#ffd9c2', '#ffb9a0', '#fff0cf', '#f7a9a0'], roof: ['#4b3f9e', '#5d50b8', '#3a2f86'], leaf: '#e08a2e', fence: '#f2fbf5', win: '#fffbe2', line: '#3a1f5e', dark: '#c77a70', pave: '#ffe0d2', paveMark: '#f2b9a0', road: '#e8788a', far: '#c3b6f5', shadow: '#e3a68e' } },
  hurry: { keep: 0.2, p: { sky: '#ff8a5c', skyMark: '#ffb08a', wall: ['#ffe27a', '#ffd0a0', '#fff1c9', '#ffc24d'], roof: ['#1f7f86', '#2b98a0', '#176a70'], line: '#5a1a1a', pave: '#d9f0e4', paveMark: '#a9d6bf', road: '#2b98a0', far: '#ffd23c', shadow: '#9ccbb2', fence: '#fff4dc' } },
};
/** The hat's family only comes out at night, so every page has a night of its own. */
const NIGHTS: Partial<Record<Eve, string>> = { snow: '#4a5cb8', moon: '#1f2fa6', hush: '#2a1c4c', laundry: '#17688f', birthday: '#8c2c7c', digging: '#6d4a17', ducks: '#0d5f7a', family: '#7d2c3a', bins: '#0f5a50', glasswater: '#17508a', other: '#4b2aa0', swapped: '#a32d63', turned: '#0d6b61', hurry: '#9c3420' };
const mixed = (a: string, b: string, t: number): string => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0')).join(''); };
const made = new Map<string, Palette>();
/** The place's own palette, on tonight's paper. The hat's family stays night, the margin stays nearly paper. */
export function onPage(base: Palette, look: Look, late: boolean, eve: Eve): Palette {
  const page = PAGES[eve]; if (!page || look === 6) return base; const key = eve + look + late, have = made.get(key); if (have) return have;
  const out = { ...base }, k = look === 4 ? 0.62 : look === 3 ? 0.5 : page.keep;
  for (const [name, v] of Object.entries(page.p) as [keyof Palette, string | string[]][]) {
    if (look === 3 && ['roof', 'line', 'win', 'knock', 'dark'].includes(name)) continue; if (look === 4 && ['wall', 'roof', 'leaf', 'win', 'line', 'dark', 'knock', 'fence'].includes(name)) continue;
    const m = name === 'pave' || name === 'fence' ? Math.min(k, look === 3 ? 0.35 : k) : k, b = base[name]; (out as unknown as Record<string, unknown>)[name] = Array.isArray(v) ? v.map((q, i) => mixed(q, (b as string[])[i % b.length]!, m)) : mixed(v, b as string, m);
  }
  if (look === 3 && NIGHTS[eve]) { out.sky = NIGHTS[eve]!; out.skyMark = mixed(out.sky, '#ffffff', 0.12); } if (look === 4 && page.p.sky) out.sky = mixed(page.p.sky, '#ffffff', 0.45);
  made.set(key, out); return out;
}
/** Dark enough up there for a pale rim round things. */
export const nightly = (look: Look, eve: Eve): boolean => look === 3 || (look !== 4 && look !== 6 && (eve === 'dark' || !!PAGES[eve]?.night));
