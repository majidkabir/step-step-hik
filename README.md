# Step, step, Hik

<img src="store/shots/en-1-title.png" width="190" alt="Step, step, HIK: he is thrown up in front of the gap where his house used to be"> <img src="store/shots/en-2-street.png" width="190" alt="A page in Our street: he is holding a hiccup, and red crosses show where it can throw him"> <img src="store/shots/en-3-family.png" width="190" alt="The hat's family: cones at night, waiting to catch it"> <img src="store/shots/en-4-margin.png" width="190" alt="The margin: everything in blue ballpoint except him">

He came home by eleven. The house was not there.

A puzzle game with the hero of [Hik](https://github.com/majidkabir/hik). Two steps, and then a hiccup that throws him two squares. A door only lets him in on a step. 58 pages, a story, an ending. English, Danish and Persian. No ads, no account, no internet, nothing collected.

What it is about and why: [docs/STORY.md](docs/STORY.md) (tells the ending).

## Run

Node 24.

```sh
npm ci
npm run dev      # the game in a browser
npm test         # the rules, every page, every word, every sound
npm run build    # into dist/, under half a megabyte
npm run app      # and into ios/ and android/
```

Keys: arrows, `z` back one, `r` from the start, `h` ask the hat.

## Folders

| | |
|---|---|
| `src/core` | the rules and the solver. No screen, no chance |
| `src/content` | the pages and every word |
| `src/art` | the board, the scenes, the interface |
| `src/audio` | the waltz |
| `src/app` | what happens when, fingers, saves, the phone |
| `src/hik` | borrowed from Hik unchanged: the pen, him, his house, the places, the sounds |
| `tools` | `make.ts` looks for new pages; `play.py` drives the game with its clock held; `shots.py` makes icons and pictures |

New pages: `node tools/run.mjs tools/make.ts cones 60 7 /tmp/cones.jsonl` (`street bins water cones party rub rubmore house housemore hers`). Phones: [docs/RELEASE.md](docs/RELEASE.md).
