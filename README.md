# Twinlight Atlas

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=twinlight-atlas)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/boom0936521977-cmyk/twinlight-atlas/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=twinlight-atlas)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/boom0936521977-cmyk/twinlight-atlas/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=twinlight-atlas)

A complete, original spot-the-difference game that plays offline in a desktop
browser from its own static files. Five illustrated "plates" — a harbor at
dusk, a glass greenhouse, a bakery lane, an observatory hill and a moonlit
library — each show two near-identical pictures side by side. Click a change
in either picture to mark it with a green ring; find them all before the
timer runs out.

## What's in the atlas

- **Five hand-drawn-by-code scenes**, every pixel painted with canvas paths at
  run time — no image files, no downloads. Each plate hides 6–9 differences
  (a sail changes colour, a cat slips away, a moon changes phase, a telescope
  swings to a new angle…), defined in a data table that also drives the
  painting, so every listed difference is a real drawn difference.
- **A real game loop** — remaining counter, found counter, score, streak
  bonuses, accuracy, mistakes, a draining time bar, limited hints that ring
  an unfound change, wrong clicks costing 5 seconds and 50 points, star
  ratings, time bonuses, pause, restart, a plate-select atlas menu, and a
  time-up reveal that rings everything you missed.
- **Keyboard and mouse** — click either picture, or aim a crosshair with the
  arrow keys, switch pictures with Tab, mark with Enter, H for a hint,
  P pause, R restart, M mute. Synthesised WebAudio sounds, no network requests.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts        # then visit the printed local address
```

## Hand it in (competition entry)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` preflights the deliverables (offline game, 3–4 screenshots within
the size cap, five plates of differences), copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts` (the make.fun kit's copy, unchanged).

## Checks

```sh
node logic-test.mjs  # pure-logic tests: every plate, guessing, hints, timer, stars
```

Built for the make.fun competition
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=twinlight-atlas).
MIT licensed; art, names and sounds are original to this entry.
