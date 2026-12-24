// What only the app on a phone can do. main.ts loads this file only there.
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import type { Buzz } from './game';
import { KEY } from './saves';
const nothing = (): void => {}; // a phone without a motor, or a full disk, is no reason to stop
export const haptics: Buzz = { tick: () => { void Haptics.impact({ style: ImpactStyle.Light }).catch(nothing); }, firm: () => { void Haptics.impact({ style: ImpactStyle.Medium }).catch(nothing); }, thump: () => { void Haptics.impact({ style: ImpactStyle.Heavy }).catch(nothing); } };
/** The system may clear localStorage, so a copy lives where it does not. */
export async function copySave(value: string): Promise<void> { await Preferences.set({ key: KEY, value }).catch(nothing); }
export async function restoreSave(): Promise<void> { await Promise.race([(async () => { if (localStorage.getItem(KEY)) return; const { value } = await Preferences.get({ key: KEY }); if (value) localStorage.setItem(KEY, value); })().catch(nothing), new Promise((done) => { setTimeout(done, 1000); })]); }
/** Android keeps running behind other apps, and has a back button. */
export function listen(on: { away(): void; back(): boolean }): void { void App.addListener('pause', on.away); void App.addListener('backButton', () => { if (!on.back()) void App.minimizeApp(); }); }
