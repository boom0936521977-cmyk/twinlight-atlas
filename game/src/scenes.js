// Twinlight Atlas — procedural scene painters.
// Each painter draws one 600x500 picture. `alt` is false for the left
// (original) picture and true for the right (altered) one; every branch on
// `alt` corresponds to one entry in that level's diffs table in data.js.
// All art is drawn with canvas paths at run time — no image files, ever.

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
// Deterministic scatter (stars, speckles, leaves) — same every frame.
function scatter(c, n, x0, y0, w, h, rMin, rMax, fill, seed = 1) {
  c.fillStyle = fill;
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    const b = Math.sin(i * 269.5 + seed * 183.3) * 28001.8384;
    const fx = a - Math.floor(a), fy = b - Math.floor(b);
    const r = rMin + fx * (rMax - rMin);
    c.beginPath(); c.arc(x0 + fx * w, y0 + fy * h, r, 0, Math.PI * 2); c.fill();
  }
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function cat(c, x, y, s, body, dark) {
  ell(c, x, y, 20 * s, 13 * s, body);                       // body
  circ(c, x + 16 * s, y - 12 * s, 11 * s, body);            // head
  poly(c, [[x + 8 * s, y - 20 * s], [x + 11 * s, y - 31 * s], [x + 16 * s, y - 21 * s]], body);
  poly(c, [[x + 18 * s, y - 21 * s], [x + 24 * s, y - 30 * s], [x + 25 * s, y - 18 * s]], body);
  c.beginPath();                                            // tail curl
  c.arc(x - 22 * s, y - 4 * s, 10 * s, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = body; c.lineWidth = 5 * s; c.lineCap = 'round'; c.stroke();
  circ(c, x + 20 * s, y - 13 * s, 1.8 * s, dark);           // eye
  line(c, x + 24 * s, y - 8 * s, x + 32 * s, y - 9 * s, dark, 1.2 * s);
  line(c, x + 24 * s, y - 6 * s, x + 32 * s, y - 4 * s, dark, 1.2 * s);
}
function tree(c, x, y, s, greens) {
  poly(c, [[x - 5 * s, y], [x + 5 * s, y], [x + 3 * s, y - 46 * s], [x - 3 * s, y - 46 * s]], '#5a4030');
  circ(c, x, y - 72 * s, 34 * s, greens[0]);
  circ(c, x - 26 * s, y - 52 * s, 24 * s, greens[1]);
  circ(c, x + 26 * s, y - 54 * s, 25 * s, greens[1]);
  circ(c, x - 10 * s, y - 88 * s, 20 * s, greens[2]);
  circ(c, x + 14 * s, y - 84 * s, 18 * s, greens[2]);
}

/* ------------------------------------------------------------------ harbor */
function harbor(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 330, [[0, '#2c2a5e'], [0.45, '#7a4a7e'], [0.8, '#e07856'], [1, '#ffb454']]);
  c.fillRect(0, 0, 600, 330);
  scatter(c, 46, 8, 8, 584, 150, 0.8, 1.9, 'rgba(255,240,210,0.75)', 3);
  glow(c, 300, 318, 150, 'rgba(255,170,80,0.55)');
  circ(c, 300, 322, 34, '#ffd98a');                          // setting sun
  // clouds
  for (const [x, y, s, col] of [[110, 78, 1, 'rgba(90,60,110,0.8)'], [452, 56, 0.8, 'rgba(90,60,110,0.7)'], [250, 128, 0.65, 'rgba(200,110,110,0.55)']]) {
    ell(c, x, y, 52 * s, 15 * s, col); ell(c, x - 30 * s, y + 6 * s, 34 * s, 11 * s, col);
    ell(c, x + 34 * s, y + 5 * s, 36 * s, 12 * s, col);
  }
  // gulls — one vanishes on the right (birds)
  const gulls = [[368, 84], [398, 70], [428, 88], [398, 104], [446, 64]];
  gulls.forEach(([x, y], i) => {
    if (alt && i === 3) return;
    c.beginPath(); c.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.85);
    c.arc(x + 9, y, 9, Math.PI * 1.15, Math.PI * 1.85);
    c.strokeStyle = '#2e2440'; c.lineWidth = 2.4; c.stroke();
  });
  // distant hills + town silhouette
  poly(c, [[0, 330], [0, 268], [90, 238], [190, 282], [270, 330]], '#4a3560');
  poly(c, [[600, 330], [600, 252], [510, 226], [430, 286], [380, 330]], '#43305a');
  for (let i = 0; i < 9; i++) {                              // town windows
    const x = 22 + i * 26, y = 292 + (i % 3) * 9;
    c.fillStyle = i % 2 ? '#ffd98a' : '#ffb454'; c.fillRect(x, y, 7, 9);
  }
  // lighthouse on the right headland
  poly(c, [[512, 330], [524, 176], [546, 176], [556, 330]], '#e8e0d0');
  poly(c, [[518, 262], [522, 224], [549, 224], [552, 262]], '#c84a4a');
  poly(c, [[515, 330], [517, 300], [554, 300], [556, 330]], '#c84a4a');
  c.fillStyle = '#33304e'; c.fillRect(520, 156, 30, 22);
  poly(c, [[516, 156], [554, 156], [535, 136]], '#33304e');
  glow(c, 535, 167, 46, 'rgba(255,220,140,0.65)');
  circ(c, 535, 167, 8, '#ffe9a8');
  // lighthouse window — dark on the left, lit on the right (window)
  if (alt) glow(c, 532, 196, 26, 'rgba(255,214,120,0.8)');
  c.fillStyle = alt ? '#ffd76a' : '#3a3654'; rr(c, 526, 188, 13, 17, 5); c.fill();
  c.strokeStyle = '#8a7a5e'; c.lineWidth = 1.6; c.stroke();
  // sea
  c.fillStyle = grad(c, 0, 330, 0, 500, [[0, '#e88a5a'], [0.25, '#7a4a72'], [1, '#2c2a54']]);
  c.fillRect(0, 330, 600, 170);
  for (let i = 0; i < 26; i++) {                             // sun glitter path
    const y = 338 + i * 6.2, w = 14 + i * 3.4;
    const off = Math.sin(i * 2.7) * 16;
    c.fillStyle = `rgba(255,205,120,${0.75 - i * 0.022})`;
    rr(c, 300 - w / 2 + off, y, w, 3, 2); c.fill();
  }
  scatter(c, 60, 6, 336, 588, 150, 0.7, 1.6, 'rgba(255,220,180,0.35)', 7);
  // big fishing boat, centre-left
  line(c, 196, 330, 196, 140, '#4a3226', 5);                 // mast
  // pennant — points right, then flips left (flag)
  poly(c, alt ? [[196, 140], [196, 158], [164, 149]] : [[196, 140], [196, 158], [228, 149]], '#e84a5a');
  // main sail — cream, then coral (sail)
  poly(c, [[202, 158], [202, 322], [272, 322]], alt ? '#ff7a5c' : '#f4e6c8');
  poly(c, [[202, 158], [202, 322], [238, 322]], alt ? '#e85f45' : '#e2cfa4');
  poly(c, [[190, 176], [190, 322], [128, 322]], '#e8d8b8');  // jib
  line(c, 196, 142, 272, 322, 'rgba(40,30,50,0.6)', 1.6);
  line(c, 196, 142, 128, 322, 'rgba(40,30,50,0.6)', 1.6);
  poly(c, [[104, 322], [292, 322], [262, 362], [134, 362]], '#8a4a3a'); // hull
  poly(c, [[104, 322], [292, 322], [284, 336], [112, 336]], '#a85a44');
  c.fillStyle = '#f4e6c8'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('KESTREL', 198, 354);
  circ(c, 150, 344, 6, '#ffd98a'); circ(c, 246, 344, 6, '#ffd98a');
  ell(c, 198, 372, 92, 7, 'rgba(30,24,54,0.45)');           // reflection shade
  // small boat, right
  line(c, 430, 344, 430, 262, '#4a3226', 4);
  poly(c, [[435, 272], [435, 340], [478, 340]], '#7fb8b0');
  poly(c, [[425, 284], [425, 340], [392, 340]], '#a8d0c8');
  poly(c, [[380, 340], [490, 340], [468, 364], [400, 364]], '#5a6a8a');
  // pier foreground
  poly(c, [[0, 500], [0, 428], [600, 408], [600, 500]], '#3a2c3e');
  poly(c, [[0, 428], [600, 408], [600, 424], [0, 446]], '#57405a');
  for (let i = 0; i < 12; i++) line(c, 18 + i * 50, 440 - i * 1.4, 30 + i * 50, 496, 'rgba(0,0,0,0.25)', 3);
  // crates and barrels, left
  c.fillStyle = '#9a6a44'; c.fillRect(38, 388, 52, 44);
  c.strokeStyle = '#6e4a2c'; c.lineWidth = 3; c.strokeRect(38, 388, 52, 44);
  line(c, 38, 388, 90, 432, '#6e4a2c', 3); line(c, 90, 388, 38, 432, '#6e4a2c', 3);
  c.fillStyle = '#b07a4e'; c.fillRect(52, 352, 40, 36); c.strokeRect(52, 352, 40, 36);
  ell(c, 122, 416, 17, 20, '#7a5238'); ell(c, 122, 398, 17, 6, '#9a6a44');
  line(c, 105, 410, 139, 410, '#4e3423', 3); line(c, 105, 424, 139, 424, '#4e3423', 3);
  // coiled rope + bucket
  c.beginPath(); c.arc(196, 436, 20, 0, Math.PI * 2); c.strokeStyle = '#c8a878'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(196, 436, 11, 0, Math.PI * 2); c.stroke();
  poly(c, [[232, 420], [258, 420], [253, 448], [237, 448]], '#7fb8b0');
  // quay cat — present, then gone (cat)
  if (!alt) cat(c, 306, 402, 1, '#d87a3c', '#33241a');
  else { ell(c, 306, 414, 24, 5, 'rgba(0,0,0,0.3)'); }
  // pier lantern — lit, then dark (lamp)
  line(c, 486, 408, 486, 316, '#241c30', 6);
  line(c, 486, 316, 462, 316, '#241c30', 5);
  if (!alt) glow(c, 486, 330, 52, 'rgba(255,190,90,0.75)');
  poly(c, [[472, 316], [500, 316], [494, 306], [478, 306]], '#241c30');
  c.fillStyle = alt ? '#4a4258' : '#ffd76a'; rr(c, 475, 316, 22, 28, 4); c.fill();
  c.strokeStyle = '#241c30'; c.lineWidth = 3; c.stroke();
  line(c, 486, 316, 486, 344, '#241c30', 2);
  // buoy — red/white, then teal/yellow (buoy)
  ell(c, 392, 452, 30, 6, 'rgba(20,16,44,0.5)');
  poly(c, [[372, 446], [412, 446], [402, 416], [382, 416]], alt ? '#2a9a8a' : '#d84a4a');
  poly(c, [[376, 436], [408, 436], [404, 426], [380, 426]], alt ? '#ffd76a' : '#f4e6c8');
  circ(c, 392, 412, 7, alt ? '#ffd76a' : '#d84a4a');
  line(c, 392, 419, 392, 428, '#33304e', 3);
}

