import type { Lang } from '../content/story';
import { MIME, TRUMPET, WAITER } from './box';
/** English, Danish, Persian. */
export type T = readonly [string, string, string];
export const say = (t: T, lang: Lang, v: Record<string, number | string> = {}): string => t[lang === 'da' ? 1 : lang === 'fa' ? 2 : 0].replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));
export const FRIENDS: readonly T[] = [['The baby', 'Babyen', 'نی‌نی'], ['The cat', 'Katten', 'گربه'], ['Granny', 'Mormor', 'مامان‌بزرگ'], ['The twin', 'Tvillingen', 'دوقلو'], ['The giggler', 'Hende der fniser', 'خانم خنده‌رو'], ['Rollo', 'Rollo', 'رولو'], ['The DJ', "DJ'en", 'دی‌جی'], ['Big Bo', 'Store Bo', 'پهلوون'], ['Hik himself', 'Hik selv', 'خود هیک']];
export const HELP: Record<number, T> = { [MIME]: ['The mime. He joins with anybody.', 'Mimeren. Han passer med alle.', 'پانتومیم. با هر کسی یکی می‌شود.'], [TRUMPET]: ['The trumpeter. Stand back.', 'Trompetisten. Gå lidt væk.', 'شیپورچی. بروید عقب.'], [WAITER]: ['The waiter. He takes the small ones out.', 'Tjeneren. Han tager de små med ud.', 'گارسون. کوچولوها را می‌برد بیرون.'] };
export const UI = {
  title1: ['Careful,', 'Pas på,', 'مواظب باش'], title2: ['HIK!', 'HIK!', 'هیک!'],
  drop: ['Drop them. Two of a kind become one.', 'Slip dem. To ens bliver til én.', 'بیندازشان. دو تای مثل هم یکی می‌شوند.'],
  hold: ['Hold Hik, lean, let go', 'Hold på Hik, læn ham, slip', 'هیک را نگه دار، کجش کن، ول کن'], coming: ['He is going to...', 'Nu kommer den...', 'الان است که...'], none: ['Nothing yet', 'Ikke endnu', 'هنوز نه'],
  out: ['Man overboard!', 'Mand over bord!', 'یکی افتاد بیرون!'], lastout: ['Oh no', 'Åh nej', 'ای وای'], phew: ['Phew', 'Pyha', 'آخیش'], many: ['{n} at once!', '{n} på én gang!', '{n} تا با هم!'], meet: ['New: {who}', 'Ny: {who}', 'تازه‌وارد: {who}'],
  miaow: ['Miaow', 'Miav', 'میو'], hihi: ['hi hi', 'hi hi', 'هی هی'], boom: ['BOOM', 'BUM', 'بومب'], toot: ['TOOT', 'TRUT', 'بوووق'], tray: ['This way, please', 'Denne vej, tak', 'از این طرف، لطفاً'],
  home: ['Everybody home!', 'Alle sammen hjem!', 'همه بروند خانه!'], night: ['Night {n}', 'Nat {n}', 'شب {n}'], wobble: ['He is getting tired. The box leans.', 'Han er ved at være træt. Kassen hælder.', 'هیک خسته شده. جعبه کج می‌شود.'], sooner: ['The hiccups come sooner.', 'Hikken kommer tidligere.', 'سکسکه زودتر می‌آید.'],
  full: ['The box is full', 'Kassen er fuld', 'جعبه پر شد'], three: ['Three fell out', 'Tre faldt ud', 'سه نفر افتادند'], best: ['best {n}', 'bedst {n}', 'رکورد {n}'], yours: ['Your best!', 'Din bedste!', 'رکورد تازه!'], again: ['Tap to go again', 'Tryk og prøv igen', 'بزن که دوباره برویم'], biggest: ['Biggest: {who}', 'Størst: {who}', 'بزرگ‌ترین: {who}'],
  next: ['next', 'næste', 'بعدی'], go: ['Carry on', 'Videre', 'ادامه'], fresh: ['New box', 'Ny kasse', 'جعبه‌ی نو'], soundOn: ['Sound on', 'Lyd til', 'صدا روشن'], soundOff: ['Sound off', 'Lyd fra', 'صدا خاموش'], calmOn: ['Calm on', 'Ro til', 'آرام روشن'], calmOff: ['Calm off', 'Ro fra', 'آرام خاموش'], lang: ['English', 'Dansk', 'فارسی'], houses: ['Home safe: {n}', 'Hjemme: {n}', 'رسیدند خانه: {n}'],
} as const satisfies Record<string, T>;
