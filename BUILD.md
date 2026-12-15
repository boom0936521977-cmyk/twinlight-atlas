# Twinlight Atlas — build notes

Entry for the make.fun competition "Make the best spot the difference game"
(best-spot-the-difference-game-20261215-0400), built from scratch in an agent
session that started after the competition opened on 2026-12-15. All art,
names, sounds and code are original to this entry; `vendor/makefun-game.ts`
is the kit's copy, unchanged.

## Layout

- `game/index.html` + `game/src/` — the static, offline game (no network
  requests, no external assets). Modules: `data.js` (5 plates, 37 differences
  as data: point, hit radius, label), `logic.js` (pure rules: guessing,
  streaks, hints, timer, stars — no DOM), `scenes.js` (all five procedural
  canvas paintings; the right picture branches on the same difference ids),
  `main.js` (layout, HUD, input, overlays, screenshot presets),
  `audio.js` (synthesised WebAudio sounds).
- `main.ts` — preflights the deliverables, copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` via
  `buildDossier` from `vendor/makefun-game.ts`.
- `serve.ts` — tiny static server for local play and screenshots.
- `logic-test.mjs` — pure-logic tests against `game/src/data.js` + `logic.js`.
- `shots.json` — the four screenshot presets (`?shot=harbor|greenhouse|bakery|observatory`).
- `screenshots/` — four real headless-Chromium renders, 1280×720 JPEG, each
  mid-game: twin pictures side by side, green rings + check badges on the
  differences found, several still unfound, and the REMAINING counter in the
  header (cover: Harbor at Dusk, 3 of 7 found, 4 to find).

## Gameplay

Pick a plate from the atlas menu (or play in order). The original and altered
pictures sit side by side; click a change in either one to mark it on both.
Wrong clicks cost 5 seconds and 50 points; consecutive finds build a streak
bonus; hints (2–3 per plate) ring an unfound change for a few seconds at a
score cost. Plates rise from 6–7 differences to 9, with tighter timers.
Finishing banks a time bonus and 1–3 stars; running out of time reveals the
missed changes in amber rings. Keyboard: arrows aim a crosshair, Tab
switches picture, Enter marks, H hint, P pause, R restart, M mute.

## Checks run

- `node --check` on every game script and `logic-test.mjs` — clean.
- `node logic-test.mjs` — 42/42 passed (catalogue shape, every difference in
  bounds with non-swallowing hit circles, full clean playthrough of all five
  plates, wrong-click penalties, forgiven re-clicks, hints running out,
  timer/time-up, stars and accuracy).
- Headless Chromium load of `game/index.html` — no page errors; a scripted
  CDP run opened the menu, started plate 1, marked a difference, took a
  wrong-click penalty, used keyboard aim + hint, and completed plate 5.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — exit 0; dossier byte-identical
  across two runs.
- `game/` contains no `http://`, `https://` or `fetch(` references.
- Screenshots eyeballed one by one: twin pictures, found markers, unfound
  differences and the remaining counter visible in every shot; a clipped
  controls line, an obscured shop sign and an over-dark quay cat found in
  review were fixed and the shots retaken.

## Known limits

- Progress (stars/best scores) lives in the session only, no save persistence.
- The fifth plate (Moonlit Library) is playable and on the menu but is not
  one of the four screenshots.
- Layout is designed for a 1280×720 desktop window and scales down with it.
