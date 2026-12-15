# PASAR MALAM — The Twin Stalls

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akuntestinger/pasar-malam-twin-stalls/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akuntestinger/pasar-malam-twin-stalls/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Two stalls. One copycat. Find every mistake.**

The stall across the lane copied yours overnight — same striped awning, same
lanterns, same mango pyramid, same sleeping cat. But the copycat was sloppy:
a lantern changed colour, the moon flipped, three satay skewers went missing.
Spot every difference between your stall and the copycat's before the night
market closes.

![Festival Night, mid-hunt: four mistakes ringed, five to find](screenshots/1-cover.jpg)

## How to play

- **Click or tap either stall** where they differ. A correct spot rings the
  difference with a numbered coral marker on **both** panels and counts down
  the big "N TO FIND" pill. A wrong tap shakes the panel and costs +5s and
  50 points (chapter mode).
- **Five chapters** relight the same stall: Golden Hour (5 differences),
  Blue Hour (7), Festival Night (9), Rainy Night (10), and Dawn Packing-Up
  (12). Shelf goods, weather and palettes change; the stall never moves.
- **36 copycat mistakes** in the pool — things vanish, recolour, resize,
  flip, swap pattern, change count or slide sideways, sampled by a seeded
  RNG so replays differ but any given run is reproducible. Every difference
  is object-sized: no pixel hunts.
- **Hint** (`H`, 3 per chapter) pulses a dashed ring around one unfound
  mistake for −100 points. **Magnifier** (`M` or hold `Shift`) gives a zoom
  lens that follows your cursor.
- **Full keyboard play**: arrows/WASD move the reticle, `Enter` marks a
  spot, `Tab` switches stalls, `1`–`5` jump chapters, `R` restarts,
  `P`/`Esc` pauses.
- **Zen mode** (`Z`) drops the clock and penalties. **Second Glance**
  (`E`) is the endless mode: fresh seeded rounds with a growing count.
- Finish a chapter for a star rating based on time, wrong taps and hints.
  Finds climb a pentatonic ladder — a good streak plays a little gamelan
  melody. All sound is procedural WebAudio; there are no audio files.

## Run it

The game is static files with no build step, no network requests and no
external assets. Serve the folder (the game uses ES modules, so opening
`game/index.html` as a `file://` URL will not load in Chrome):

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

To produce the make.fun hand-in bundle (copies `game/` and `screenshots/`
and writes `dossier.json`), with Node 22.18+:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Two runs are byte-identical: nothing reads a clock, a random source or the
network. Screenshot states are staged deterministically with query
parameters (`game/index.html?shot=cover|rain|golden|complete`) — real game
states rendered by the game's own code.

## Source layout

```
main.ts                  hand-in program: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts   make.fun kit library, unchanged
game/index.html          stage: top bar, twin panels, counter pill bar
game/styles.css          layout, markers, counter pill, overlays, lens
game/src/engine.js       game state, hunt loop, scoring, timer, screenshot states
game/src/scene.js        stall composition + numbered marker overlay
game/src/objects.js      the object library: lanterns, satay grill, cat, ferris wheel…
game/src/mutations.js    the 36-slot copycat mistake pool
game/src/chapters.js     five relit chapters, seeded sampling, star rating
game/src/audio.js        procedural WebAudio pentatonic plucks
game/src/input.js        mouse, touch and keyboard reticle input
screenshots/             four real renders of the game (1280×720)
```

Both panels are rendered by the same scene function — the copycat panel is
the original plus the seeded mutation set — so the pictures can only differ
where a mistake was planted.

## License

MIT (SPDX-License-Identifier: MIT). See [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?ref=7jnbeqfe&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