/* -------------------------------------------------------------- greenhouse */
function leaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  c.fillStyle = col; c.fill();
  line(c, 2, 0, len - 3, 0, 'rgba(20,60,30,0.45)', 1.6);
  c.restore();
}
function pot(c, x, y, s, col) {
  poly(c, [[x - 26 * s, y], [x + 26 * s, y], [x + 19 * s, y + 40 * s], [x - 19 * s, y + 40 * s]], col);
  c.fillStyle = col; rr(c, x - 29 * s, y - 10 * s, 58 * s, 13 * s, 4 * s); c.fill();
  ell(c, x, y - 4 * s, 24 * s, 5 * s, '#4a3423');
}
function greenhouse(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#cfe8d8'], [0.55, '#a8d4b4'], [1, '#6fae7e']]);
  c.fillRect(0, 0, 600, 500);
  glow(c, 480, 70, 130, 'rgba(255,246,190,0.8)');
  circ(c, 480, 66, 30, '#fff3b8');
  // glass roof arches
  c.strokeStyle = 'rgba(70,110,90,0.55)'; c.lineWidth = 5;
  for (const x of [60, 180, 300, 420, 540]) {
    c.beginPath(); c.moveTo(x, 500); c.quadraticCurveTo(x, 90, 300, 26); c.stroke();
  }
  for (const y of [110, 190, 280]) {
    c.beginPath(); c.moveTo(0, y + 40); c.quadraticCurveTo(300, y - 70, 600, y + 40);
    c.strokeStyle = 'rgba(70,110,90,0.35)'; c.lineWidth = 3; c.stroke();
  }
  // light shafts
  poly(c, [[420, 30], [500, 30], [380, 500], [270, 500]], 'rgba(255,250,200,0.16)');
  poly(c, [[150, 30], [205, 30], [120, 500], [40, 500]], 'rgba(255,250,200,0.12)');
  // back planting beds
  ell(c, 90, 452, 130, 62, '#4e8a5c'); ell(c, 520, 458, 140, 66, '#478254');
  ell(c, 300, 486, 210, 52, '#3f7a4e');
  scatter(c, 70, 0, 400, 600, 92, 2, 5, 'rgba(30,90,50,0.5)', 11);
  // stone path
  poly(c, [[258, 500], [342, 500], [322, 386], [278, 386]], '#d8cbb0');
  for (let i = 0; i < 5; i++) ell(c, 300 + Math.sin(i * 2.2) * 8, 486 - i * 24, 30 - i * 3, 9, '#c4b294');
  // tall palm, centre-left
  c.beginPath(); c.moveTo(196, 430); c.quadraticCurveTo(188, 300, 210, 196);
  c.strokeStyle = '#7a5a3c'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
  for (let i = 0; i < 8; i++) leaf(c, 210, 196, 96, -2.6 + i * 0.42, i % 2 ? '#3f8a54' : '#57a866');
  circ(c, 202, 208, 9, '#8a6a3c'); circ(c, 220, 212, 8, '#8a6a3c');
  // orchid bench, left — blooms white, then pink (orchid)
  c.fillStyle = '#8a6a4a'; c.fillRect(40, 348, 176, 12);
  c.fillRect(52, 360, 10, 62); c.fillRect(194, 360, 10, 62);
  pot(c, 128, 316, 1, '#b45a3c');
  for (let i = 0; i < 6; i++) leaf(c, 128, 312, 52, -2.9 + i * 0.55, i % 2 ? '#2f7a46' : '#46a05c');
  line(c, 128, 312, 104, 238, '#2f7a46', 3); line(c, 128, 312, 156, 244, '#2f7a46', 3);
  const bloom = alt ? '#ff7ab0' : '#fdf6ec';
  const bloomCore = alt ? '#d84a86' : '#f2c94c';
  for (const [x, y] of [[104, 234], [92, 256], [118, 252], [156, 240], [168, 262], [142, 264], [128, 282]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ell(c, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 6, bloom, a);
    }
    circ(c, x, y, 4.5, bloomCore);
  }
  pot(c, 62, 322, 0.72, '#5a7a9a'); pot(c, 192, 324, 0.66, '#c8a03c');
  for (let i = 0; i < 5; i++) leaf(c, 62, 318, 36, -2.8 + i * 0.6, '#57a866');
  for (let i = 0; i < 5; i++) leaf(c, 192, 320, 32, -2.8 + i * 0.6, '#3f8a54');
  // hanging ferns — the right one vanishes (hanging)
  for (const [x, gone] of [[108, false], [492, alt]]) {
    line(c, x, 60, x, 138, '#6e5a44', 2.5);
    if (gone) continue;
    for (let i = 0; i < 9; i++) leaf(c, x, 146, 58, -0.4 + i * 0.42, i % 2 ? '#46a05c' : '#2f7a46');
    pot(c, x, 150, 0.85, '#7a4a6e');
  }
  // butterfly — only on the right (butterfly)
  if (alt) {
    ell(c, 324, 140, 17, 11, '#ff9a3c', -0.6); ell(c, 352, 140, 17, 11, '#ff9a3c', 0.6);
    ell(c, 328, 158, 12, 8, '#e87a2a', 0.5); ell(c, 348, 158, 12, 8, '#e87a2a', -0.5);
    circ(c, 324, 138, 4, '#5a3423'); circ(c, 352, 138, 4, '#5a3423');
    ell(c, 338, 150, 4, 13, '#3a2a20');
    line(c, 336, 138, 326, 124, '#3a2a20', 2); line(c, 340, 138, 350, 124, '#3a2a20', 2);
  } else {
    // a small bee keeps the left picture lively at the same spot
    ell(c, 338, 150, 11, 8, '#f2c94c');
    line(c, 334, 143, 334, 157, '#3a2a20', 3.4); line(c, 342, 143, 342, 157, '#3a2a20', 3.4);
    ell(c, 334, 138, 10, 5, 'rgba(255,255,255,0.75)', -0.5);
  }
  // monstera, centre-right
  pot(c, 392, 398, 1.15, '#4a6e8a');
  for (let i = 0; i < 7; i++) {
    const a = -2.7 + i * 0.45;
    line(c, 392, 394, 392 + Math.cos(a) * 62, 394 + Math.sin(a) * 84, '#2f7a46', 3.4);
    leaf(c, 392 + Math.cos(a) * 62, 394 + Math.sin(a) * 84, 46, a, i % 2 ? '#2f8a4e' : '#46a868');
  }
  // sunflower — full head, then a missing petal ring (sunflower)
  line(c, 530, 448, 530, 348, '#2f7a46', 6);
  leaf(c, 530, 404, 44, 2.7, '#46a05c'); leaf(c, 530, 424, 40, 0.4, '#2f7a46');
  const petals = alt ? 9 : 16;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ell(c, 530 + Math.cos(a) * 30, 322 + Math.sin(a) * 30, 17, 8, '#ffb52e', a);
  }
  circ(c, 530, 322, 23, '#7a4a26');
  scatter(c, 26, 514, 306, 32, 32, 1.4, 2.4, '#5a3420', 5);
  // watering can — present, then gone (can)
  if (!alt) {
    ell(c, 452, 428, 30, 22, '#3f8a7a');
    poly(c, [[426, 420], [392, 398], [384, 410], [420, 436]], '#357a6a');
    circ(c, 386, 404, 9, '#2c6658');
    c.beginPath(); c.arc(452, 408, 20, Math.PI, 0); c.strokeStyle = '#2c6658'; c.lineWidth = 6; c.stroke();
    poly(c, [[478, 414], [498, 398], [504, 408], [484, 428]], '#357a6a');
  } else {
    ell(c, 452, 446, 34, 7, 'rgba(30,80,50,0.4)');
    for (let i = 0; i < 6; i++) leaf(c, 452, 444, 30, -2.9 + i * 0.55, '#57a866');
  }
  // stone frog by the path — present, then gone (frog)
  if (!alt) {
    ell(c, 238, 440, 24, 16, '#6e9a72');
    circ(c, 224, 424, 8, '#6e9a72'); circ(c, 252, 424, 8, '#6e9a72');
    circ(c, 224, 422, 3.4, '#20301f'); circ(c, 252, 422, 3.4, '#20301f');
    c.beginPath(); c.arc(238, 436, 12, 0.25, Math.PI - 0.25);
    c.strokeStyle = '#3f6a46'; c.lineWidth = 2.6; c.stroke();
    ell(c, 214, 450, 12, 7, '#5c8a62'); ell(c, 262, 450, 12, 7, '#5c8a62');
  } else {
    ell(c, 238, 450, 26, 8, '#8ab4c8'); ell(c, 238, 450, 16, 5, '#a8cce0');
  }
  // small flowers sprinkled in the beds
  const cols = ['#ff8ab0', '#ffd76a', '#ffffff', '#c89ae8'];
  for (let i = 0; i < 34; i++) {
    const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 57.3) * 28001.8;
    const x = 16 + (a - Math.floor(a)) * 568, y = 424 + (b - Math.floor(b)) * 62;
    circ(c, x, y, 3.6, cols[i % 4]); circ(c, x, y, 1.5, '#f2a03c');
  }
}

