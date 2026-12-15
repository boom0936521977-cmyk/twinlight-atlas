// Twinlight Atlas — browser shell: layout, input, HUD, overlays and the
// screenshot presets. Rules live in logic.js, pictures in scenes.js.
import { LEVELS, SCENE_W, SCENE_H } from './data.js';
import { createRun, applyGuess, useHint, tick, remaining, starsFor, accuracy, formatTime } from './logic.js';
import { paintScene } from './scenes.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 92, PANEL_W = 596, PANEL_H = 497;
const PANEL_X = [24, 660];
const SCALE = PANEL_W / SCENE_W;

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  screen: 'menu',           // menu | play
  levelIndex: 0,
  run: null,
  paused: false,
  cross: { panel: 1, x: 300, y: 250, visible: false },
  hover: null,
  buttons: [],
  cards: [],
  ripples: [],
  pops: new Map(),
  hintDiff: null,
  hintUntil: 0,
  message: '',
  messageUntil: 0,
  stars: {},
  best: {},
  now: 0,
};

function level() { return LEVELS[state.levelIndex]; }

function startLevel(index) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.run = createRun(level());
  state.screen = 'play';
  state.paused = false;
  state.ripples = [];
  state.pops = new Map();
  state.hintDiff = null;
  state.message = `${level().name} — find ${level().diffs.length} differences`;
  state.messageUntil = state.now + 3600;
}

function say(text, ms = 3200) {
  state.message = text;
  state.messageUntil = state.now + ms;
}

function guess(panel, sx, sy) {
  const run = state.run;
  if (!run || state.paused || state.screen !== 'play') return;
  const res = applyGuess(level(), run, sx, sy);
  if (res.kind === 'found') {
    state.pops.set(res.diff.id, state.now);
    if (state.hintDiff && state.hintDiff.id === res.diff.id) state.hintDiff = null;
    sfx.found(run.streak);
    say(`✓ ${res.diff.label}  (+${res.gained})`);
    if (res.done) {
      const st = starsFor(level(), run);
      state.stars[level().id] = Math.max(state.stars[level().id] || 0, st);
      state.best[level().id] = Math.max(state.best[level().id] || 0, run.score);
      sfx.complete();
    }
  } else if (res.kind === 'wrong') {
    state.ripples.push({ panel, x: sx, y: sy, at: state.now });
    sfx.wrong();
    say('✗ Nothing changed there — −5 seconds, −50 points', 2200);
    if (run.status === 'timeup') sfx.timeup();
  } else if (res.kind === 'already') {
    say('Already found — keep looking', 1600);
  }
}

function doHint() {
  const run = state.run;
  if (!run || state.paused) return;
  const diff = useHint(level(), run, Math.floor(state.now / 1000) % 7);
  if (diff) {
    state.hintDiff = diff;
    state.hintUntil = state.now + 3200;
    sfx.hint();
    say(`Hint: look ${diff.y < 170 ? 'near the top' : diff.y > 350 ? 'near the bottom' : 'in the middle'}${diff.x < 200 ? ', on the left' : diff.x > 400 ? ', on the right' : ''} (−75)`, 3000);
  } else {
    say('No hints left on this plate', 2000);
  }
}

