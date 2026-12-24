// The types between simulation, drawing, sound and app. Owned by the product owner.
// Units: metres and seconds, y up, y = 0 is the pavement. See docs/STORY.md for every rule.
// Need another field? Add it as OPTIONAL with a comment and say so in your report. Never rename or remove.

export type Lang = 'en' | 'da' | 'fa'; // fa is Persian: right to left, joined letters, Persian digits
export type ObstacleId = 'kerb' | 'bin' | 'lamp' | 'washing' | 'bikes' | 'hammock' | 'undrawn' | 'cone' | 'barrier' | 'crossout' | 'ducks' | 'jogger';
export type TrickId = 'oneEye' | 'dejaVu' | 'catching' | 'words' | 'lean';
export type PlaceId = 1 | 2 | 3 | 4 | 5;
/** Things she would like him to bring (docs/FUN.md 3.1). As a pick-up (PickupView.fetch): milk, postcard and bread hang low (y 2.1), pate, pencil and bulb high (y 3.3). */
export type FetchId = 'milk' | 'postcard' | 'bread' | 'pate' | 'pencil' | 'bulb';
export type PickupId = 'water' | 'boo' | 'sandwich';
export type GagId = 'overRoof' | 'spoon' | 'turnsRound' | 'doormat' | 'straightThrough' | 'withThePost' | 'houseHasIt' | 'otherSide' | 'birdBox' | 'highDoor' | 'goodEvening' | 'lace';
export type FallKind = 'trip' | 'bonk' | 'woken' | 'out';

// Wave 2 (docs/FUN.md 2). What each field means to the drawing is said beside it.
export type TonightId = 'bins' | 'dark' | 'family' | 'ducks' | 'birthday' | 'hush' | 'bed' | 'glasses' | 'tidy' | 'hurry' | 'morning' | 'laundry' | 'glasswater' | 'digging' | 'other' | 'snow' | 'turned' | 'moon' | 'swapped' | 'none';
export type SightId = 'cat' | 'twins' | 'pianist' | 'photo' | 'bath' | 'aerial' | 'goldfish' | 'portrait' | 'chess' | 'balcony' | 'plant' | 'clock' | 'snail' | 'baby' | 'duck' | 'tuba' | 'ladder' | 'curtain' | 'lovers' | 'post' | 'moonlight' | 'knitting' | 'statue' | 'housePhoto';
export type RareId = 'late' | 'gust' | 'lampWalk' | 'horse' | 'friend' | 'hand';
/** Something that passes by behind the garden wall, at half his speed. x: the left edge of the screen (camX) at the moment it was born; it comes in from the right by itself. t: seconds since then. hic: seconds since it answered his hiccup, undefined until it has. In the picture while camX - x is between 1 and 15; let it answer the first hic between 3 and 11; drop it after 16. */
export interface SightView { id: SightId; x: number; t: number; hic?: number }
/** At most one. t: seconds since this phase began (or since it began at all, where there are no phases).
 *  late: t only, 4.6 s. gust: t only, until the next door has been missed; `landed` true from his landing there on (his hat is back). lampWalk: while the house is 'behind'.
 *  horse: x = its front; 'up' 1.2 s, 'ride' (he sits on it; keep hik.y 0, it is drawn), 'down' 1 s. friend: x = Preben, on the garden wall; at a door he goes in by himself after the hic.
 *  hand: x = the door it draws; 'draw' 1.8 s, 'wait', 'in' (Hik has gone through, do not move him for 0.6 s), 'out' (x = where he comes out again), 'rub' (the score is being rubbed out) */
export interface RareView { id: RareId; x: number; t: number; phase?: 'up' | 'ride' | 'down' | 'draw' | 'wait' | 'in' | 'out' | 'rub'; landed?: boolean }

