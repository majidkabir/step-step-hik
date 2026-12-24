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

## 4. What people said, and what it taught
- **Step, Step, Hik: 6 out of 10.** New, but not enough to stay.
- **Hiccup Party: not fun, "even Hik is much better".** The bots had said that thinking pays. Hik is good because the thumb is *in* the game: you hold, he turns red, you let go, something is always about to go wrong, and there is nothing to read. Both puzzles were look, think, swipe, watch.
- So: three tiny games made in one go, no polish, and let a thumb choose. **Pile won: "Pile is fun for me".**

## 5. Careful, Hik!
`src/pile`. The feel of Pile is kept (sizes, weight, bounce). Added, each from a piece that was already good:
- from Hik: **hold him, lean, let go**. Longer is bigger, too long and it goes by itself. The air has to come out, but he who plays decides when, how much and which way;
- from Hik's story: **two Hiks and his house comes**, everybody goes home, and the next night is harder (the box leans, the hiccups come sooner);
- from the party: three guests who help now and then: the mime (joins anybody), the trumpeter (blows them apart), the waiter (takes the small ones out).

Known relatives: Suika Game (drop and merge). What is his own: the box is alive, and you squeeze it.

## Keep-box, from the two that did not win
- **Up**: time almost stops while he holds his breath; every bump gives the hiccup back; every sixth without landing is a big one.
- **Home**: drawing a way with the finger; everybody hiccups off their line; Hik wanders through and nobody can stop him.

## 6. Alive ("eye catching, very fun, not boring")
Nobody in the box is a thing. They squash, stretch, look at the stork, wave when somebody like them is coming, fall in love, fall asleep, get dizzy and sweat. Each has an act when he arrives (Rollo spins, the twin doubles, the DJ makes it a disco, Bo stamps, Hik gets fireworks). A stork brings them. The streets are Hik's own, one for every night, and people walk there who jump when he hiccups. "Calm motion" keeps the game and leaves the noise out.
`friends.ts` faces and arms · `fx.ts` what flies · `stork.ts` · `street.ts` · `main.ts` the show. The rules in `box.ts` did not change.