/* ------------------------------------------------------------------ drawing */
function rr(x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(str, x, y, size, col, align = 'left', weight = '600', font = 'Georgia, serif') {
  c.fillStyle = col;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function pill(x, y, w, label, value, accent) {
  rr(x, y, w, 52, 13);
  c.fillStyle = 'rgba(255,248,232,0.09)'; c.fill();
  c.strokeStyle = 'rgba(255,248,232,0.22)'; c.lineWidth = 1.4; c.stroke();
  text(label, x + w / 2, y + 15, 11, 'rgba(255,240,214,0.72)', 'center', '700', 'Verdana, sans-serif');
  text(value, x + w / 2, y + 36, 21, accent, 'center', '700');
}

function drawPanel(panel) {
  const x = PANEL_X[panel];
  // frame + drop shadow
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
  rr(x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  c.fillStyle = '#f2e4c4'; c.fill();
  c.restore();
  c.save();
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 11); c.clip();
  c.translate(x, PANEL_Y); c.scale(SCALE, PANEL_H / SCENE_H);
  paintScene(c, level().id, panel === 1);
  c.restore();
  // plate label
  const label = panel === 0 ? 'ORIGINAL' : 'ALTERED — SPOT THE CHANGES';
  c.font = '700 12px Verdana, sans-serif';
  const tw = c.measureText(label).width + 26;
  rr(x + 12, PANEL_Y + 12, tw, 27, 13);
  c.fillStyle = panel === 0 ? 'rgba(28,24,48,0.78)' : 'rgba(150,52,44,0.88)'; c.fill();
  text(label, x + 12 + tw / 2, PANEL_Y + 26, 12, '#fff4dc', 'center', '700', 'Verdana, sans-serif');
  drawMarkers(panel);
}

function sceneToPx(panel, sx, sy) {
  return [PANEL_X[panel] + sx * SCALE, PANEL_Y + sy * (PANEL_H / SCENE_H)];
}

function drawMarkers(panel) {
  const run = state.run; if (!run) return;
  for (const d of level().diffs) {
    if (!run.found.includes(d.id)) continue;
    const [px, py] = sceneToPx(panel, d.x, d.y);
    const popAt = state.pops.get(d.id) || 0;
    const age = Math.min(1, (state.now - popAt) / 380);
    const grow = popAt ? 0.6 + 0.4 * age + Math.sin(age * Math.PI) * 0.18 : 1;
    const r = Math.min(36, d.r) * SCALE * grow;
    c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 6.5; c.stroke();
    c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2);
    c.strokeStyle = '#2fbf71'; c.lineWidth = 3.6; c.stroke();
    // check badge
    const bx = px + r * 0.72, by = py - r * 0.72;
    c.beginPath(); c.arc(bx, by, 12, 0, Math.PI * 2);
    c.fillStyle = '#2fbf71'; c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.stroke();
    c.beginPath();
    c.moveTo(bx - 5.5, by + 0.5); c.lineTo(bx - 1.5, by + 4.5); c.lineTo(bx + 6, by - 4.5);
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  // hint ring
  if (state.hintDiff && state.now < state.hintUntil) {
    const d = state.hintDiff;
    const [px, py] = sceneToPx(panel, d.x, d.y);
    const pulse = 1 + Math.sin(state.now / 160) * 0.14;
    c.beginPath(); c.arc(px, py, Math.min(42, d.r + 6) * SCALE * pulse, 0, Math.PI * 2);
    c.strokeStyle = '#ffb52e'; c.lineWidth = 4;
    c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
  }
  // wrong-click ripples
  for (const rp of state.ripples) {
    if (rp.panel !== panel) continue;
    const age = (state.now - rp.at) / 650;
    if (age > 1) continue;
    const [px, py] = sceneToPx(panel, rp.x, rp.y);
    c.globalAlpha = 1 - age;
    c.beginPath(); c.arc(px, py, 12 + age * 30, 0, Math.PI * 2);
    c.strokeStyle = '#ff5a5a'; c.lineWidth = 3.4; c.stroke();
    c.beginPath();
    c.moveTo(px - 9, py - 9); c.lineTo(px + 9, py + 9);
    c.moveTo(px + 9, py - 9); c.lineTo(px - 9, py + 9);
    c.strokeStyle = '#ff5a5a'; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke();
    c.globalAlpha = 1;
  }
  // keyboard crosshair / mouse magnifier
  const focus = state.hover && state.hover.panel === panel ? state.hover
    : (state.cross.visible && state.cross.panel === panel ? state.cross : null);
  if (focus && state.screen === 'play' && !state.paused && state.run.status === 'playing') {
    const [px, py] = sceneToPx(panel, focus.x, focus.y);
    c.beginPath(); c.arc(px, py, 21, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(px, py, 21, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(28,24,48,0.55)'; c.lineWidth = 1.1; c.stroke();
    c.beginPath();
    c.moveTo(px - 28, py); c.lineTo(px - 13, py);
    c.moveTo(px + 13, py); c.lineTo(px + 28, py);
    c.moveTo(px, py - 28); c.lineTo(px, py - 13);
    c.moveTo(px, py + 13); c.lineTo(px, py + 28);
    c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
    circDot(px, py);
  }
}
function circDot(x, y) {
  c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2);
  c.fillStyle = '#ffb52e'; c.fill();
}

function button(x, y, w, h, label, action, accent = false) {
  rr(x, y, w, h, 12);
  c.fillStyle = accent ? '#e8a33c' : 'rgba(255,248,232,0.10)'; c.fill();
  c.strokeStyle = accent ? '#ffd98a' : 'rgba(255,248,232,0.3)'; c.lineWidth = 1.5; c.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 15, accent ? '#33220c' : '#fff4dc', 'center', '700', 'Verdana, sans-serif');
  state.buttons.push({ x, y, w, h, action });
}

function drawHeader() {
  const lv = level(), run = state.run;
  text('✦ TWINLIGHT ATLAS', 26, 34, 27, '#ffd98a', 'left', '700');
  text(`Plate ${state.levelIndex + 1} of ${LEVELS.length} · ${lv.name} — ${lv.place}`,
    26, 63, 15.5, 'rgba(255,240,214,0.85)', 'left', '600');
  if (!run) return;
  const left = remaining(lv, run);
  pill(668, 13, 132, 'REMAINING', `${left} to find`, left === 0 ? '#2fbf71' : '#ffb52e');
  pill(812, 13, 112, 'FOUND', `${run.found.length} / ${lv.diffs.length}`, '#fff4dc');
  pill(936, 13, 104, 'SCORE', String(run.score), '#ffd98a');
  const low = run.timeLeft <= 30 && run.status === 'playing';
  pill(1052, 13, 96, 'TIME', formatTime(run.timeLeft), low ? '#ff7a6b' : '#fff4dc');
  pill(1160, 13, 96, 'STREAK', run.streak > 1 ? `×${run.streak}` : '—', '#ffb52e');
}

function drawBottom() {
  const lv = level(), run = state.run;
  // message / last find
  const msg = state.now < state.messageUntil ? state.message
    : 'Click either picture where it changed. Wrong clicks cost 5 seconds.';
  text(msg, 26, 620, 17, '#fff4dc', 'left', '600');
  // progress dots
  lv.diffs.forEach((d, i) => {
    const x = 36 + i * 34, y = 656;
    c.beginPath(); c.arc(x, y, 12, 0, Math.PI * 2);
    c.fillStyle = run.found.includes(d.id) ? '#2fbf71' : 'rgba(255,248,232,0.14)';
    c.fill();
    c.strokeStyle = 'rgba(255,248,232,0.4)'; c.lineWidth = 1.4; c.stroke();
    if (run.found.includes(d.id)) {
      c.beginPath();
      c.moveTo(x - 5, y); c.lineTo(x - 1.5, y + 4); c.lineTo(x + 6, y - 4.5);
      c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
    } else {
      text('?', x, y + 1, 13, 'rgba(255,240,214,0.75)', 'center', '700', 'Verdana, sans-serif');
    }
  });
  text(`Accuracy ${accuracy(run)}% · Mistakes ${run.mistakes} · Hints left ${run.hintsLeft}`,
    26, 692, 14.5, 'rgba(255,240,214,0.78)', 'left', '600', 'Verdana, sans-serif');
  // time bar
  const frac = Math.max(0, run.timeLeft / lv.time);
  rr(430, 646, 300, 13, 7);
  c.fillStyle = 'rgba(255,248,232,0.14)'; c.fill();
  if (frac > 0) {
    rr(430, 646, Math.max(13, 300 * frac), 13, 7);
    c.fillStyle = frac < 0.18 ? '#ff7a6b' : lv.accent; c.fill();
  }
  text('Arrows + Enter aim · Tab switch · H hint · P pause',
    430, 684, 13.5, 'rgba(255,240,214,0.7)', 'left', '600', 'Verdana, sans-serif');
  button(764, 632, 112, 52, `Hint (H) ×${run.hintsLeft}`, 'hint', run.hintsLeft > 0);
  button(888, 632, 104, 52, state.paused ? 'Resume' : 'Pause', 'pause');
  button(1004, 632, 104, 52, 'Restart', 'restart');
  button(1120, 632, 136, 52, 'Atlas (menu)', 'menu');
}

function overlayPanel(w, h) {
  c.fillStyle = 'rgba(16,13,32,0.72)';
  c.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 34; c.shadowOffsetY = 12;
  rr(x, y, w, h, 22);
  c.fillStyle = '#2a2342'; c.fill();
  c.restore();
  rr(x, y, w, h, 22);
  c.strokeStyle = 'rgba(255,217,138,0.55)'; c.lineWidth = 2; c.stroke();
  return [x, y];
}

function drawMenu() {
  drawPanel(0); drawPanel(1);
  c.fillStyle = 'rgba(16,13,32,0.66)';
  c.fillRect(0, 0, W, H);
  text('✦ TWINLIGHT ATLAS ✦', W / 2, 74, 52, '#ffd98a', 'center', '700');
  text('Five illustrated plates. Each pair of pictures differs in a handful of quiet ways.',
    W / 2, 118, 19, '#fff4dc', 'center', '600');
  text('Click a change in either picture to mark it. Find them all before the light runs out.',
    W / 2, 146, 17, 'rgba(255,240,214,0.82)', 'center', '600');
  state.cards = [];
  const cw = 228, gap = 18, total = LEVELS.length * cw + (LEVELS.length - 1) * gap;
  const x0 = (W - total) / 2;
  LEVELS.forEach((lv, i) => {
    const x = x0 + i * (cw + gap), y = 196;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
    rr(x, y, cw, 300, 16); c.fillStyle = '#f2e4c4'; c.fill();
    c.restore();
    c.save();
    rr(x + 8, y + 8, cw - 16, 177, 10); c.clip();
    c.translate(x + 8, y + 8); c.scale((cw - 16) / SCENE_W, 177 / SCENE_H);
    paintScene(c, lv.id, false);
    c.restore();
    text(`Plate ${i + 1}`, x + cw / 2, y + 206, 13, '#8a6a44', 'center', '700', 'Verdana, sans-serif');
    text(lv.name, x + cw / 2, y + 230, 18.5, '#33284a', 'center', '700');
    text(`${lv.diffs.length} differences · ${formatTime(lv.time)} · ${lv.hints} hints`,
      x + cw / 2, y + 256, 13.5, '#6e5a78', 'center', '600', 'Verdana, sans-serif');
    const st = state.stars[lv.id] || 0;
    text('★'.repeat(st) + '☆'.repeat(3 - st), x + cw / 2, y + 282, 20, '#e8a33c', 'center', '700');
    state.cards.push({ x, y, w: cw, h: 300, index: i });
  });
  text('Mouse: click the change · Keyboard: arrows aim, Enter marks, Tab switches picture, H for a hint',
    W / 2, 548, 16, 'rgba(255,240,214,0.88)', 'center', '600', 'Verdana, sans-serif');
  text('Wrong clicks cost 5 seconds and 50 points. Streaks and spare time earn bonus score.',
    W / 2, 578, 15, 'rgba(255,240,214,0.72)', 'center', '600', 'Verdana, sans-serif');
  button(W / 2 - 130, 612, 260, 58, 'Begin Plate 1  →', 'start0', true);
}

function drawComplete() {
  const lv = level(), run = state.run;
  const [x, y] = overlayPanel(560, 400);
  const last = state.levelIndex === LEVELS.length - 1;
  text(last ? 'Atlas complete!' : 'Plate complete!', W / 2, y + 56, 38, '#ffd98a', 'center', '700');
  const st = starsFor(lv, run);
  text('★'.repeat(st) + '☆'.repeat(3 - st), W / 2, y + 108, 46, '#ffb52e', 'center', '700');
  const rows = [
    ['Differences found', `${run.found.length} / ${lv.diffs.length}`],
    ['Time to spare', formatTime(run.timeLeft)],
    ['Accuracy', `${accuracy(run)}%  (${run.mistakes} mistakes)`],
    ['Best streak', `×${Math.max(1, run.bestStreak)}`],
    ['Score (incl. time bonus)', String(run.score)],
  ];
  rows.forEach(([k, v], i) => {
    text(k, x + 70, y + 158 + i * 34, 17, 'rgba(255,240,214,0.82)', 'left', '600');
    text(v, x + 490, y + 158 + i * 34, 17, '#fff4dc', 'right', '700');
  });
  if (!last) button(x + 56, y + 318, 208, 54, 'Next plate  →', 'next', true);
  else button(x + 56, y + 318, 208, 54, 'Back to atlas', 'menu', true);
  button(x + 296, y + 318, 208, 54, 'Replay plate', 'restart');
}

function drawTimeup() {
  const lv = level(), run = state.run;
  const [x, y] = overlayPanel(520, 320);
  text('The light ran out…', W / 2, y + 58, 36, '#ff9a8a', 'center', '700');
  text(`You found ${run.found.length} of ${lv.diffs.length} differences on ${lv.name}.`,
    W / 2, y + 108, 18, '#fff4dc', 'center', '600');
  text('The unfound changes are ringed in amber — take a look, then try again.',
    W / 2, y + 140, 15.5, 'rgba(255,240,214,0.8)', 'center', '600');
  text(`Score ${run.score} · Accuracy ${accuracy(run)}%`, W / 2, y + 182, 17, '#ffd98a', 'center', '700');
  button(x + 48, y + 224, 196, 54, 'Try again', 'restart', true);
  button(x + 276, y + 224, 196, 54, 'Atlas (menu)', 'menu');
}

function drawReveal() {
  // after time-up, ring everything still unfound so the player can learn
  if (!state.run || state.run.status !== 'timeup') return;
  for (const panel of [0, 1]) {
    for (const d of level().diffs) {
      if (state.run.found.includes(d.id)) continue;
      const [px, py] = sceneToPx(panel, d.x, d.y);
      c.beginPath(); c.arc(px, py, Math.min(36, d.r) * SCALE, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,181,46,0.95)'; c.lineWidth = 3.4;
      c.setLineDash([8, 7]); c.stroke(); c.setLineDash([]);
    }
  }
}

function draw() {
  state.buttons = [];
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#241d3e'); bg.addColorStop(1, '#17122a');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // faint atlas stars in the frame
  for (let i = 0; i < 60; i++) {
    const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 269.5) * 28001.8;
    c.fillStyle = 'rgba(255,240,200,0.28)';
    c.beginPath();
    c.arc((a - Math.floor(a)) * W, (b - Math.floor(b)) * H, 1.3, 0, Math.PI * 2);
    c.fill();
  }
  if (state.screen === 'menu') { drawMenu(); return; }
  drawHeader();
  drawPanel(0); drawPanel(1);
  drawReveal();
  drawBottom();
  if (state.paused) {
    const [x, y] = overlayPanel(440, 260);
    text('Paused', W / 2, y + 58, 36, '#ffd98a', 'center', '700');
    text(level().blurb, W / 2, y + 104, 15, 'rgba(255,240,214,0.85)', 'center', '600');
    button(x + 52, y + 150, 156, 52, 'Resume', 'pause', true);
    button(x + 232, y + 150, 156, 52, 'Atlas', 'menu');
  } else if (state.run.status === 'complete') {
    drawComplete();
  } else if (state.run.status === 'timeup') {
    drawTimeup();
  }
}

/* -------------------------------------------------------------------- input */
function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return [(e.clientX - rect.left) * (W / rect.width),
          (e.clientY - rect.top) * (H / rect.height)];
}
function panelAt(mx, my) {
  for (const panel of [0, 1]) {
    const x = PANEL_X[panel];
    if (mx >= x && mx <= x + PANEL_W && my >= PANEL_Y && my <= PANEL_Y + PANEL_H) {
      return { panel, x: (mx - x) / SCALE, y: (my - PANEL_Y) / (PANEL_H / SCENE_H) };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (e) => {
  const [mx, my] = toCanvas(e);
  state.hover = panelAt(mx, my);
  canvas.style.cursor = state.hover ? 'crosshair' : 'default';
});
canvas.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  const [mx, my] = toCanvas(e);
  for (const b of state.buttons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      handleAction(b.action); return;
    }
  }
  if (state.screen === 'menu') {
    for (const card of state.cards) {
      if (mx >= card.x && mx <= card.x + card.w && my >= card.y && my <= card.y + card.h) {
        sfx.click(); startLevel(card.index); return;
      }
    }
    return;
  }
  if (state.paused || state.run.status !== 'playing') return;
  const hit = panelAt(mx, my);
  if (hit) {
    state.cross = { panel: hit.panel, x: hit.x, y: hit.y, visible: false };
    guess(hit.panel, hit.x, hit.y);
  }
});

