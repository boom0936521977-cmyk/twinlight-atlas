// Twinlight Atlas — pure-logic tests. Run: node logic-test.mjs
import { LEVELS, SCENE_W, SCENE_H } from './game/src/data.js';
import { createRun, applyGuess, useHint, tick, remaining, starsFor, accuracy, formatTime } from './game/src/logic.js';

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log(`ok   ${name}`); }
  else { failed++; console.log(`FAIL ${name}`); }
}

// catalogue shape
check('five plates', LEVELS.length === 5);
check('difficulty rises 7/6/7/8/9 diffs',
  JSON.stringify(LEVELS.map((l) => l.diffs.length)) === '[7,6,7,8,9]');
check('every level has time and hints', LEVELS.every((l) => l.time >= 120 && l.hints >= 2));
check('level ids unique', new Set(LEVELS.map((l) => l.id)).size === LEVELS.length);

// every difference is inside the picture with a sane radius and a label
for (const lv of LEVELS) {
  check(`${lv.id}: diffs in bounds`, lv.diffs.every((d) =>
    d.x > 20 && d.x < SCENE_W - 20 && d.y > 20 && d.y < SCENE_H - 20 &&
    d.r >= 28 && d.r <= 50 && d.label.length > 8));
  check(`${lv.id}: diff ids unique`,
    new Set(lv.diffs.map((d) => d.id)).size === lv.diffs.length);
  // no two hit circles may swallow each other's centres
  let clear = true;
  for (const a of lv.diffs) for (const b of lv.diffs) {
    if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < Math.min(a.r, b.r)) clear = false;
  }
  check(`${lv.id}: hit circles do not swallow centres`, clear);
}

// a full clean playthrough of every plate
for (const lv of LEVELS) {
  const run = createRun(lv);
  let allFound = true;
  for (const d of lv.diffs) {
    const res = applyGuess(lv, run, d.x, d.y);
    if (res.kind !== 'found') allFound = false;
  }
  check(`${lv.id}: clicking every diff centre completes the plate`,
    allFound && run.status === 'complete' && remaining(lv, run) === 0);
  check(`${lv.id}: clean run earns 3 stars and a time bonus`,
    starsFor(lv, run) === 3 && run.score > lv.diffs.length * 100);
}

// guessing rules
{
  const lv = LEVELS[0];
  const run = createRun(lv);
  const wrong = applyGuess(lv, run, 300, 40); // empty sky between clouds
  check('wrong click penalises time and score',
    wrong.kind === 'wrong' && run.mistakes === 1 && run.timeLeft === lv.time - 5);
  const d = lv.diffs[0];
  const hit = applyGuess(lv, run, d.x + d.r - 2, d.y); // inside the rim
  check('rim of the hit circle still counts', hit.kind === 'found');
  const again = applyGuess(lv, run, d.x, d.y);
  check('re-clicking a found diff is forgiven',
    again.kind === 'already' && run.mistakes === 1);
  check('streak grows with consecutive finds', (() => {
    applyGuess(lv, run, lv.diffs[1].x, lv.diffs[1].y);
    return run.streak === 2 && run.bestStreak === 2;
  })());
}

// hints
{
  const lv = LEVELS[3];
  const run = createRun(lv);
  run.score = 500;
  const hint = useHint(lv, run, 0);
  check('hint names an unfound diff and costs score',
    hint && !run.found.includes(hint.id) && run.score === 425 && run.hintsLeft === lv.hints - 1);
  useHint(lv, run, 1);
  check('hints run out', useHint(lv, run, 2) === null);
}

// timer and time-up
{
  const lv = LEVELS[1];
  const run = createRun(lv);
  tick(run, 60);
  check('tick counts down', run.timeLeft === lv.time - 60 && run.status === 'playing');
  tick(run, 9999);
  check('running out of time ends the run', run.status === 'timeup' && run.timeLeft === 0);
  check('guesses after time-up are ignored',
    applyGuess(lv, run, lv.diffs[0].x, lv.diffs[0].y).kind === 'ignored');
  check('wrong clicks can also end the run', (() => {
    const r2 = createRun(lv); r2.timeLeft = 4;
    applyGuess(lv, r2, 300, 40);
    return r2.status === 'timeup';
  })());
}

// stars and accuracy
{
  const lv = LEVELS[2];
  const run = createRun(lv);
  for (let i = 0; i < 6; i++) applyGuess(lv, run, 300, 40);
  for (const d of lv.diffs) applyGuess(lv, run, d.x, d.y);
  check('messy completion earns 1 star', starsFor(lv, run) === 1);
  check('accuracy reflects mistakes', accuracy(run) === Math.round(7 / 13 * 100));
  check('formatTime pads seconds', formatTime(65) === '1:05' && formatTime(9) === '0:09');
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