/* ------------------------------------------------------------------ bakery */
function bakery(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#f7d9b0'], [0.5, '#f2b98a'], [1, '#d98a68']]);
  c.fillRect(0, 0, 600, 500);
  glow(c, 84, 66, 96, 'rgba(255,240,190,0.85)');
  circ(c, 84, 62, 26, '#fff0bc');
  for (const [x, y, s] of [[300, 58, 0.8], [500, 110, 0.6]]) {
    ell(c, x, y, 46 * s, 13 * s, 'rgba(255,244,224,0.85)');
    ell(c, x - 26 * s, y + 5 * s, 30 * s, 10 * s, 'rgba(255,244,224,0.85)');
    ell(c, x + 28 * s, y + 4 * s, 32 * s, 11 * s, 'rgba(255,244,224,0.85)');
  }
  // rooftops behind
  poly(c, [[0, 190], [0, 120], [70, 88], [140, 120], [140, 190]], '#a85a4e');
  poly(c, [[430, 190], [430, 104], [520, 70], [600, 104], [600, 190]], '#9a5248');
  // chimney + smoke — top puff missing on the right (smoke)
  c.fillStyle = '#8a4a42'; c.fillRect(440, 108, 24, 44);
  c.fillStyle = '#6e3a34'; c.fillRect(436, 102, 32, 10);
  const puffs = [[452, 92, 13], [462, 72, 17], [452, 48, 21]];
  puffs.forEach(([x, y, r], i) => {
    if (alt && i === 2) return;
    circ(c, x, y, r, 'rgba(255,250,244,0.88)');
    circ(c, x + r * 0.7, y + 4, r * 0.7, 'rgba(255,250,244,0.8)');
  });
  // main bakery building
  c.fillStyle = '#f4e3c2'; c.fillRect(56, 150, 380, 272);
  c.fillStyle = '#e8d2ac'; c.fillRect(56, 150, 380, 14);
  poly(c, [[40, 152], [452, 152], [404, 104], [88, 104]], '#b4503e');
  for (let i = 0; i < 12; i++) line(c, 66 + i * 32, 148, 92 + i * 28, 110, 'rgba(120,50,40,0.5)', 3);
  // upper windows with flower boxes
  for (const x of [104, 196, 288]) {
    c.fillStyle = '#7a4a34'; rr(c, x, 176, 52, 64, 4); c.fill();
    c.fillStyle = '#bfe0e8'; rr(c, x + 5, 181, 42, 54, 3); c.fill();
    line(c, x + 26, 181, x + 26, 235, '#7a4a34', 3);
    c.fillStyle = '#8a5a3c'; c.fillRect(x - 4, 240, 60, 14);
    for (let i = 0; i < 5; i++) {
      circ(c, x + 4 + i * 12, 238, 6, i % 2 ? '#e85a7a' : '#ffb52e');
      circ(c, x + 10 + i * 12, 244, 5, '#57a866');
    }
  }
  // hanging sign — croissant, then pretzel-star (sign)
  line(c, 56, 104, 96, 104, '#4a3423', 5); line(c, 96, 104, 96, 112, '#4a3423', 3);
  circ(c, 96, 128, 24, '#5a3a26'); circ(c, 96, 128, 20, '#f4e3c2');
  if (!alt) {
    c.beginPath(); c.arc(96, 132, 13, Math.PI * 0.15, Math.PI * 0.95);
    c.strokeStyle = '#c87a2e'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
    line(c, 88, 122, 92, 134, '#a85e20', 2.4); line(c, 104, 122, 100, 134, '#a85e20', 2.4);
  } else {
    poly(c, [[96, 112], [101, 124], [114, 124], [104, 132], [108, 145], [96, 137], [84, 145], [88, 132], [78, 124], [91, 124]], '#c87a2e');
  }
  // shopfront: big window + door
  c.fillStyle = '#6e4230'; rr(c, 76, 268, 220, 154, 6); c.fill();
  c.fillStyle = grad(c, 0, 268, 0, 422, [[0, '#ffe2ae'], [1, '#f2b878']]);
  rr(c, 86, 278, 200, 134, 4); c.fill();
  // shelves of bread inside
  for (const sy of [330, 376]) {
    c.fillStyle = '#8a5a3c'; c.fillRect(92, sy, 188, 7);
    for (let i = 0; i < 5; i++) {
      const x = 112 + i * 38;
      ell(c, x, sy - 11, 16, 11, i % 2 ? '#d89a4e' : '#c47f36');
      line(c, x - 8, sy - 16, x - 3, sy - 8, '#a85e20', 2.2);
      line(c, x + 1, sy - 18, x + 6, sy - 9, '#a85e20', 2.2);
    }
  }
  // window cat — asleep (closed eyes), then awake (catwindow)
  ell(c, 246, 306, 24, 14, '#4a3a34');
  circ(c, 264, 296, 12, '#4a3a34');
  poly(c, [[256, 288], [258, 276], [264, 286]], '#4a3a34');
  poly(c, [[268, 286], [274, 276], [276, 288]], '#4a3a34');
  if (alt) {
    circ(c, 260, 296, 2.6, '#ffd76a'); circ(c, 270, 296, 2.6, '#ffd76a');
    c.fillStyle = '#ffd76a'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'left';
    c.fillText('!', 282, 284);
  } else {
    line(c, 256, 296, 262, 296, '#ffd76a', 2); line(c, 267, 296, 273, 296, '#ffd76a', 2);
    c.fillStyle = '#8a6a5a'; c.font = 'italic 14px Georgia, serif'; c.textAlign = 'left';
    c.fillText('z z', 280, 282);
  }
  // awning — red/cream stripes, then teal/cream (awning)
  const stripeA = alt ? '#2a9a8a' : '#d84a4a';
  for (let i = 0; i < 10; i++) {
    poly(c, [[66 + i * 24, 262], [90 + i * 24, 262], [96 + i * 24, 222], [72 + i * 24, 222]],
      i % 2 ? '#fdf3e0' : stripeA);
    circ(c, 78 + i * 24, 262, 12, i % 2 ? '#fdf3e0' : stripeA);
  }
  c.fillStyle = '#5a3a26'; c.font = 'bold 21px Georgia, serif'; c.textAlign = 'center';
  c.fillText('CRUMB & EMBER', 246, 166);
  // door with wreath — wreath vanishes (wreath)
  c.fillStyle = '#7a4a34'; rr(c, 322, 272, 72, 150, 8); c.fill();
  c.fillStyle = '#8a5a3c'; rr(c, 332, 284, 52, 58, 5); c.fill();
  c.fillStyle = '#bfe0e8'; rr(c, 338, 290, 40, 46, 4); c.fill();
  circ(c, 382, 362, 5, '#f2c94c');
  if (!alt) {
    c.beginPath(); c.arc(356, 318, 19, 0, Math.PI * 2);
    c.strokeStyle = '#2f7a46'; c.lineWidth = 9; c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      circ(c, 356 + Math.cos(a) * 19, 318 + Math.sin(a) * 19, 4, i % 2 ? '#e85a7a' : '#ffd76a');
    }
    poly(c, [[356, 340], [344, 354], [356, 350], [368, 354]], '#d84a4a');
  }
  // neighbouring house, right
  c.fillStyle = '#e8b8a0'; c.fillRect(452, 196, 148, 226);
  poly(c, [[440, 198], [600, 198], [566, 156], [474, 156]], '#8a4a5e');
  for (const [x, y] of [[478, 224], [536, 224], [478, 306]]) {
    c.fillStyle = '#6e4230'; rr(c, x, y, 40, 52, 4); c.fill();
    c.fillStyle = '#ffe2ae'; rr(c, x + 4, y + 4, 32, 44, 3); c.fill();
    line(c, x + 20, y + 4, x + 20, y + 48, '#6e4230', 2.6);
  }
  // street lamp — lit, then dark (lamp2)
  line(c, 540, 422, 540, 252, '#3a2c34', 6);
  if (!alt) glow(c, 540, 238, 44, 'rgba(255,205,110,0.8)');
  poly(c, [[526, 226], [554, 226], [546, 212], [534, 212]], '#3a2c34');
  c.fillStyle = alt ? '#6e6272' : '#ffd76a'; rr(c, 529, 226, 22, 26, 4); c.fill();
  c.strokeStyle = '#3a2c34'; c.lineWidth = 3; c.stroke();
  // cobbled street
  c.fillStyle = '#9a7a72'; c.fillRect(0, 422, 600, 78);
  c.fillStyle = '#b08a7e'; c.fillRect(0, 422, 600, 10);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) {
    ell(c, 24 + i * 44 + (r % 2) * 20, 448 + r * 20, 19, 8, r % 2 ? '#8a6a62' : '#a37f74');
  }
  // bicycle with flower basket — flowers vanish (basket)
  circ(c, 440, 448, 27, null);
  c.beginPath(); c.arc(440, 448, 27, 0, Math.PI * 2); c.strokeStyle = '#33304e'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(530, 448, 27, 0, Math.PI * 2); c.stroke();
  for (const [cx] of [[440], [530]]) for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    line(c, cx, 448, cx + Math.cos(a) * 25, 448 + Math.sin(a) * 25, 'rgba(51,48,78,0.55)', 1.6);
  }
  line(c, 440, 448, 478, 404, '#2a7a8a', 5); line(c, 478, 404, 530, 448, '#2a7a8a', 5);
  line(c, 478, 404, 486, 448, '#2a7a8a', 5); line(c, 440, 448, 486, 448, '#2a7a8a', 4);
  line(c, 478, 404, 470, 388, '#33304e', 4); line(c, 456, 386, 484, 386, '#5a3a26', 6);
  line(c, 530, 448, 522, 392, '#33304e', 4); line(c, 508, 390, 536, 390, '#33304e', 5);
  poly(c, [[462, 384], [510, 384], [500, 414], [472, 414]], '#b07a4e');
  line(c, 466, 394, 506, 394, '#8a5a3c', 3); line(c, 470, 404, 502, 404, '#8a5a3c', 3);
  if (!alt) {
    for (let i = 0; i < 7; i++) {
      const x = 470 + i * 6, y = 378 - (i % 3) * 7;
      circ(c, x, y, 7, ['#e85a7a', '#ffd76a', '#ff8ab0', '#ffffff'][i % 4]);
      circ(c, x, y, 2.6, '#f2a03c');
    }
    for (let i = 0; i < 5; i++) leaf(c, 474 + i * 7, 384, 18, -2.4 + i * 0.5, '#57a866');
  }
  // crates of baguettes by the door
  c.fillStyle = '#9a6a44'; c.fillRect(120, 428, 62, 36);
  c.strokeStyle = '#6e4a2c'; c.lineWidth = 3; c.strokeRect(120, 428, 62, 36);
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate(134 + i * 13, 430); c.rotate(-0.22 + i * 0.13);
    ell(c, 0, -20, 7, 26, '#d89a4e'); c.restore();
  }
  // bunting across the lane
  c.beginPath(); c.moveTo(0, 168); c.quadraticCurveTo(300, 216, 600, 150);
  c.strokeStyle = 'rgba(90,58,38,0.7)'; c.lineWidth = 2.2; c.stroke();
  for (let i = 0; i < 13; i++) {
    const t = i / 12, x = t * 600;
    const y = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 216 + t * t * 150;
    poly(c, [[x - 11, y], [x + 11, y - 2], [x, y + 20]], ['#e85a7a', '#ffd76a', '#2a9a8a', '#ff8a5c'][i % 4]);
  }
}