function handleAction(action) {
  sfx.click();
  if (action === 'hint') doHint();
  else if (action === 'pause') { if (state.run && state.run.status === 'playing') state.paused = !state.paused; }
  else if (action === 'restart') startLevel(state.levelIndex);
  else if (action === 'menu') { state.screen = 'menu'; state.paused = false; }
  else if (action === 'next') startLevel(state.levelIndex + 1);
  else if (action === 'start0') startLevel(0);
}

window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(k)) e.preventDefault();
  sfx.unlock();
  if (state.screen === 'menu') {
    if (k === 'Enter' || k === ' ') startLevel(0);
    const n = parseInt(k, 10);
    if (n >= 1 && n <= LEVELS.length) startLevel(n - 1);
    return;
  }
  const step = e.shiftKey ? 40 : 15;
  const cross = state.cross;
  if (k === 'ArrowLeft' || k === 'a') { cross.x = Math.max(8, cross.x - step); cross.visible = true; }
  else if (k === 'ArrowRight' || k === 'd') { cross.x = Math.min(SCENE_W - 8, cross.x + step); cross.visible = true; }
  else if (k === 'ArrowUp' || k === 'w') { cross.y = Math.max(8, cross.y - step); cross.visible = true; }
  else if (k === 'ArrowDown' || k === 's') { cross.y = Math.min(SCENE_H - 8, cross.y + step); cross.visible = true; }
  else if (k === 'Tab' || k === 'q') { cross.panel = 1 - cross.panel; cross.visible = true; }
  else if (k === 'Enter' || k === ' ') {
    if (state.run.status === 'complete') {
      if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
      else state.screen = 'menu';
    } else if (state.run.status === 'timeup') startLevel(state.levelIndex);
    else if (!state.paused) guess(cross.panel, cross.x, cross.y);
  }
  else if (k === 'h' || k === 'H') doHint();
  else if (k === 'p' || k === 'P' || k === 'Escape') handleAction('pause');
  else if (k === 'r' || k === 'R') startLevel(state.levelIndex);
  else if (k === 'm' || k === 'M') say(sfx.toggleMute() ? 'Sound off' : 'Sound on', 1400);
  else if (k === 'n' || k === 'N') {
    if (state.run.status === 'complete' && state.levelIndex < LEVELS.length - 1) {
      startLevel(state.levelIndex + 1);
    }
  }
});