// Wave 3 (docs/FUN.md 3).
export type WishId = 'lid' | 'closer' | 'milk' | 'hat' | 'loud' | 'preben' | 'three' | 'sandwich' | 'lamp' | 'pate' | 'near' | 'postcard' | 'wave' | 'two' | 'quiet' | 'pencil' | 'hats3' | 'hammock' | 'far' | 'bikes' | 'alone' | 'five' | 'eleven' | 'light' | 'justYou';
/** 3.3, from the click on. The camera, every light and every word of it are in the drawing: while there is a `home`, give no texts, no marks, hold camX, streetW and hik still (x = house.x - 0.45, y 0, mode 'visit') and keep view.house on phase 'approach', keyCm 0.
 *  t: seconds since this phase began. held: how long he stood there with the key in the lock.
 *  lock: until the finger is lifted. in: 4.4 s. dark: 17 s (a touch counts from 10 s on). hic: until a touch. out: 5.4 s, then his own hic at the door, as an ordinary miss with hik.shoes and house.sock true for ever, and house.bag at this one door.
 *  Texts it asks for: sorry, thereYouAre, score {n: 0}, binOut. */
export interface HomeView { phase: 'lock' | 'in' | 'dark' | 'hic' | 'out'; t: number; held: number }
/** What the street remembers (3.4). Each true for ever, except cushion: the thing he fell over three times running, for the next go only. */
export interface Remembered { preben?: boolean; mats?: boolean; glasses?: boolean; gap?: boolean; photo?: boolean; cushion?: ObstacleId; sign?: boolean; wave?: boolean }

export type HikMode = 'walk' | 'air' | 'fall' | 'sit' | 'asleep' | 'cured' | 'visit';

export interface HikView {
  homing?: boolean;      // this hold cannot slip any more (3.3): from now on he stops shaking, and no x is drawn
  shoes?: boolean;       // he has been home: both shoes
  carry?: FetchId;       // in his free hand until the next door
  inBed?: number;        // 0..1 through the 0.5 s he lies beside Preben in the hammock (docs/FUN.md 2.3). x and y: where he lies
  hats?: number;         // cones that came along, 0..3 (docs/FUN.md 1.4)
  big?: boolean;         // held 1.15 s or more: completely still, a big one is ready
  x: number; y: number; vy: number; speed: number; // x is the middle of his feet
  mode: HikMode;
  holding: boolean;
  hold: number;          // seconds held; 0 when not holding
  holdLimit: number;     // 1.35, or 2.0 with water
  strain: number;        // 0..1 from full power (0.90 s) to the slip
  hitH: number;          // 0.85 standing, 0.60 held
  stride: number;        // walk phase in radians; one full stride is 2π
  airT: number;          // 0..1 through the flight
  spin: number;          // radians; used when it slipped out
  sinceHic: number;      // seconds since the last hiccup came out
  sinceLand: number;     // seconds since the last landing
  slope: number;         // -1..1 street slope here (trick lean), 1 = steepest uphill; the beer stays level
  hatOff: number;        // 0 = on his head, else 0..1 through a hat-only near miss
  sandwich: boolean;
  safe: number;          // seconds of safety left after the sandwich
  fall?: { kind: FallKind; t: number; by: ObstacleId };
  stumble?: number;      // 0..1 through tripping over the gift kerb, which never ends a run; he keeps walking
}

export interface ObstacleView {
  guest?: number;        // hammock: the same 0..1 while he lies in it. When it has thrown him, squash 1..0 as for every lid
  squash?: number;       // 1..0 after he came down on its lid
  startled?: number;     // 1..0 lamp bolt upright, not solid
  gone?: boolean;        // cone went along as a hat: do not draw
  key: number; id: ObstacleId;
  x: number;             // front (left) edge
  w: number;
  lo: number; hi: number; // solid band; pits have lo = hi = 0
  t: number;             // seconds alive, for idle movement
  y?: number;            // cone in the air
  act: number;           // 0..1: lamp bend, cone puff, Preben waking, duck looking, bin nod; a bin that lies down: sitting up (hi grows with it)
  fallen?: number[];     // bikes: 0..1 for each of the six
  asleep?: boolean;      // night 2 bin lying down
  ghost?: number;        // oneEye false copy: opacity 1..0
  wet?: boolean;         // dejaVu swapped one
  word?: boolean;        // trick words: draw the stretched word in a dashed box
  aside?: number;        // 0..1 stepping out of the way while he is cured
  plank?: boolean;       // undrawn: the sandwich was used here, the artist has drawn a plank across
  shoved?: number;       // first run: 0..1 through shuffling 4 m back and saying sorry
}