/* ------------------------------------------------------------- observatory */
function pine(c, x, y, s, col) {
  poly(c, [[x - 4 * s, y], [x + 4 * s, y], [x + 3 * s, y - 22 * s], [x - 3 * s, y - 22 * s]], '#3a2c26');
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s, yy = y - (16 + i * 26) * s;
    poly(c, [[x - w, yy], [x + w, yy], [x, yy - 40 * s]], col);
  }
}
function observatory(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#0e1430'], [0.55, '#1d2a52'], [1, '#33477a']]);
  c.fillRect(0, 0, 600, 500);
  scatter(c, 130, 4, 4, 592, 300, 0.7, 1.8, 'rgba(235,242,255,0.85)', 13);
  scatter(c, 40, 4, 4, 592, 220, 1.6, 2.6, 'rgba(255,244,200,0.9)', 17);
  // milky way band
  c.save(); c.translate(300, 130); c.rotate(-0.42);
  const mw = grad(c, 0, -46, 0, 46, [[0, 'rgba(180,200,255,0)'], [0.5, 'rgba(180,200,255,0.20)'], [1, 'rgba(180,200,255,0)']]);
  c.fillStyle = mw; c.fillRect(-360, -46, 720, 92);
  c.restore();
  // moon — full, then crescent (moon)
  glow(c, 500, 88, 74, 'rgba(240,244,255,0.5)');
  circ(c, 500, 88, 30, '#f2f0dc');
  circ(c, 490, 78, 6, '#dcd8c2'); circ(c, 512, 98, 8, '#dcd8c2'); circ(c, 506, 72, 4.5, '#dcd8c2');
  if (alt) circ(c, 522, 80, 27, '#141c3c');
  // bright star — only on the right (star)
  if (alt) {
    glow(c, 150, 96, 42, 'rgba(255,240,180,0.85)');
    poly(c, [[150, 66], [156, 90], [180, 96], [156, 102], [150, 126], [144, 102], [120, 96], [144, 90]], '#ffeeb0');
    circ(c, 150, 96, 5, '#fff8dc');
  } else {
    circ(c, 150, 96, 2.4, 'rgba(235,242,255,0.8)');
  }
  // comet — short tail, then long tail (comet)
  const tail = alt ? 118 : 52;
  const cg = grad(c, 330, 118, 330 - tail, 118 + tail * 0.42,
    [[0, 'rgba(190,230,255,0.95)'], [1, 'rgba(190,230,255,0)']]);
  poly(c, [[330, 110], [330 - tail, 118 + tail * 0.42], [336, 128]], cg);
  glow(c, 332, 118, 26, 'rgba(200,235,255,0.9)');
  circ(c, 332, 118, 7, '#eef8ff');
  // ringed planet, small
  circ(c, 84, 196, 13, '#e8b87a');
  c.beginPath(); c.ellipse(84, 196, 26, 7, -0.35, 0, Math.PI * 2);
  c.strokeStyle = '#c8a878'; c.lineWidth = 3.4; c.stroke();
  // hills
  poly(c, [[0, 500], [0, 372], [140, 322], [300, 368], [430, 330], [600, 386], [600, 500]], '#1c2c46');
  poly(c, [[0, 500], [0, 428], [180, 392], [380, 430], [600, 404], [600, 500]], '#16243a');
  scatter(c, 50, 4, 400, 592, 92, 1, 2.4, 'rgba(140,190,160,0.35)', 19);
  // observatory building + dome, right
  c.fillStyle = '#3c4666'; c.fillRect(386, 286, 150, 128);
  c.fillStyle = '#323c58'; c.fillRect(386, 286, 150, 12);
  for (let i = 0; i < 5; i++) line(c, 386, 312 + i * 22, 536, 312 + i * 22, 'rgba(16,22,44,0.5)', 2.4);
  c.beginPath(); c.arc(461, 288, 76, Math.PI, 0); c.closePath();
  c.fillStyle = grad(c, 386, 212, 536, 288, [[0, '#8aa4c8'], [1, '#5a7098']]); c.fill();
  c.beginPath(); c.arc(461, 288, 76, Math.PI, 0);
  c.strokeStyle = 'rgba(220,235,255,0.5)'; c.lineWidth = 2.4; c.stroke();
  poly(c, [[438, 216], [462, 212], [470, 288], [446, 288]], '#141c30'); // dome slit
  // dome flag — teal, then coral (flag2)
  line(c, 461, 212, 461, 158, '#c8d4e8', 3.4);
  poly(c, [[461, 158], [461, 176], [493, 167]], alt ? '#ff7a5c' : '#2a9a8a');
  // dome window — lit, then dark (domewindow)
  if (!alt) glow(c, 452, 268, 30, 'rgba(255,214,120,0.8)');
  c.fillStyle = alt ? '#232e4c' : '#ffd76a'; rr(c, 440, 254, 24, 28, 9); c.fill();
  c.strokeStyle = '#141c30'; c.lineWidth = 3; c.stroke();
  line(c, 452, 254, 452, 282, '#141c30', 2.2);
  // door + side windows
  c.fillStyle = '#5a4232'; rr(c, 446, 352, 34, 62, 12); c.fill();
  circ(c, 472, 384, 3.6, '#f2c94c');
  for (const x of [402, 498]) {
    c.fillStyle = '#ffd76a'; rr(c, x, 322, 22, 28, 4); c.fill();
    c.strokeStyle = '#141c30'; c.lineWidth = 2.6; c.stroke();
  }
  // brass telescope on the terrace — angle changes (telescope)
  ell(c, 330, 414, 96, 14, '#22355a');
  const ang = alt ? -0.98 : -0.55;
  const tx = 330, ty = 322;
  line(c, tx, ty + 18, tx - 42, ty + 92, '#8a6a3c', 6);
  line(c, tx, ty + 18, tx + 44, ty + 92, '#8a6a3c', 6);
  line(c, tx, ty + 18, tx + 2, ty + 96, '#75582e', 6);
  c.save(); c.translate(tx, ty); c.rotate(ang);
  const tg = grad(c, 0, -15, 0, 15, [[0, '#e8c97a'], [0.5, '#b08a3c'], [1, '#8a6526']]);
  c.fillStyle = tg; rr(c, -58, -15, 128, 30, 13); c.fill();
  c.fillStyle = '#6e4f1e'; rr(c, 52, -18, 20, 36, 6); c.fill();
  c.fillStyle = '#bfe0f2'; ell(c, 72, 0, 5, 14, '#bfe0f2');
  c.fillStyle = '#5a4232'; rr(c, -76, -8, 20, 16, 5); c.fill();
  circ(c, -6, 22, 9, '#8a6526'); circ(c, 30, -20, 7, '#8a6526');
  c.restore();
  circ(c, tx, ty + 16, 11, '#6e4f1e');
  // star chart easel + stool
  poly(c, [[196, 356], [252, 356], [258, 414], [190, 414]], '#e8e0c8');
  scatter(c, 22, 200, 362, 48, 44, 1, 2.2, '#33477a', 23);
  line(c, 206, 398, 224, 378, 'rgba(51,71,122,0.7)', 1.8);
  line(c, 224, 378, 242, 388, 'rgba(51,71,122,0.7)', 1.8);
  line(c, 200, 414, 192, 442, '#5a4232', 4); line(c, 248, 414, 256, 442, '#5a4232', 4);
  ell(c, 286, 424, 20, 7, '#7a4a34'); line(c, 272, 428, 268, 448, '#5a4232', 4);
  line(c, 300, 428, 304, 448, '#5a4232', 4);
  // owl on a branch — present, then gone (owl)
  pine(c, 62, 452, 1.15, '#1e3a34');
  line(c, 62, 356, 128, 338, '#3a2c26', 7);
  if (!alt) {
    ell(c, 96, 322, 17, 21, '#8a6a4e');
    circ(c, 96, 302, 14, '#9a7a58');
    poly(c, [[84, 294], [86, 282], [94, 290]], '#8a6a4e');
    poly(c, [[108, 294], [106, 282], [98, 290]], '#8a6a4e');
    circ(c, 90, 302, 6, '#f4e6c8'); circ(c, 102, 302, 6, '#f4e6c8');
    circ(c, 90, 302, 3, '#1c1c2c'); circ(c, 102, 302, 3, '#1c1c2c');
    poly(c, [[92, 310], [100, 310], [96, 316]], '#f2a03c');
    ell(c, 80, 326, 7, 14, '#75563e', 0.3); ell(c, 112, 326, 7, 14, '#75563e', -0.3);
    line(c, 88, 342, 88, 348, '#f2a03c', 3); line(c, 104, 342, 104, 348, '#f2a03c', 3);
  }
  pine(c, 150, 470, 0.9, '#24443c'); pine(c, 560, 462, 1.0, '#1e3a34');
  pine(c, 24, 478, 0.8, '#24443c');
  // winding path with lanterns — one goes out (lanternpath)
  c.beginPath(); c.moveTo(120, 500); c.quadraticCurveTo(240, 446, 330, 438);
  c.quadraticCurveTo(420, 432, 458, 416);
  c.strokeStyle = 'rgba(200,190,160,0.35)'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke();
  for (const [x, y, dark] of [[132, 472, false], [196, 438, alt], [268, 452, false], [404, 440, false]]) {
    line(c, x, y + 16, x, y - 12, '#2c241c', 4.4);
    if (!dark) glow(c, x, y - 18, 30, 'rgba(255,205,110,0.8)');
    c.fillStyle = dark ? '#3c4666' : '#ffd76a'; rr(c, x - 8, y - 28, 16, 20, 4); c.fill();
    c.strokeStyle = '#2c241c'; c.lineWidth = 2.6; c.stroke();
  }
  // fireflies
  scatter(c, 26, 20, 360, 560, 120, 1.2, 2.4, 'rgba(255,240,160,0.8)', 29);
}