/* ------------------------------------------------------- screenshot presets */
// ?shot=harbor|greenhouse|bakery|observatory freezes a real mid-game state:
// several differences already marked, several still hidden, counter showing.
function setupShot(name) {
  const presets = {
    harbor: { level: 0, found: ['sail', 'cat', 'lamp'], timeLeft: 134, score: 375, streak: 3 },
    greenhouse: { level: 1, found: ['orchid', 'frog'], timeLeft: 151, score: 225, streak: 2 },
    bakery: { level: 2, found: ['awning', 'wreath', 'sign'], timeLeft: 118, score: 350, streak: 2 },
    observatory: { level: 3, found: ['moon', 'owl', 'domewindow'], timeLeft: 96, score: 400, streak: 3 },
  };
  const p = presets[name];
  if (!p) return false;
  startLevel(p.level);
  state.run.found = [...p.found];
  state.run.timeLeft = p.timeLeft;
  state.run.score = p.score;
  state.run.streak = p.streak;
  state.run.bestStreak = p.streak;
  const last = level().diffs.find((d) => d.id === p.found[p.found.length - 1]);
  state.message = `✓ ${last.label}`;
  state.messageUntil = Infinity;
  state.cross = { panel: 1, x: 398, y: 92, visible: level().id === 'harbor' };
  return true;
}

/* --------------------------------------------------------------------- loop */
let lastT = performance.now();
function frame(t) {
  const dt = Math.min(0.1, (t - lastT) / 1000);
  lastT = t;
  state.now = t;
  if (!SHOT && state.screen === 'play' && !state.paused && state.run
      && state.run.status === 'playing') {
    if (tick(state.run, dt) === 'timeup') sfx.timeup();
  }
  state.ripples = state.ripples.filter((r) => t - r.at < 700);
  draw();
  requestAnimationFrame(frame);
}

if (SHOT && setupShot(SHOT)) {
  // frozen preset: still draw through the normal loop
} else {
  startLevel(0);
  state.screen = 'menu';
}
requestAnimationFrame(frame);

// exposed for the headless smoke test
window.__twinlight = { state, startLevel, guess, LEVELS };
