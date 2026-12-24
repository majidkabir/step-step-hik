# How Hiccup Party was found

The method (Majid's): break games into very small pieces, try the combinations, build the good ones up one piece at a time, and never throw a good piece away.

## 1. All combinations of small rule pieces
`tools/lab/lab.c`: six ways to move, two ways to touch, four things a hiccup can do, five directions, three colour rules, two ways to arrive, three limits. 2,304 rule sets, each played by a random, a greedy and a planning bot. Measured: does skill pay, are there surprises, narrow escapes, real choices, a sensible length.

**Winner: the knock.** A hiccup shoves the people around it, and whoever is shoved into somebody passes it on. Sliding everybody at once (as in 2048) came out weakest.

## 2. Growing it: a dead end that taught something
`tools/lab/grow.c`: the knock with eight additions, on an endless board. Even random swiping survived for ever: a full room empties itself. Pretty, but nobody has to think. So the endless board went, and the knock stayed.

## 3. The knock with rounds, a goal, and guests you choose
`src/party/rules.ts`, played by `tools/party-bots.ts`. Middle result of the bots, in rooms, at the first tuning:

| | random | greedy | looks 2 ahead | looks 4 ahead |
|---|---|---|---|---|
| everything | 2 | 5 | 7 | 10 |
| without step, step, HIK | 1 | 2 | 3 | 6 |
| without longer chains being worth more | 3 | 8 | 9 | 12 |

The last row is why chains multiply: without it, greed is as good as thinking. With the final guests the four reach about 2, 6, 9 and 14; picking guests well adds four to five rooms more.

These are bots. They show that thinking pays, not that it is fun. Only people can show that.

## What already exists
Chain reactions, crowds and drafting are all old. UFO 50 has *Party House*, about inviting guests. Not found in a few searches: standing in the crowd yourself, with the guests you picked as the chain. That is not proof that nobody has made it.

## The keep-box: good pieces, not used yet
- **Everyone looks at Hik.** Guests always face him, so where he stands aims them.
- **Shadows** where the next guests will land, and landing on somebody counts as a hiccup.
- **Your own arrow.** Each guest leaps in the direction he faces; a line of them is a fuse. Scored well in round 1.
- **The fling.** Pick any guest and throw him. Third best way to move.
- **Hik is shoved too** when a neighbour hiccups.
- **People shoved out of the door** leave without a laugh.
- **The house.** She could be the room: she hiccups, and everybody slides.
- **One party a day**, the same for the whole world.
- **A rude guest per room** who changes one rule (the caretaker, the sleeping dog).
- From Step, step, Hik: the waltz, the backwards film, the story of his name.
