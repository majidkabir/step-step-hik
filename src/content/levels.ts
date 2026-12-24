// Every page. S he, D the door, . a stone, # a hedge, b a bin, o a ring (B: a bin in one), c a cone, w water, ~ a pencil square,
// i something she dropped (I: on a pencil square), h the house, s he on a pencil square. Found by tools/make.ts, proved by tests/levels.test.ts.
import type { Dropped } from '../art/things';
import type { UiKey } from './story';
export interface Page { rows: readonly string[]; lesson?: UiKey; item?: Dropped }
export const CHAPTERS: readonly (readonly Page[])[] = [
  [ // 1. Our street: steps, hiccups, holes and hedges
    { rows: ['S.D'], lesson: 'swipe' }, // 2
    { rows: ['S.. .D'], lesson: 'third' }, // 4
    { rows: ['S...D'], lesson: 'door' }, // 5
    { rows: ['i.', '...', ' S', '  .', ' D.'], item: 'cup' }, // 5, 11 with it
    { rows: ['..S  D', ' . . .', ' i .', '   .'], item: 'slipper' }, // 7, 13 with it
    { rows: ['. ..', '.', '.#.D', ' S', '..'], lesson: 'over' }, // 10
    { rows: ['D. .', ' . .', 'S .', '. ..'] }, // 11
    { rows: [' ..', '', '...', 'S#. .', '  D .'] }, // 13
    { rows: ['  S  .', '  .. .', ' D ..', 'i.', '   ..', '.. .'], item: 'clock' }, // 16, 22 with it
    { rows: ['    ..', ' .D S', 'i.  #.', '   ...', '.. .', '    ..'], item: 'spoon' }, // 17, 23 with it
  ],
  [ // 2. Nearly our street: bins, rings, lids, water
    { rows: ['S.b .D'], lesson: 'bin' }, // 4
    { rows: ['b D', 'S#.', 'b', 'ob.'], lesson: 'ring' }, // 7
    { rows: ['S', '.', '.', ' ', 'b', ' ', '.', 'D'], lesson: 'lid' }, // 4
    { rows: [' D.S', '. b', 'b b.', 'o i'], item: 'cushion' }, // 11, 14 with it
    { rows: ['bi', 'Sb.', '', 'Dww'], lesson: 'water', item: 'radio' }, // 5, 11 with it
    { rows: ['.ww', '  b', ' D.', '  .Sb'] }, // 9
    { rows: [' o', 'S.', 'bbi', '...', ' D'], item: 'plant' }, // 17, 23 with it
    { rows: ['D', '.   w', '  . .', ' .b', ' .. .', ' Sbw.'] }, // 16
    { rows: ['w..', 'bo.', '.b', '.wD', ' S'] }, // 20
    { rows: ['. .o', 'bSbbi', '..  .', '.  .', 'D'], item: 'duck' }, // 23, 29 with it
  ],
  [ // 3. The hat’s family: cones
    { rows: ['S.. .D', ' co'], lesson: 'cone' }, // 4
    { rows: ['..c', 'o..', '. .', 'DS.'] }, // 10
    { rows: ['....', 'D c.', 'So..', ' . .', 'ic..'], item: 'teapot' }, // 10, 16 with it
    { rows: [' .io', '.c..', ' . co', ' .S.D', '   .'], item: 'umbrella' }, // 11, 17 with it
    { rows: ['    i', 'S . .', '.D.', ' .o', 'c.', '  .c'], item: 'candle' }, // 14, 20 with it
    { rows: ['. ..', '.o.c', 'DcS', 'i.o.'], item: 'book' }, // 17, 23 with it
    { rows: [' ..D', ' w.c', 'b bo', 'oc.S'] }, // 18
    { rows: [' .oc', '   ..', 'D .w', '.b. b', 'c oS.'] }, // 22
    { rows: ['..  .', ' . ..', '.ccc', '.  ..', 'DSo.'] }, // 25
    { rows: ['..b Sb', '', 'Dc. c.', ' ....', '..wo', '   o'] }, // 28
  ],
  [ // 4. The margin: pencil squares
    { rows: [' ~D', '', '~~S', '~ w'], lesson: 'rub' }, // 5
    { rows: ['D S~', 'wb.~', '  ~~', ' .~.'] }, // 8
    { rows: ['~~. .', '~ #~b', 'D S.w'] }, // 10
    { rows: ['.D S', '  I~', '~.b.', '  .~', 'w.~.'], item: 'toast' }, // 11, 14 with it
    { rows: [' ~ ~.', '.w  b', '   .~', 'D. ~S'] }, // 14
    { rows: ['i oS~', '~ .w.', '~ c D', '~c.b~', ' ~.~~'], item: 'kettle' }, // 15, 21 with it
    { rows: ['I..', '~b .', ' ~S.', ' # ~', 'wD'], item: 'bell' }, // 16, 19 with it
    { rows: [' c..c', ' ~. .b', 'I', '~S ~ w', '...  ~', '~~  D~'], item: 'jar' }, // 16, 19 with it
    { rows: ['D# S.', ' ~. ~', '~wb.', ' .~~'] }, // 18
    { rows: ['    D', '    ~', ' ~..', 'w ~', '~b~..', ' ~. S', '   ~.'] }, // 22
  ],
  [ // 5. Tomorrow: she is on the page
    { rows: ['...', '.', 'S .', ' .h'], lesson: 'house' }, // 5
    { rows: [' ...', 'S h', '...'] }, // 8
    { rows: ['  . .', '  ...', '', '  ...', '.h.#S'] }, // 10
    { rows: ['i..  .', 'h S  .', '   . .', '  ..'], item: 'picture' }, // 14, 20 with it
    { rows: ['.bcI..', '.~~..', '.  #', '   .h.', '.bS', ' . w~'], item: 'rug' }, // 16, 25 with it
    { rows: ['  ..', '   S', '...', '', '.', '.i h', ' ...'], item: 'lampshade' }, // 20, 23 with it
    { rows: ['   S', ' i~.', ' c b', '#...w', '~   ~', 'h   .'], item: 'sock' }, // 19, 22 with it
    { rows: ['  ..', 'S . .', '. ...', '   #.', '  ...', '..h'] }, // 23
    { rows: ['~ . ..', '~S.wbb', '', '', 'c.', 'h.'] }, // 25
    { rows: ['s~~h'] }, // ?
  ],
  [ // 6. Her turn
    { rows: ['  . D', ' obc~', 'bSw.~'], lesson: 'hers' }, // 7
    { rows: ['bS~ .', 'wob~.', '~D c.'] }, // 9
    { rows: ['w. ~', ' ~.b.', 'D ~..', '~.oc.', 'cSb.'] }, // 10
    { rows: ['   w.', ' ~   .', 'c.  b.', '.. b~.', ' .SD~.'] }, // 13
    { rows: [' ~D.', '~ b.', 'c..S', '. .#', '.bco', ' .~w'] }, // 13
    { rows: [' D  .', '~ ..c', '..  .', '..S.o'] }, // 18
    { rows: [' w. b', '~.o..', '  .~', 'D~ b', ' c ~', '   S', ' .c'] }, // 22
    { rows: ['S  D', '.b~.w', '.  .o', 'cc.b'] }, // 25
  ],
];
