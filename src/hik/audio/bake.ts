// Turns a name into a sound. Runs in a worker when there is one, and here when a sound is needed before it is ready.
import { hz, level, noise } from './dsp';
import { hiccup } from './hic';
import { bell, cluck, HI, INST, KIT, LO, twoNotes, type Inst } from './sounds';
import { LAST, type Last } from './lastnote';
import { MORE } from './passing';
import { LIDS, type Lid } from './tin';

export interface Baked { data: Float32Array; sr: number }

/** 'kit:shoe', 'inst:hum:66', 'hic:small', 'hic:cork', 'bell:74', 'cluck:78:1', 'lid:bin:75', 'back:piano:60', 'end:g0', 'two:11', 'leak' */
export function bake(what: string): Baked {
  const [kind, a = '', b = ''] = what.split(':');
  const at = (sr: number, data: Float32Array): Baked => ({ data: level(data, sr), sr });
  switch (kind) {
    case 'kit': return a in KIT ? at(HI, KIT[a as keyof typeof KIT]()) : at(LO, MORE[a as keyof typeof MORE]());
    case 'end': return at(HI, LAST[a as Last]());
    case 'back': return at(LO, INST[a as Inst](hz(Number(b))).reverse()); // from the end to the beginning
    case 'inst': return at(LO, INST[a as Inst](hz(Number(b))));
    case 'hic': return at(HI, hiccup(HI, a));
    case 'bell': return at(HI, bell(hz(Number(a)), 1.1));
    case 'cluck': return at(HI, cluck(hz(Number(a)), Number(b)));
    case 'lid': return at(HI, LIDS[a as Lid](hz(Number(b))));
    case 'two': return at(LO, twoNotes(Number(a)));
    default: return at(LO, noise(LO, 1.7, 1, [0, 1500, 0.5, 1900, 1, 1500], 2)); // what leaks out through his nose
  }
}