export interface PickupView { fetch?: FetchId; /* one of hers: this is what it is, and id is only what it sounds like ('water' until it has a sound of its own) */ key: number; id: PickupId; x: number; y: number; t: number; taken: number }

export interface HouseView {
  x: number;             // left wall; 3.2 wide, 3.6 tall
  gag: GagId;
  phase: 'behind' | 'waiting' | 'approach' | 'turn' | 'tag' | 'done'; // behind = hopping past behind the roofs
  p: number;             // 0..1 through this phase
  sock?: boolean;        // he has his shoe back
  ready?: number;        // 0..8: how much she has got ready for him (3.1: at 3, 6, 9, 12, 15, 18, 19, 20 wishes)
  climb?: number;        // 1..5: which door of this run it is (3.2). 5 and on: 5
  clap?: number;         // seconds since she began to clap: two doors running under 30 cm
  took?: { id: FetchId; t: number }; // she has got what he brought; seconds since
  bag?: boolean;         // the bin bag that he put down here
  keyCm?: number;        // key to lock now
  resultCm?: number;     // the measurement, once there is one
}

export interface Mark { kind: 'x' | 'o' | 'coneX'; x: number; y?: number; big?: boolean; /* o on a lid; o with a second ring */ strength: number; sleepy?: boolean; edge?: boolean;
  bump?: boolean;        // o only: letting go now would hit something that hangs; draw it broken open at the top
} // edge: its place is beyond the right edge of the screen; it waits there, half size

export interface PavementText { key: string; vars?: Record<string, string | number>; x: number; t: number; style: 'title' | 'place' | 'note' | 'excuse' | 'score' | 'record' | 'measure'; still?: number } // still: hangs still on the screen, not on the street (the house's note, `miss.*`); 0..1 through its time

export interface GameView {
  home?: HomeView; remembers?: Remembered;
  wished?: { id: WishId; t: number };              // one has come true: on the pavement, crossed out, 1.6 s
  wishes?: { id: WishId | 'neverMind'; done?: boolean; fresh?: boolean }[]; // neverMind: she has let one go; those words hang where it hung. After a fall: her slip. Done: came true in this run, gets crossed out now. Fresh: takes its place. Order: as on the fridge
  tonight?: TonightId;     // what kind of evening it is. The same for the whole run
  after?: { place: PlaceId; tonight?: TonightId; night?: number }; // while he lies there: how the next go will begin, so that it can be drawn in advance
  sights?: SightView[]; rare?: RareView;
  nextDoor?: number;       // evening 'none' only: seconds since the key went in at the wrong house (view.house is that house, gag 'overRoof', phase 'waiting', x its left wall). 0.6 it turns, 1.0 the door opens, Preben; keep him standing at x - 0.45 until his hic at 3.2
  lids?: { x: number; y: number; n: number; t: number }[]; // the number the red pencil writes on a lid as he leaves it
  doorAt?: number;       // where the next door is
  placeFrom?: number; placeTo?: number; // where `place` begins and ends; doors are not at the same metres in every run, and places come in any order
  nextNight?: number;    // the night that `nextPlace` belongs to
  t: number; dist: number; night: number; place: PlaceId;
  placeBlend: number;    // 0..1 how far the next place has taken over at the right edge
  tricks: TrickId[];
  camX: number;          // world x at the left edge of the screen
  streetW: number;       // metres of street across the screen
  hik: HikView;
  obstacles: ObstacleView[]; pickups: PickupView[]; house?: HouseView;
  marks: Mark[]; texts: PavementText[];
  boo: number;           // 0..1 how "properly drawn" the world is
  hitStop: number;       // seconds since the fall; the red pencil circle draws from here
  nears?: { x: number; y: number; cm: number; t: number }[]; // near misses: the red pencil writes the distance beside the thing, about 1.2 s
  slopeAt(x: number): number;    // metres of ground height, 0 without lean
  seed: number; missed: number;
  coming?: { id: ObstacleId; in: number }[];          // still beyond the right edge, seen in so many seconds (0.25..0): a small sign at the edge
  nextPlace?: PlaceId;                                // what placeBlend is about
  paused?: number;                                    // seconds since the walk was stopped; the street stands still, only small things may move
  dejaVu?: { x: number; period: number };             // the background repeats three times from x, every `period` metres
  thumb?: { x: number; xEnd: number; down: boolean }; // pencil thumb on the pavement. Press at x, let go at xEnd. After a fall: tap anywhere, "again"
}