/* ----------------------------------------------------------------- library */
function shelf(c, x, y, w, rows, alt, special) {
  c.fillStyle = '#5a3a26'; c.fillRect(x, y, w, rows * 62 + 12);
  const cols = ['#a83a3a', '#2a6e8a', '#c8922e', '#3f7a4e', '#6e4a8a', '#b45a3c', '#2a8a7a', '#8a3a5e'];
  let marked = false;
  for (let r = 0; r < rows; r++) {
    const sy = y + 8 + r * 62;
    let bx = x + 8;
    let i = 0;
    while (bx < x + w - 20) {
      const bw = 13 + ((r * 7 + i * 5) % 9);
      const bh = 40 + ((r * 3 + i * 7) % 11);
      let col = cols[(r * 3 + i) % cols.length];
      // the marked book (book): red on the left, green on the right
      if (special && !marked && r === 0 && bx > 176 && bx < 214) {
        col = alt ? '#2f9a4e' : '#d83a3a'; marked = true;
      }
      c.fillStyle = col; rr(c, bx, sy + 52 - bh, bw, bh, 2); c.fill();
      c.fillStyle = 'rgba(255,240,200,0.75)';
      c.fillRect(bx + 2, sy + 58 - bh, bw - 4, 3);
      c.fillRect(bx + 2, sy + 46, bw - 4, 3);
      bx += bw + 3; i++;
    }
    c.fillStyle = '#6e4a30'; c.fillRect(x + 2, sy + 52, w - 4, 8);
  }
}
function library(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#3a2c3e'], [1, '#2c2132']]);
  c.fillRect(0, 0, 600, 500);
  // tall arched window, right — moon moves (windowmoon)
  c.fillStyle = '#241a2c'; rr(c, 492, 36, 96, 196, 44); c.fill();
  c.save(); rr(c, 498, 42, 84, 184, 40); c.clip();
  c.fillStyle = grad(c, 0, 42, 0, 226, [[0, '#16204a'], [1, '#33477a']]);
  c.fillRect(498, 42, 84, 184);
  scatter(c, 34, 502, 48, 76, 150, 0.8, 1.8, 'rgba(235,242,255,0.9)', 31);
  const mx = alt ? 562 : 540, my = alt ? 128 : 104;
  glow(c, mx, my, 40, 'rgba(240,244,255,0.55)');
  circ(c, mx, my, 17, '#f2f0dc'); circ(c, mx - 6, my - 4, 4, '#dcd8c2');
  poly(c, [[498, 226], [498, 196], [540, 178], [582, 202], [582, 226]], '#1c2c46');
  c.restore();
  line(c, 540, 42, 540, 226, '#241a2c', 5); line(c, 498, 134, 582, 134, '#241a2c', 5);
  // bookshelves across the back wall
  shelf(c, 24, 128, 196, 4, alt, true);
  shelf(c, 232, 128, 196, 4, alt, false);
  // ladder — slides right (ladder)
  const lx = alt ? 448 : 420;
  line(c, lx - 20, 396, lx - 6, 150, '#8a5a34', 7);
  line(c, lx + 22, 396, lx + 36, 150, '#8a5a34', 7);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    line(c, lx - 18 + t * 13, 372 - t * 210, lx + 24 + t * 13, 372 - t * 210, '#a87240', 5.4);
  }
  // wall clock — hands jump an hour (clock)
  circ(c, 300, 86, 42, '#5a3a26'); circ(c, 300, 86, 36, '#f4e9d2');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 300 + Math.cos(a) * 29, 86 + Math.sin(a) * 29,
      300 + Math.cos(a) * 34, 86 + Math.sin(a) * 34, '#5a3a26', i % 3 ? 2 : 3.6);
  }
  const hourA = (alt ? 11 : 10) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = 2 / 12 * Math.PI * 2 - Math.PI / 2;
  line(c, 300, 86, 300 + Math.cos(hourA) * 19, 86 + Math.sin(hourA) * 19, '#33241a', 5);
  line(c, 300, 86, 300 + Math.cos(minA) * 27, 86 + Math.sin(minA) * 27, '#33241a', 3.4);
  circ(c, 300, 86, 4, '#b45a3c');
  // candle sconce, left — one flame goes out (candle)
  line(c, 60, 196, 60, 168, '#8a6526', 4); line(c, 108, 196, 108, 168, '#8a6526', 4);
  c.fillStyle = '#6e4f1e'; rr(c, 44, 194, 80, 9, 4); c.fill();
  for (const [x, dark] of [[60, false], [108, alt]]) {
    c.fillStyle = '#f4e9d2'; rr(c, x - 6, 150, 12, 26, 3); c.fill();
    if (!dark) {
      glow(c, x, 140, 30, 'rgba(255,205,110,0.85)');
      ell(c, x, 140, 5.5, 10, '#ffb52e'); ell(c, x, 143, 2.8, 5.5, '#fff0bc');
    } else {
      c.beginPath(); c.moveTo(x, 148); c.quadraticCurveTo(x + 7, 136, x + 2, 126);
      c.strokeStyle = 'rgba(200,200,215,0.65)'; c.lineWidth = 2.4; c.stroke();
    }
  }
  // floor + rug
  c.fillStyle = '#4a3428'; c.fillRect(0, 396, 600, 104);
  for (let i = 0; i < 10; i++) line(c, i * 64, 396, i * 64 - 26, 500, 'rgba(0,0,0,0.3)', 3);
  ell(c, 300, 462, 196, 36, '#7a2e3e'); ell(c, 300, 462, 172, 29, '#8f3a4a');
  ell(c, 300, 462, 140, 22, '#7a2e3e');
  scatter(c, 40, 150, 438, 300, 44, 1.4, 2.6, 'rgba(242,201,76,0.55)', 37);
  // globe on a stand — continents turn (globe)
  line(c, 120, 442, 120, 382, '#5a3a26', 8);
  poly(c, [[88, 452], [152, 452], [138, 440], [102, 440]], '#5a3a26');
  c.save(); circ(c, 120, 330, 46, null); c.clip();
  circ(c, 120, 330, 46, '#3a7ab8');
  const shift = alt ? 34 : 0;
  ell(c, 96 + shift, 310, 26, 17, '#57a866', 0.4);
  ell(c, 140 + shift, 348, 22, 15, '#46a05c', -0.3);
  ell(c, 88 + shift, 356, 15, 11, '#c8b06a', 0.2);
  ell(c, 148 + shift, 304, 14, 10, '#57a866', 0.1);
  c.restore();
  c.beginPath(); c.arc(120, 330, 46, 0, Math.PI * 2);
  c.strokeStyle = '#8a6526'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(120, 330, 54, Math.PI * 0.72, Math.PI * 1.78);
  c.strokeStyle = '#b08a3c'; c.lineWidth = 4.4; c.stroke();
  // armchair + side table with teapot — steam vanishes (teapot)
  ell(c, 452, 452, 58, 12, 'rgba(0,0,0,0.35)');
  c.fillStyle = '#6e3a4e'; rr(c, 404, 330, 96, 104, 20); c.fill();
  c.fillStyle = '#7f4660'; rr(c, 418, 344, 68, 76, 16); c.fill();
  c.fillStyle = '#5e3044'; rr(c, 392, 384, 34, 58, 14); c.fill(); rr(c, 478, 384, 34, 58, 14); c.fill();
  c.fillStyle = '#8f5470'; rr(c, 422, 398, 60, 34, 10); c.fill();
  c.fillStyle = '#e8c97a'; rr(c, 434, 356, 36, 36, 8); c.fill();   // cushion
  // open book on the chair
  poly(c, [[430, 420], [452, 412], [452, 434], [430, 440]], '#f4e9d2');
  poly(c, [[474, 420], [452, 412], [452, 434], [474, 440]], '#eaddc0');
  line(c, 452, 412, 452, 434, '#c8b294', 2.4);
  // table (drawn over chair edge, teapot at the marked spot)
  ell(c, 452, 404, 40, 9, '#5a3a26');
  line(c, 452, 410, 452, 452, '#4a2e1e', 7);
  ell(c, 438, 386, 21, 16, '#2a8a7a');
  poly(c, [[420, 382], [404, 370], [400, 380], [418, 394]], '#237a6a');
  c.beginPath(); c.arc(462, 384, 11, -1.2, 1.2); c.strokeStyle = '#237a6a'; c.lineWidth = 5; c.stroke();
  ell(c, 438, 371, 12, 5, '#35a08e'); circ(c, 438, 366, 4.5, '#f2c94c');
  circ(c, 474, 394, 8, '#f4e9d2'); ell(c, 474, 392, 6, 3, '#b45a3c');
  if (!alt) {
    for (const dx of [-7, 3]) {
      c.beginPath(); c.moveTo(438 + dx, 358);
      c.quadraticCurveTo(438 + dx + 8, 344, 438 + dx, 330);
      c.strokeStyle = 'rgba(240,240,250,0.85)'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke();
    }
  }
  // fireplace, far right — fire burns lower (fire)
  c.fillStyle = '#6e4a42'; c.fillRect(486, 252, 104, 172);
  for (let r = 0; r < 6; r++) line(c, 486, 280 + r * 26, 590, 280 + r * 26, 'rgba(40,24,20,0.55)', 2.6);
  c.fillStyle = '#8a5a4e'; c.fillRect(478, 240, 120, 16);
  c.fillStyle = '#241a16'; rr(c, 502, 292, 72, 104, 30); c.fill();
  ell(c, 538, 388, 30, 9, '#4a2e1e');
  line(c, 512, 390, 560, 378, '#5a3a26', 9); line(c, 562, 390, 516, 376, '#4a2e1e', 9);
  const fh = alt ? 30 : 62;
  glow(c, 538, 352, alt ? 44 : 72, 'rgba(255,150,60,0.65)');
  for (const [dx, s, col] of [[0, 1, '#ff8a3c'], [-16, 0.7, '#ffb52e'], [16, 0.75, '#ff7a2e'], [0, 0.55, '#ffe29a']]) {
    c.beginPath();
    c.moveTo(538 + dx - 15 * s, 386);
    c.quadraticCurveTo(538 + dx - 16 * s, 386 - fh * s * 0.6, 538 + dx, 386 - fh * s);
    c.quadraticCurveTo(538 + dx + 16 * s, 386 - fh * s * 0.6, 538 + dx + 15 * s, 386);
    c.closePath(); c.fillStyle = col; c.fill();
  }
  // mantel treasures
  circ(c, 506, 228, 11, '#2a8a7a'); ell(c, 506, 212, 8, 12, '#57a866');
  c.fillStyle = '#a83a3a'; c.fillRect(548, 222, 10, 18);
  c.fillStyle = '#2a6e8a'; c.fillRect(560, 218, 10, 22);
  // rug cat — ginger, then grey (cat2)
  cat(c, 330, 442, 1.05, alt ? '#8a8f9e' : '#e08a3c', '#33241a');
  // stacked books + spectacles, floor left of rug
  c.fillStyle = '#2a6e8a'; rr(c, 196, 446, 58, 15, 3); c.fill();
  c.fillStyle = '#a83a3a'; rr(c, 202, 432, 48, 15, 3); c.fill();
  c.fillStyle = '#c8922e'; rr(c, 210, 419, 38, 14, 3); c.fill();
  c.beginPath(); c.arc(238, 412, 8, 0, Math.PI * 2); c.strokeStyle = '#e8c97a'; c.lineWidth = 2.2; c.stroke();
  c.beginPath(); c.arc(256, 412, 8, 0, Math.PI * 2); c.stroke();
  line(c, 246, 412, 248, 412, '#e8c97a', 2.2);
}

export const PAINTERS = { harbor, greenhouse, bakery, observatory, library };

export function paintScene(c, levelId, alt) {
  const fn = PAINTERS[levelId] || harbor;
  c.save();
  c.beginPath(); c.rect(0, 0, 600, 500); c.clip();
  fn(c, alt);
  // gentle vignette so both plates feel like printed atlas pages
  const v = c.createRadialGradient(300, 250, 240, 300, 250, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,12,28,0.20)');
  c.fillStyle = v; c.fillRect(0, 0, 600, 500);
  c.restore();
}
