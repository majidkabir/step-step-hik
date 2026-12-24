# Step, step, Hik: story and rules

All words are in `src/content/story.ts`, in English, Danish and Persian, each written for itself.

## The idea in one breath

Everybody he meets asks who he is. He tells them. They say "bless you".

He has never had the hiccups. **Hik is his name.** Every third step he says it, because nobody else does. When somebody finally says it to him, he can stop.

## Why this belongs to a puzzle

The player counts step, step, hiccup for fifty pages, and curses the third one. Then comes a page that cannot be done: two steps, and the hiccup would throw him over the very roof he has been looking for. No undo helps. The hat does not know either. And on the third beat it is she who says it: "Hik."

The count disappears from the screen. He walks in on an ordinary step. The rule that the player has been fighting was the story.

## The chain of clues

Nobody explains anything before 5.7. Whoever looks back will find all of it:

| Page | |
|---|---|
| 1.7 | They also ask what you are called. I said I would get back to them. |
| 2.1 | "Who is it?" "Hik." "Bless you." |
| 2.10 | Her nameplate has been empty since he moved in |
| after 2 | She never asked, and then so many years went by that she couldn't. Everybody has done this to a neighbour |
| 3.3 | Even his hat has a name |
| 3.5 | His own card at the party says "and guest" |
| 3.9, 3.10 | She puts up a notice with a gap where the name should be. He reads it and feels sorry for the man |
| 4.1, 4.2 | The artist's arrow at him says "?" |
| 4.4 | The rubber begins with whatever has no name |
| 4.5 | "Step, step, and then a word. What is it you keep saying?" |
| after 4 | He says it once more, the word stands on the paper, and the rubber stops. What has a name cannot be rubbed out |
| 5.5 | "If somebody played along, it would be a waltz." The sound has been one since the first page |
| 5.9 | "What if you have been telling me something." |
| 5.10 | "Hik." "Yes?" |

At the door the player writes the three letters on the plate himself. In the dark she gets the hiccups, which is to say that she cannot stop saying his name. And he says: "Bless you."

First line: *He was home by eleven. The house wasn't.* Last line, a chapter later: *The house was home by eleven. So was he.*

In Persian it goes one step further, by luck: **هیک** (Hik) read backwards is **کیه** (who is it?).

## Who writes

| | Paper | Voice |
|---|---|---|
| The house | yellow slip, pinned, signed 7 | patient, exact, worried |
| Hik | something torn off, signed with his x | short, polite, always a little sorry |
| The artist | pencil on the page itself | notes to himself |
| Doors, cones, Preben | said aloud | whatever comes to them |

The two of them are always one page apart, so every note is an answer to the wrong letter.

**Drink:** nobody drinks in the game. The mug goes along as it did in Hik, and it never does anything for him.

## The rules

1. He moves one square at a time. Every third move is a hiccup, and it is two squares.
2. A hiccup goes over holes, bins, cones, doors and houses. Not over a hedge.
3. A door lets him in on a step only.
4. What cannot be done costs nothing. Undo has no end.

| Place | What it adds |
|---|---|
| Our street | holes and hedges |
| Nearly our street | **Bins** roll one square when he walks into them and fill a hole. The door waits until something stands in every **ring**. Coming down on a bin throws him on, two more. **Water**: he starts counting again |
| The hat's family | **Cones** catch it: each hiccup moves all of them one square the way he goes, the one in front first |
| The margin | **Pencil squares** are gone when he has left them |
| Tomorrow | **She** is on the page. When he hiccups she runs one square the other way, to where he was |
| Her turn | He is asleep and she has them. A house has to come down on its place, on a hiccup |

**The hat** points at the next move, worked out from wherever he stands (`src/core/solve.ts`). If there is no way any more it says so. It never costs anything and nobody counts it.

**What she drops:** she hops, so things fall out of her. Twenty pages have one, always a few moves off the shortest way. They furnish her front room.

**Once more, with music:** every move is a beat. A step is the one, a step is the two, the hiccup is the three. When a page is solved, his own moves are danced once more in time.

## What moves (`src/art/life.ts`)

A page is turned, not faded. Its stones are laid one after the other from where he will stand, then things are put on them, and he comes from above, as usual. Stones give when he lands; a hiccup is felt four stones away. He is made of paper and turns like paper. Undo runs the film backwards; so does starting again, all the way.

Left alone he sits down after 9 seconds and sleeps after 20. The neighbours watch him and blink. In the first three places she hops past behind the wall every 27 seconds, and then the neighbours look at her instead. Nobody mentions it.

Calm motion leaves all of this out.

## The pages

58. Found by `tools/make.ts` (random paving, then thousands of small changes, keeping what makes the way longer, odder and more nearly the only one), then chosen and put in order, proved in `tests/levels.test.ts`: each can be done, and those with something to pick up can be done with it. Except 5.10, which is proved to be impossible.
