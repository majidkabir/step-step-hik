// The five places again, seen from above: the same pens as in Hik, and a colour for the ground that the paving lies on.
import { type Look, palette, type Palette } from '../hik/art/places';

export type Chapter = 0 | 1 | 2 | 3 | 4 | 5; // the sixth is Our street the morning after
export interface Hue { look: Look; late: boolean; pal: Palette; ground: string; mark: string; stone: string; stone2: string; side: string; hedge: string; hedgeD: string; edge: string; ink: string; pale: string; dark: boolean; biro: boolean }
const hue = (look: Look, late: boolean, q: Omit<Hue, 'look' | 'late' | 'pal' | 'dark' | 'biro'>): Hue => ({ look, late, pal: palette(look, late), dark: look === 3, biro: look === 4, ...q });
export const HUES: readonly Hue[] = [
  hue(1, false, { ground: '#8ecb5f', mark: '#72b548', stone: '#e6d3fa', stone2: '#d9c0f3', side: '#8f6fce', hedge: '#2c9a55', hedgeD: '#156c38', edge: '#17131f', ink: '#17131f', pale: '#fffbe6' }),
  hue(2, false, { ground: '#ffa9cb', mark: '#ff8ab8', stone: '#fff3a6', stone2: '#fbe67c', side: '#d9a51d', hedge: '#4f7df2', hedgeD: '#2a4fc4', edge: '#0f4a56', ink: '#17131f', pale: '#ffffff' }),
  hue(3, false, { ground: '#2a2178', mark: '#40339e', stone: '#d5caff', stone2: '#c0b1f7', side: '#6a55c9', hedge: '#ff6a10', hedgeD: '#b33f00', edge: '#0f0b38', ink: '#17131f', pale: '#d9cfff' }),
  hue(4, false, { ground: '#fdfdf8', mark: '#dfe8fc', stone: '#e6eeff', stone2: '#d5e1fb', side: '#9db4ec', hedge: '#fdfdf8', hedgeD: '#1b36b0', edge: '#1b36b0', ink: '#1b36b0', pale: '#ffffff' }),
  hue(5, false, { ground: '#c9e3bd', mark: '#afd3a2', stone: '#fff5e2', stone2: '#fbe4c8', side: '#d9b08c', hedge: '#7fb08a', hedgeD: '#55876a', edge: '#8a5f52', ink: '#17131f', pale: '#fffaf0' }),
  hue(1, true, { ground: '#f7c98f', mark: '#efb26d', stone: '#cdeaf1', stone2: '#b5dce6', side: '#5b9db2', hedge: '#1f7f86', hedgeD: '#0f565c', edge: '#3c1c5c', ink: '#17131f', pale: '#fffbe6' }),
];
export const RED = '#cf1126', BUTTER = '#ffe36b', INK = '#17131f', PAPER = '#fdfdf8';