export type GameEvent =
  | { type: 'step'; pitch: number }                       // pitch 0..1 climbs over the last four
  | { type: 'holdStart' } | { type: 'full' }
  | { type: 'hic'; power: number; how: 'own' | 'let' | 'slip' | 'after' | 'house' | 'cone'; big?: boolean; /* from the red zone: the biggest there is */ }
  | { type: 'land'; power: number }
  | { type: 'bounce'; id: ObstacleId; n: number; power: number } | { type: 'big' } | { type: 'startle' }
  | { type: 'hatOn'; n: number } | { type: 'hatLost'; left: number } | { type: 'pavement'; n: number }
  | { type: 'sight'; id: SightId } | { type: 'sightHic'; id: SightId } | { type: 'rare'; id: RareId } // it comes into the picture; it answers his hiccup; it begins
  | { type: 'near'; cm?: number; x?: number } | { type: 'hat' } | { type: 'stumble' }
  | { type: 'bikeFall'; i: number } | { type: 'coneCaught' } | { type: 'lampBend' } | { type: 'joggerHi' } | { type: 'ducks' }
  | { type: 'pickup'; id: PickupId } | { type: 'cureEnd' } | { type: 'sandwichUsed' }
  | { type: 'gate' } | { type: 'gag'; id: GagId; phase: 'turn' | 'tag' } | { type: 'measure'; cm: number }
  | { type: 'fall'; kind: FallKind; by: ObstacleId } | { type: 'restart' }
  | { type: 'place'; place: PlaceId } | { type: 'trick'; id: TrickId; on: boolean } | { type: 'record' }
  // Waves 2 and 3 (names from docs/FUN.md). All optional to send: the sound of these follows the view (sights, rare, wished, wishes, hik.homing, home), so that it cannot come loose from the picture.
  | { type: 'sight'; id: SightId } | { type: 'sightHic'; id: SightId } | { type: 'rare'; id: RareId } | { type: 'wish'; id: WishId } | { type: 'wishes'; ids: WishId[] }
  | { type: 'homing' } | { type: 'lock' } | { type: 'homeIn' } | { type: 'homeHic' };

// src/art/index.ts exports createArt(): Art
export interface Art {
  // Sizes are CSS pixels; ctx is already scaled for the device pixel ratio. safe = notch and home bar insets.
  render(ctx: CanvasRenderingContext2D, view: GameView, o: { w: number; h: number; safeTop: number; safeBottom: number; calm: boolean; lang: Lang; tr: (key: string, vars?: Record<string, string | number>) => string }): void;
  resize(w: number, h: number, dpr: number): void;
  // Small standing pictures for the fridge, buttons and the store.
  sticker(ctx: CanvasRenderingContext2D, id: string, size: number): void;
}

// src/audio/index.ts exports createAudio(): Audio
export interface GameAudio {
  unlock(): void;                                   // first touch
  setOn(on: boolean): void;
  setMusic?(on: boolean): void;                     // music only; steps, hum and hiccups go on
  suspend(): void; resume(): void;
  events(list: GameEvent[]): void;
  frame(view: GameView): void;                       // hum follows hik.hold, music follows place, tricks, boo
}
