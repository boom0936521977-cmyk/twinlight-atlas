// Twinlight Atlas — pure game logic. No DOM, no canvas: the browser shell
// and the Node test-suite both drive the same rules through these functions.

export function createRun(level) {
  return {
    levelId: level.id,
    found: [],            // difference ids, in the order found
    mistakes: 0,
    hintsLeft: level.hints,
    hintsUsed: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: level.time,
    status: 'playing',    // playing | complete | timeup
    lastLabel: '',
  };
}

export function remaining(level, run) {
  return level.diffs.length - run.found.length;
}

// A guess is a point in scene space. It finds a difference when it lands
// inside that difference's radius; the nearest unfound difference wins if
// radii ever overlap. Already-found spots are forgiven (no penalty).
export function applyGuess(level, run, x, y) {
  if (run.status !== 'playing') return { kind: 'ignored' };
  let best = null;
  let bestDist = Infinity;
  for (const d of level.diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (!best) {
    run.mistakes += 1;
    run.streak = 0;
    run.score = Math.max(0, run.score - 50);
    run.timeLeft = Math.max(0, run.timeLeft - 5);
    if (run.timeLeft <= 0) run.status = 'timeup';
    return { kind: 'wrong', penaltySeconds: 5, penaltyScore: 50 };
  }
  if (run.found.includes(best.id)) return { kind: 'already', diff: best };
  run.found.push(best.id);
  run.streak += 1;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  const gained = 100 + Math.min(100, (run.streak - 1) * 25);
  run.score += gained;
  run.lastLabel = best.label;
  const done = run.found.length === level.diffs.length;
  if (done) {
    run.status = 'complete';
    run.score += Math.round(run.timeLeft) * 5; // time bonus, banked once
  }
  return { kind: 'found', diff: best, gained, done };
}

export function useHint(level, run, pickIndex = 0) {
  if (run.status !== 'playing' || run.hintsLeft <= 0) return null;
  const unfound = level.diffs.filter((d) => !run.found.includes(d.id));
  if (!unfound.length) return null;
  const diff = unfound[Math.abs(pickIndex) % unfound.length];
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - 75);
  return diff;
}

export function tick(run, seconds) {
  if (run.status !== 'playing') return run.status;
  run.timeLeft = Math.max(0, run.timeLeft - seconds);
  if (run.timeLeft <= 0) run.status = 'timeup';
  return run.status;
}

export function starsFor(level, run) {
  if (run.status !== 'complete') return 0;
  let stars = 1;
  if (run.mistakes <= 3) stars += 1;
  if (run.mistakes === 0 && run.hintsUsed === 0) stars += 1;
  else if (run.timeLeft >= level.time * 0.35 && run.mistakes <= 1) stars += 1;
  return Math.min(3, stars);
}

export function accuracy(run) {
  const tries = run.found.length + run.mistakes;
  return tries === 0 ? 100 : Math.round((run.found.length / tries) * 100);
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
