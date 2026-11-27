// ===================== SILENT RIVER · PART 2 · "Run Away From the Noise" =====================
const Ls = i => LINES[i][0], Le = i => LINES[i][1];
function wt(li, word) { const w = WORDS.find(w => w.line === li && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(word)); return w ? w.s : Ls(li); }
const hh = (t, a = 4) => shake(t * .35, a, 1, 2);
const FEAR = (look = [0, 0], extra = {}) => Object.assign({ eyes: 'wide', browUp: 1, browAng: -.25, mouth: 'flat', look }, extra);
const shoulderPt = (R, k = 'F') => R.arms[k][0];
const HORN = wt(7, 'horn');
const CARD = Le(21) + 1.45;                 // twist image held, then the A/B/C card
const END = CARD + 5.7;
// shot boundaries (absolute seconds)
const T = {
  h2: 2.2, b2: Le(2) + .27, lab: 7.4, stilts: 10.3, slit: 12.7, clamp: 15.2, squeak: 17.45, snap: 18.95, ladder: 20.0,
  horn: 20.95, dockwalk: 23.3, dockend: 25.45, under: 27.7, boat: 29.25, watch: 31.25, backwin: 32.75, drop: 35.2, wide2: 37.2,
  edge: 39.0, map: 40.6, trail: 42.4, vine: 45.3, freeze: 47.6, far: 50.55, creek: 52.85, onward: 54.85, hat: 56.5, rai: 59.55,
  rapids: 61.4, relax: 63.95, down: 66.6, stiff: 68.75, final: 71.0, card: CARD,
};
window.CAP_OFF = [[CARD, 999]];
window.EMPH = ['surrounded', 'louder', 'other', 'seven', 'quiet', 'outside', 'clamps', 'almost', 'horn', 'end', 'swim', 'sink', 'without', 'back', 'window', 'quiet', 'only', 'two', 'sound', 'far', 'slow', 'listen', 'twice', 'hear', 'six', 'monkey', 'isnt', "isn't", 'rapids', 'roar', 'every', 'problem', "couldn't", 'coming', 'either', 'boat', 'home'];

// ---------- shared pieces ----------
// seven quiet ones drifting in slow loops around the stilts (station world coords)
const LOOPS = [[175, 960, 40, 1.1], [255, 990, 46, 0], [330, 955, 38, 2.2], [420, 1000, 44, 3.1], [470, 945, 30, 4.0], [120, 1010, 36, 5.2], [520, 985, 40, 1.7]];
function loopPos(i, t, w = .35) { const [cx, cy, r, ph] = LOOPS[i]; const a = t * w * (i % 2 ? 1 : -1) + ph; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .25, -Math.sin(a) * (i % 2 ? 1 : -1)]; }
function sevenAtHut(ctx, t, o = {}) {
  const list = [];
  for (let i = 0; i < 7; i++) { const [x, y, vx] = loopPos(i, t); list.push({ i, x, y, f: vx >= 0 ? 1 : -1 }); }
  list.sort((a, b) => a.y - b.y).forEach(q => {
    const s = 118 + (q.y - 940) * .5;
    let x = q.x, y = q.y, f = q.f, tilt, turn;
    if (o.snap != null && t > o.snap) { f = q.x < 470 ? 1 : -1; tilt = -.25; turn = 0; }      // all heads snap toward the window
    if (o.ladder && q.i === 4 && t > o.ladder) { const k = clamp((t - o.ladder) / 1); x = lerp(q.x, ST.ladderBot[0] - 10, ease(k)); y = lerp(q.y, ST.ladderBot[1] + 6, ease(k)); f = 1; tilt = -.35; }
    quiet(ctx, { x, y, s, flip: f, t, ph: q.i * 1.3, id: q.i, dist: (o.snap != null && t > o.snap) ? null : t * .35 * LOOPS[q.i][2] / 50, reach: .55, tilt, turn, shadowCol: 'rgba(0,0,0,.35)' });
  });
}
function dawnGrade(ctx, a = .25) { overlay(ctx, '#2a2050', a, 'multiply'); }
function heroDark(ctx) { overlay(ctx, '#140c08', .18, 'multiply'); }

const SHOTS = [];
// ===== b1 · HOOK · flash-forward to the rapids (no HUD) =====
function hookScene(ctx, t, lt, cam, o = {}) {
  rapids(ctx, t, cam, {
    mid: c => {
      // the walker: a step behind Caio, swaying, arms at its sides (hand rises only in the final image)
      const wx = o.walkerX || 680, wy = RP.ground - 80;
      const R = quiet(c, { x: wx, y: wy, s: o.ws || 640, flip: -1, t, ph: .7, id: 3, reach: 0, tilt: .38, lean: .16, turn: .45,
        hands: o.hands ? o.hands() : null, claw: { F: o.hands ? 1 : .3, B: .2 }, clawScale: o.hands ? { F: 1.7 } : null });
      if (o.walkerR) o.walkerR(R);
      // Caio kneeling at the edge, facing the water (the camera), filling a bottle
      const cx = 470, cy = RP.ground + 30;
      const bx = cx + 40, by = cy + 30;
      const C = person(c, { kind: 'caio', x: cx, y: cy, s: 560, crouch: 1.15, lean: .25, feet: { F: [.16, 0], B: [-.14, .02] },
        hands: { F: { w: [bx + 18, by - 20] }, B: { w: [bx - 14, by - 16] } },
        face: { turn: 0, eyes: o.caioEyes || 'normal', look: [0, 1], mouth: o.caioMouth || 'smile' } });
      bottle(c, bx, by + 6, 560, .5);
      if (o.caioR) o.caioR(C);
    },
  });
  overlay(ctx, '#ff7a3a', .08, 'soft-light');
}
SHOTS.push({ start: 0, end: T.h2, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 3);
  const cam = { x: 600 + h[0] - lt * 8, y: 780 + h[1], z: .95 + lt * .03 };
  hookScene(ctx, t, lt, cam);
} });
SHOTS.push({ start: T.h2, end: T.b2, tr: 'cut', draw(ctx, lt, t) {
  // pushing in: the walker's dead eyes, right over Caio, who has no idea
  const h = hh(t, 3);
  const cam = { x: 640 + h[0], y: 640 + h[1] + lt * 6, z: 1.55 + lt * .06 };
  hookScene(ctx, t, lt, cam);
  overlay(ctx, '#000', .12, 'multiply');
} });
// ===== b2 · 06:29 at the station =====
SHOTS.push({ start: T.b2, end: T.lab, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 470 + h[0] + lt * 6, y: 820 + h[1], z: 1.3 + lt * .015 };
  station(ctx, t, cam, { hut: { gapGlow: .7 }, front: c => sevenAtHut(c, t), beforeBank: c => { riverBoat(c, 820, ST.hor + 14, .1, t, { lit: true, glow: .6 }); } });
  dawnGrade(ctx);
  const b = proj(cam, 830, ST.hor + 8);
  chip(ctx, 'BOAT 06:30', b[0] + 40, b[1] - 80, { a: clamp((lt - .5) / .3), size: 30, style: 'amber', align: 'right' });
  tagLine(ctx, b[0] - 10, b[1] - 58, b[0], b[1] - 8, clamp((lt - .5) / .3), '#f2a531');
  const g = proj(cam, 330, 900);
  chip(ctx, 'OUTSIDE 7', g[0], g[1] - 260, { a: clamp((lt - 1.1) / .3), style: 'red', size: 36, align: 'center' });
} });
// inside the lab: everyone hiding; Bia's notebook says 06:29; Pipoca at the gap
const LAB = { floor: 1240, winX: 700 };
function labScene(ctx, t, lt, cam, o = {}) {
  labInterior(ctx, t, cam, { winX: LAB.winX, backOpen: o.backOpen || 0, through: o.through });
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.translate(0, LAB.floor - 1150); // floor offset
  ctx.restore();
}
function labCast(ctx, t, lt, o = {}) {
  const fl = LAB.floor;
  // Rai by the back window, Caio in the middle, Bia under the window
  person(ctx, { kind: 'rai', x: o.raiX || 210, y: fl, s: 470, crouch: .9, sweat: .8, hipDx: Math.sin(t * 37) * .004, lean: .15, flip: o.raiFlip || 1, feet: { F: [.12, 0], B: [-.1, 0] }, hands: o.raiHands || { F: [.2, -.12], B: [.12, -.08] }, face: FEAR([.6, 0], { mouth: 'flat' }) });
  person(ctx, { kind: 'caio', x: o.caioX || 420, y: fl, s: 460, crouch: .95, hipDx: Math.sin(t * 41) * .004, lean: .2, feet: { F: [.12, 0], B: [-.1, 0] }, hands: { F: [.18, -.14], B: [.1, -.1] }, face: FEAR([.7, -.2], { mouth: 'o' }), sweat: 1 });
}
SHOTS.push({ start: T.lab, end: T.stilts, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2.5);
  const cam = { x: 560 + h[0] + lt * 10, y: 930 + h[1], z: 1.0 + lt * .02 };
  labInterior(ctx, t, cam, { winX: LAB.winX });
  applyCam(ctx, cam, 1);
  const pm = kf(lt, [[2.2, 0], [2.85, .45]]);
  pipoca(ctx, { x: 770, y: 980, s: 200, t, mouth: pm, look: [1, 0], peer: .6 });
  labCast(ctx, t, lt);
  const B = person(ctx, { kind: 'bia', x: 600, y: LAB.floor, s: 520, crouch: 1.1, lean: .12, feet: { F: [.2, 0], B: [-.08, 0] }, hands: { F: [.26, -.14], B: [.18, -.1] }, face: FEAR([.8, -.4]), sweat: .8 });
  const kn = B.legs.F[1];
  notebook(ctx, kn[0] + 10, kn[1] - 20, 520, -.15);
  heroDark(ctx);
  const hp = proj(cam, B.head[0], B.head[1] - 120);
  nameTag(ctx, 'BIA', 'ECOLOGIST · 41', 420, 500, clamp((lt - .6) / .35), '#86a982', hp[0], hp[1]);
  const np = proj(cam, kn[0] + 10, kn[1] - 20);
} });
// low angle under the stilts: grey legs and hands drifting past, close
SHOTS.push({ start: T.stilts, end: T.slit, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 3);
  const cam = { x: 540 + h[0] - lt * 18, y: 960 + h[1], z: 1.0 };
  applyCam(ctx, cam, .1); grad(ctx, SKY.dawn, -400, 1250);
  applyCam(ctx, cam, .3); jungleBand(ctx, 1000, 150, '#1f2235', 5); riverWater(ctx, 1150, t);
  applyCam(ctx, cam, .7);
  // hut floor overhead + stilts receding
  ctx.fillStyle = '#3a281a'; ctx.fillRect(-600, -200, 2400, 380); line(ctx, -600, 180, 1800, 180, 8);
  for (const [x, w] of [[80, 50], [470, 50], [860, 50]]) { rrect(ctx, x - w / 2, 170, w, 1150, 6); fillStroke(ctx, '#4b3424', 6); }
  ctx.fillStyle = '#2e281e'; ctx.fillRect(-600, 1300, 2400, 1000);
  for (let i = 0; i < 3; i++) quiet(ctx, { x: 220 + i * 330 + Math.sin(t * .4 + i) * 40, y: 1310, s: 420, flip: i % 2 ? 1 : -1, t, ph: i * 2, id: i + 2, dist: t * .3, reach: .6 });
  applyCam(ctx, cam, 1);
  // the nearest one, cropped and huge, crossing the frame
  const nx = kf(lt, [[0, 1250], [2.4, 640]], x => x);
  quiet(ctx, { x: nx, y: 2350, s: 1700, flip: -1, t, ph: 1, id: 0, dist: (1250 - nx) / 1700, reach: .75, tilt: .4 });
  dawnGrade(ctx, .3);
  chip(ctx, 'OUTSIDE 7', 540, 470, { style: 'red', size: 40, align: 'center', a: clamp((lt - .2) / .3) });
} });
// through the gap in the shutter, looking down at them drifting below
function belowView(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3b3326'; ctx.fillRect(-600, -600, 2400, 3200);
  const r = rng(3); ctx.fillStyle = '#2f2a20'; for (let i = 0; i < 30; i++) { ellipse(ctx, r() * 1200 - 60, r() * 2000, 40 + r() * 40, 14); ctx.fill(); }
  // ladder foot at right
  for (const off of [-40, 40]) line(ctx, 760 + off, 300, 790 + off, 1500, 16, '#5a3e28');
  for (let i = 0; i < 6; i++) line(ctx, 720 + i * 6, 420 + i * 200, 830 + i * 6, 420 + i * 200, 12, '#5a3e28');
  const list = [[300, 900, 0], [500, 760, 1], [180, 1220, 2], [620, 1100, 3], [380, 1450, 5], [90, 700, 6]];
  list.forEach(([x, y, i]) => {
    const sw = Math.sin(t * .5 + i) * 50;
    const up = o.snap != null && t > o.snap;
    quiet(ctx, { x: x + (up ? 0 : sw), y, s: 520, flip: (Math.cos(t * .5 + i) > 0) ? 1 : -1, t, ph: i, id: i, dist: up ? null : t * .3, reach: up ? .4 : .55, tilt: up ? -.35 : .35, turn: up ? 0 : .35 });
  });
  if (o.extra) o.extra(ctx);
}
SHOTS.push({ start: T.slit, end: T.clamp, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 480 + h[0], y: 1050 + h[1] + lt * 10, z: .95 + lt * .02 };
  slitView(ctx, t, c => { belowView(c, t, cam); dawnGrade(c, .35); }, { cx: 520, w: 380 });
} });
// the clamp: Bia's own hand closes over Pipoca's mouth
function clampScene(ctx, t, lt, cam, cover, mouthOpen, o = {}) {
  labInterior(ctx, t, cam, { winX: LAB.winX });
  applyCam(ctx, cam, 1);
  const P = pipoca(ctx, { x: 770, y: 980, s: 200, t, mouth: mouthOpen, look: [1, 0], peer: .6, wide: o.wideP });
  // Bia sits under the window; her front arm reaches up to Pipoca
  const rest = [690, 1050];
  const tgt = [lerp(rest[0], P.mouth[0] - 4, cover), lerp(rest[1], P.mouth[1], cover)];
  person(ctx, { kind: 'bia', x: 600, y: LAB.floor, s: 520, crouch: 1.1, lean: .12, armLen: 1.12, feet: { F: [.2, 0], B: [-.08, 0] },
    hands: { F: { w: tgt, elbowUp: 0 }, B: [.18, -.1] }, palm: { F: cover > .6 ? 1 : 0 }, face: FEAR([.8, -.5], { mouth: o.biaMouth || 'flat' }), sweat: 1 });
  return P;
}
SHOTS.push({ start: T.clamp, end: T.squeak, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 3);
  const cam = { x: 690 + h[0], y: 930 + h[1], z: 1.55 + lt * .05 };
  const mo = kf(lt, [[0, .4], [.55, .85]]);
  const cover = kf(lt, [[.35, 0], [.75, 1]]);
  clampScene(ctx, t, lt, cam, cover, cover > .9 ? .2 : mo);
  heroDark(ctx);
  const pp = proj(cam, 790, 860);
  nameTag(ctx, 'PIPOCA', 'CAPUCHIN', 760, 470, clamp((lt - .95) / .35), '#d8312b', pp[0], pp[1]);
} });
SHOTS.push({ start: T.squeak, end: T.snap, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 4);
  const cam = { x: 760 + h[0], y: 880 + h[1], z: 2.7 + lt * .08 };
  const P = clampScene(ctx, t, lt, cam, 1, .2, { wideP: true, biaMouth: lt > .9 ? 'o' : 'flat' });
  heroDark(ctx);
  // the tiny squeak escaping between the fingers
  const sq = wt(6, 'almost') + .35 - T.squeak;
  const m = proj(cam, P.mouth[0] + 30, P.mouth[1] - 10);
  if (lt > sq) rings(ctx, m[0], m[1], 140, clamp((lt - sq) / .9), '#fff3b0', 2, 7);
} });
SHOTS.push({ start: T.snap, end: T.ladder, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 4 + (lt > .2 ? 4 : 0));
  const cam = { x: 480 + h[0], y: 1050 + h[1], z: lt < .2 ? 1.0 : 1.3 + (lt - .2) * .05 };
  slitView(ctx, t, c => { belowView(c, t, cam, { snap: T.snap + .2 }); dawnGrade(c, .15); }, { cx: 520, w: 480 });
} });
SHOTS.push({ start: T.ladder, end: T.horn, tr: 'cut', draw(ctx, lt, t) {
  // the nearest one at the foot of the ladder, foot on the bottom rung, staring up: fills the frame
  const h = hh(t, 5);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 + lt * .06 };
  slitView(ctx, t, c => {
    applyCam(c, cam, 1);
    c.fillStyle = '#3b3326'; c.fillRect(-600, -600, 2400, 3200);
    for (const off of [-150, 150]) line(c, 560 + off, -200, 600 + off, 2200, 34, '#5a3e28');
    for (let i = 0; i < 4; i++) line(c, 400, 200 + i * 520, 760, 200 + i * 520, 26, '#5a3e28');
    const up = kf(lt, [[.1, 0], [.6, 1]]);
    quiet(c, { x: 560, y: 1980 - up * 30, s: 1500, flip: 1, t, ph: 2, id: 4, reach: .9, tilt: -.3, turn: 0, lean: -.1, feet: { F: [.1, -.12 * up], B: [-.06, 0] },
      hands: { F: { w: [700, 1020] }, B: { w: [420, 1180] } }, claw: { F: .6, B: .5 } });
    dawnGrade(c, .3);
  }, { cx: 540, w: 560 });
  chip(ctx, '3 m', 540, 470, { style: 'red', size: 46, align: 'center', a: clamp((lt - .3) / .25) });
} });
// ===== b3 · 06:30 · the horn =====
function dockWalkerX(i, t) { return ST.dockX1 - 40 + 130 * (t - (24.3 + i * .5)); }
function dockScene(ctx, t, cam, o = {}) {
  station(ctx, t, cam, {
    hut: { gapGlow: .5 },
    beforeBank: c => {
      // the boat rounding the bend, then backing away
      const bx = o.boatX != null ? o.boatX : 1010, bs = o.boatS || .12;
      riverBoat(c, bx, ST.hor + 18 + (bs - .12) * 200, bs, t, { lit: true, glow: .5, crew: bs > .3 });
      if (o.hornP != null) rings(c, bx - 10, ST.hor - 10, 360, o.hornP, RED, 4, 14);
      if (o.wake) { c.save(); c.globalAlpha = .7; for (let i = 0; i < 6; i++) { const k = (t * .8 + i / 6) % 1; c.beginPath(); c.ellipse(bx - 80 - k * 260, ST.hor + 40 + k * 40, 40 + k * 120, 8 + k * 14, 0, 0, TAU); c.lineWidth = 4; c.strokeStyle = `rgba(230,230,240,${1 - k})`; c.stroke(); } c.restore(); }
      (o.ripples || []).forEach(([x, y, p]) => ripple(c, x, y, p, 70));
    },
    front: c => { if (o.cast) o.cast(c); },
  });
}
// all seven, turning from the hut and filing out along the dock toward the horn
function toDock(ctx, t) {
  const list = [];
  for (let i = 0; i < 7; i++) {
    const [lx, ly] = loopPos(i, T.horn);
    const k = clamp((t - HORN - .25 - i * .12) / 2.6);
    // first to the dock root, then along the planks (one behind another)
    const qx = ST.dockX0 + 30 - i * 46, qy = ST.dockY - 6;
    let x = lerp(lx, qx, ease(k)), y = lerp(ly, qy, ease(k));
    if (i === 4) { const off = clamp((t - HORN) / .5); x = lerp(ST.ladderBot[0] - 10, qx, ease(k)); y = lerp(ST.ladderBot[1] + 6, qy, ease(k)) - (1 - off) * 6; }
    const dx = Math.abs(qx - lx);
    list.push({ i, x, y, f: k > 0 ? 1 : (i % 2 ? 1 : -1), dist: k * dx / 120 });
  }
  list.sort((a, b) => a.y - b.y).forEach(q => quiet(ctx, { x: q.x, y: q.y, s: 118 + (q.y - 940) * .5, flip: q.f, t, ph: q.i * 1.3, id: q.i, dist: q.dist, reach: .5, tilt: q.dist > 0 ? .1 : -.25, turn: .4 }));
}
SHOTS.push({ start: T.horn, end: T.dockwalk, tr: 'cut', draw(ctx, lt, t) {
  const hp = clamp((t - HORN) / 1.6);
  const h = hh(t, 2 + (t > HORN && t < HORN + 1.2 ? 9 : 0));
  const cam = { x: 600 + h[0], y: 840 + h[1], z: 1.0 };
  const bx = kf(t, [[T.horn, 1180], [HORN, 980], [T.dockwalk, 940]]);
  dockScene(ctx, t, cam, { boatX: bx, boatS: .2, hornP: t > HORN ? hp : null, cast: c => toDock(c, t) });
  dawnGrade(ctx, .2);
  const k = clamp((t - HORN - 1.0) / .3);
  const g = proj(cam, 420, 900);
  chip(ctx, k < 1 ? 'OUTSIDE 7' : 'DOCK 7', g[0], g[1] - 240, { style: 'red', size: 36, align: 'center' });
} });
function dockFile(ctx, t, s) {
  for (let i = 6; i >= 0; i--) {
    let x = dockWalkerX(i, t); const fallT = 24.3 + i * .5;
    if (x < ST.dockX0 - 40) continue;
    if (t < fallT) { quiet(ctx, { x, y: ST.dockY - 6, s, flip: 1, t, ph: i * 1.3, id: i, dist: (x - ST.dockX0) / s * 1.0, reach: .6, tilt: .25, turn: .5 }); continue; }
    const k = (t - fallT) / .5; if (k > 1) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 2400, ST.dockY + 30 + 600); ctx.clip();
    quiet(ctx, { x: x - (t - fallT) * 130 + k * 30, y: ST.dockY - 6 + k * k * 260, s, flip: 1, t, ph: i, id: i, reach: .7, tilt: .5, lean: .3 + k * .8, shadow: false });
    ctx.restore();
  }
}
function dockRipples(t) { const r = []; for (let i = 0; i < 7; i++) { const ft = 24.3 + i * .5 + .32; if (t > ft) r.push([ST.dockX1 + 20 + (i % 3) * 14, ST.dockY + 40, clamp((t - ft) / 3.5)]); } return r; }
function dockCount(t) { let n = 0; for (let i = 0; i < 7; i++) if (t < 24.3 + i * .5 + .1) n++; return n; }
SHOTS.push({ start: T.dockwalk, end: T.dockend, tr: 'cut', draw(ctx, lt, t) {
  // along the dock: they file out toward the horn
  const h = hh(t, 2.5);
  const cam = { x: 800 + h[0] + lt * 50, y: 900 + h[1], z: 2.4 };
  dockScene(ctx, t, cam, { boatX: 1200, boatS: .25, ripples: dockRipples(t), cast: c => dockFile(c, t, 125) });
  dawnGrade(ctx, .2);
  chip(ctx, `DOCK ${dockCount(t)}`, 540, 500, { style: 'red', size: 40, align: 'center' });
} });
SHOTS.push({ start: T.dockend, end: T.under, tr: 'cut', draw(ctx, lt, t) {
  // the dock end: one by one, off into the black water
  const h = hh(t, 2);
  const cam = { x: 960 + h[0], y: 920 + h[1], z: 2.5 + lt * .05 };
  dockScene(ctx, t, cam, { boatX: 1250, boatS: .3, ripples: dockRipples(t), cast: c => dockFile(c, t, 125) });
  dawnGrade(ctx, .2);
  chip(ctx, `DOCK ${dockCount(t)}`, 540, 500, { style: 'red', size: 40, align: 'center' });
} });
SHOTS.push({ start: T.under, end: T.boat, tr: 'cut', draw(ctx, lt, t) {
  // under the surface: two of them keep walking along the bottom toward the boat
  const h = hh(t, 2);
  const cam = { x: 540 + h[0] + lt * 25, y: 960 + h[1], z: 1.0 };
  underwater(ctx, t, cam);
  applyCam(ctx, cam, 1);
  // boat hull above, propeller churning
  ctx.beginPath(); ctx.moveTo(700, 100); ctx.lineTo(1400, 100); ctx.lineTo(1400, 190); ctx.quadraticCurveTo(1000, 260, 720, 160); ctx.closePath(); fillStroke(ctx, '#1a1410', 5);
  for (let i = 0; i < 8; i++) { const k = (t * 1.5 + i / 8) % 1; circle(ctx, 760 + Math.sin(i * 3) * 30, 220 + k * -80, 6 + i % 3 * 3); ctx.strokeStyle = 'rgba(240,220,180,.6)'; ctx.lineWidth = 3; ctx.stroke(); }
  for (let i = 0; i < 2; i++) {
    const x = 260 + i * 300 + lt * 45, y = 1230 + i * 20;
    const R = quiet(ctx, { x, y, s: 470 - i * 40, flip: 1, t, ph: i * 2, id: i + 1, dist: (x - 200) / 470, reach: .85, tilt: .3, lean: .25, shadow: false });
    for (let k = 0; k < 4; k++) { const p = (t * .7 + k / 4 + i * .3) % 1; circle(ctx, R.head[0] + 40 + Math.sin(p * 9 + k) * 8, R.head[1] - p * 500, 5 + k * 2); ctx.strokeStyle = `rgba(240,220,180,${.8 - p * .7})`; ctx.lineWidth = 3; ctx.stroke(); }
  }
  overlay(ctx, '#3a2410', .25, 'multiply');
  chip(ctx, 'DOCK 0', 540, 500, { style: 'red', size: 40, align: 'center' });
} });
SHOTS.push({ start: T.boat, end: T.watch, tr: 'cut', draw(ctx, lt, t) {
  // the boat churns backward, away down the river; crew tiny, shouting off-screen
  const h = hh(t, 2);
  const cam = { x: 1060 + h[0], y: 720 + h[1], z: 1.6 };
  const bx = kf(lt, [[0, 1030], [2.0, 1190]], x => x), bs = kf(lt, [[0, .36], [2.0, .24]], x => x);
  dockScene(ctx, t, cam, { boatX: bx, boatS: bs, wake: true, ripples: dockRipples(t) });
  dawnGrade(ctx, .2);
} });
SHOTS.push({ start: T.watch, end: T.backwin, tr: 'cut', draw(ctx, lt, t) {
  // Bia at the gap: the boat going, the bank and dock empty
  const h = hh(t, 2);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 + lt * .03 };
  slitView(ctx, t, c => {
    const cam2 = { x: 900, y: 780, z: 1.1 };
    dockScene(c, t, cam2, { boatX: kf(t, [[T.watch, 1190], [T.backwin, 1240]], x => x), boatS: .22, wake: true, ripples: dockRipples(t) });
    dawnGrade(c, .25);
  }, { cx: 760, w: 300 });
  applyCam(ctx, cam, 1);
  // Bia's face at the left edge of the gap, in profile
  person(ctx, { kind: 'bia', x: 430, y: 2350, s: 1500, flip: 1, lean: .05, hands: { F: [.2, -.3], B: [.1, -.1] }, face: FEAR([1, 0], { mouth: 'frown', browAng: -.35 }) });
  heroDark(ctx);
} });
// ===== b4 · 06:34 · out the back, the other way =====
SHOTS.push({ start: T.backwin, end: T.drop, tr: 'cut', draw(ctx, lt, t) {
  // outside, land side: Rai eases the back window open, looks out; Bia passes Pipoca out onto the sill
  const h = hh(t, 2);
  const cam = { x: 175 + h[0], y: 712 + h[1], z: 3.4 };
  const op = kf(lt, [[.3, 0], [1.2, 1]]);
  const wx = ST.hutX + 22, wy = ST.hutTop + 70, ww = 60, wh = 58;
  station(ctx, t, cam, { noTrees: true, hut: { backOpen: op }, front: c => {
    // inside the opening: Rai's face, then Bia's arms with Pipoca
    c.save(); c.beginPath(); c.rect(wx, wy, ww * op, wh); c.clip();
    const rx = kf(lt, [[.9, wx + 80], [1.4, wx + 34]]);
    person(c, { kind: 'rai', x: rx, y: wy + 150, s: 150, flip: -1, face: { eyes: 'wide', look: [1, .3], mouth: 'flat', browAng: .25 }, shadow: false });
    c.restore();
    const pk = kf(lt, [[1.6, 0], [2.2, 1]]);
    if (lt > 1.5) {
      const px = lerp(wx + 40, wx + 2, pk), py = wy + wh + 2 - Math.sin(pk * Math.PI) * 10;
      pipoca(c, { x: px, y: py, s: 42, flip: -1, t, look: [1, .5], arms: 'grip' });
      // Bia's arms reach out of the window, holding her (her body stays inside)
      c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
      person(c, { kind: 'bia', x: wx + 52, y: wy + 120, s: 120, flip: -1, lean: .3, hands: { F: { w: [px + 6, py - 6] }, B: { w: [px + 12, py - 2] } }, face: FEAR([1, .4]), shadow: false });
      c.restore();
      for (const hx of [px + 6, px + 12]) { circle(c, hx, py - 4, 3.6); c.fillStyle = INK; c.fill(); }
    }
  } });
  dawnGrade(ctx, .25);
  const rp = proj(cam, wx + 34, wy + 20);
  nameTag(ctx, 'RAI', 'RIVER GUIDE · 58', 560, 470, clamp((lt - 1.2) / .35), '#e07b39', rp[0], rp[1]);
} });
SHOTS.push({ start: T.drop, end: T.wide2, tr: 'cut', draw(ctx, lt, t) {
  // land side of the hut: one at a time they drop from the platform to the mud, land crouched, and slip left
  const h = hh(t, 2);
  const cam = { x: 110 + h[0], y: 790 + h[1], z: 2.3 };
  station(ctx, t, cam, { noTrees: true, hut: { backOpen: 1 }, front: c => {
    [['rai', 0, -10], ['bia', .55, 40], ['caio', 1.1, 90]].forEach(([k, d, xl]) => {
      if (lt < d) return;
      // out through the window (behind the wall), onto the ledge, then the drop
      const out = clamp((lt - d) / .35);
      const wxc = ST.hutX + 52, wyb = ST.hutTop + 128;
      if (out < 1) {
        c.save(); c.beginPath(); c.rect(-600, -600, 600 + ST.hutX + 22 + 60 * 0 + (out > .5 ? 2000 : 0), 2000); c.rect(ST.hutX + 22, ST.hutTop + 70, 60, 58); c.clip();
        person(c, { kind: k, x: lerp(wxc, ST.hutX - 2, out), y: lerp(wyb + 60, ST.hutFloor - 16, out), s: 120, flip: -1, crouch: .6, lean: .4, face: FEAR([1, .2]), shadow: false });
        c.restore(); return;
      }
      const p = clamp((lt - d - .35) / .4);
      const x0 = ST.hutX - 4, y0 = ST.hutFloor - 16, y1 = ST.ground + 12;
      const land = clamp((lt - d - .75) / .25);
      const walk = Math.max(0, lt - d - 1.05) * 40;
      const x = lerp(x0, xl, p) - walk, y = p < 1 ? lerp(y0, y1, p * p) - Math.sin(p * Math.PI) * 18 : y1;
      const crouch = p < 1 ? .15 : lerp(1.1, .7, land);
      const g = gait(walk / 120, { stride: .1 });
      person(c, { kind: k, x, y, s: 120, flip: -1, crouch, lean: p < 1 ? .1 : .35, shadow: p >= 1,
        hands: p < 1 ? { F: { sh: [.12, -.22], elbowUp: 1 }, B: { sh: [-.1, -.2], elbowUp: 1 } } : { F: [.16, -.02], B: [.08, -.02] },
        feet: p < 1 ? { F: [.05, -.02], B: [-.05, .02] } : (walk > 0 ? g.feet : { F: [.12, 0], B: [-.1, 0] }), face: FEAR([1, .2]) });
      if (k === 'bia') pipoca(c, { x: x + 2, y: y - 120 * (p < 1 ? .5 : .42), s: 32, flip: -1, t, arms: 'grip' });
    });
  } });
  dawnGrade(ctx, .25);
  const w = Math.max(0, lt - 2.15) * 40;
  const cp = proj(cam, 90 - w, ST.ground - 110);
  nameTag(ctx, 'CAIO', 'MEDIC · 27', 520, 520, clamp((lt - 1.35) / .35), '#4f8bd0', cp[0], cp[1]);
} });
SHOTS.push({ start: T.wide2, end: T.edge, tr: 'cut', draw(ctx, lt, t) {
  // the same high wide: four small shapes slip from behind the hut into the trees; ripples still spreading
  const h = hh(t, 2);
  const cam = { x: 500 + h[0] - lt * 10, y: 830 + h[1], z: 1.1 };
  station(ctx, t, cam, { hut: { backOpen: 1 }, beforeBank: c => { dockRipples(t + 0).forEach(([x, y, p]) => ripple(c, x - 40, y, clamp(p * .6 + .2), 150)); riverBoat(c, 1150, ST.hor + 20, .1, t, { lit: true, glow: .3 }); },
    front: c => {
      ['rai', 'bia', 'caio'].forEach((k, j) => {
        const x = 150 - lt * 70 - j * 40;
        const g = gait((lt * 70) / 92, { stride: .1 });
        person(c, { kind: k, x, y: ST.ground + 22 + j * 4, s: 92, flip: -1, crouch: .7, lean: .4, feet: g.feet, bob: g.bob, shadow: true });
        if (k === 'bia') pipoca(c, { x: x + 2, y: ST.ground + 26 - 76, s: 26, flip: -1, t });
      });
    } });
  dawnGrade(ctx, .25);
} });
SHOTS.push({ start: T.edge, end: T.map, tr: 'cut', draw(ctx, lt, t) {
  // tree edge: Rai looks downstream, jaw set. Bia touches his arm; he walks on first.
  const h = hh(t, 2);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 + lt * .02 };
  applyCam(ctx, cam, .1); grad(ctx, SKY.dawn, -200, 1100);
  applyCam(ctx, cam, .3); jungleBand(ctx, 860, 160, '#1f2235', 9); riverWater(ctx, 1020, t);
  applyCam(ctx, cam, .6); tree(ctx, 980, 1250, 1300, 120, { seed: 5, cw: 500, leaf: '#1d3528', trunk: '#2e2219' });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#2e281e'; ctx.fillRect(-600, 1230, 2400, 1000); line(ctx, -600, 1230, 1800, 1230, 5);
  tree(ctx, 80, 1240, 1400, 150, { seed: 3, cw: 600, leaf: '#1a3024', trunk: '#33261c', buttress: true });
  const walk = Math.max(0, lt - 1.15) * 120;
  const g = gait(walk / 520, { stride: .14 });
  const RR = person(ctx, { kind: 'rai', x: 560 + walk, y: 1240, s: 520, flip: 1, feet: walk ? g.feet : null, bob: g.bob, hands: { F: [.12, -.04], B: [-.06, -.04] }, face: { eyes: 'normal', look: [1, 0], mouth: 'flat', browAng: .3, browUp: -.5, turn: .9 },
    propF: (c, arm, R, when) => { if (when === 'behind') machete(c, arm, 520, 1.9); } });
  const tch = kf(lt, [[.35, 0], [.75, 1], [1.1, 1], [1.4, 0]]);
  const elb = RR.arms.B[1];
  person(ctx, { kind: 'bia', x: 330, y: 1250, s: 500, flip: 1, hands: { F: { w: [lerp(420, elb[0] - 6, tch), lerp(1080, elb[1] + 6, tch)] }, B: [-.05, -.04] }, face: { eyes: 'normal', look: [1, 0], mouth: 'flat', browUp: .6, browAng: -.2, turn: .9 } });
  pipoca(ctx, { x: 300, y: 1250 - 500 * .54, s: 120, flip: 1, t, look: [1, 0] });
  dawnGrade(ctx, .25);
} });
SHOTS.push({ start: T.map, end: T.trail, tr: 'cut', draw(ctx, lt, t) {
  mapInsert(ctx, lt);
  chip(ctx, 'SANTA RITA ↓ 18 km', 540, 1520, { style: 'white', size: 40, align: 'center', a: clamp((lt - 1.0) / .3) });
} });
// ===== b5 · 07:10 · move quiet, stop and listen =====
function team(ctx, t, x0, o = {}) {
  // single file walking right (downstream): Rai with the machete, Bia (Pipoca on her shoulder), Caio
  const s = o.s || 260, y = o.y || TR.ground, d = o.dist || 0, gap = o.gap || 1.0;
  const out = {};
  [['caio', -2], ['bia', -1], ['rai', 0]].forEach(([k, j]) => {
    const x = x0 + j * gap * s;
    const g = gait(d + j * .37, { stride: .13 });
    const still = o.freeze;
    const face = still ? FEAR([o.lookDir || 1, 0], { mouth: 'flat' }) : (o.face && o.face[k]) || { eyes: 'normal', look: [1, 0], mouth: 'flat' };
    const R = person(ctx, { kind: k, x, y, s, flip: 1, crouch: o.crouch || (still ? .25 : .1), lean: o.lean != null ? o.lean : .08, feet: still ? { F: [.08, 0], B: [-.07, 0] } : g.feet, bob: still ? 0 : g.bob,
      headTilt: still ? (k === 'rai' ? -.4 : .4) : 0, palm: still && k === 'rai' ? { F: 1 } : null, face, sweat: still ? .8 : 0,
      hands: k === 'rai' ? (o.raiHands || { F: [.16, -.1], B: [-.06, -.05] }) : null,
      propF: k === 'rai' && !still ? (c, arm, R, w) => { if (w === 'behind') machete(c, arm, s, o.macheteAng); } : null });
    out[k] = R;
    if (k === 'bia' && !o.noPip) pipoca(ctx, { x: R.arms.B[0][0] - .03 * s, y: R.arms.B[0][1] + .02 * s, s: s * .28, flip: 1, t, look: [1, 0], stiff: still ? 1 : 0, wide: still });
  });
  return out;
}
SHOTS.push({ start: T.trail, end: T.vine, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 560 + h[0] + lt * 50, y: 940 + h[1], z: 1.15 };
  trail(ctx, t, cam, { front: c => { team(c, t, 760 + lt * 50, { dist: lt * 50 / 260 }); fern(c, 60, TR.ground + 20, 1.3); fern(c, 1000, TR.ground + 30, 1.5, '#2f6a3a'); } });
  overlay(ctx, '#203020', .12, 'multiply');
} });
SHOTS.push({ start: T.vine, end: T.freeze, tr: 'cut', draw(ctx, lt, t) {
  // the blade lifts slowly up through a hanging vine: no chop
  const h = hh(t, 2);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 };
  trail(ctx, t, { x: cam.x + 200, y: 700, z: 2.2 }, {});
  applyCam(ctx, cam, 1);
  const up = kf(lt, [[.2, 0], [1.9, 1]]);
  const hx = 640, hy = lerp(1250, 620, up);
  const vy = 900;
  // vine: the lower piece slips away once the blade passes
  const cut = up > .48; const fall = cut ? (lt - (.2 + 1.7 * .48)) : 0;
  vine(ctx, 720, -100, cut ? vy : 1500, t, '#3e6a34', 0);
  if (cut) { ctx.save(); ctx.globalAlpha = clamp(1 - fall); vine(ctx, 720, vy + 10 + fall * fall * 400, 1500 + fall * fall * 400, t); ctx.restore(); }
  person(ctx, { kind: 'rai', x: 300, y: 2250, s: 1500, flip: 1, lean: .05, armLen: 1.15, hands: { F: { w: [hx, hy], elbowUp: 0 }, B: [-.05, -.05] }, face: { eyes: 'normal', look: [1, -.4], mouth: 'flat', browAng: .25 },
    propF: (c, arm, R, w) => { if (w === 'behind') machete(c, arm, 1500, -1.35); } });
  overlay(ctx, '#203020', .12, 'multiply');
} });
SHOTS.push({ start: T.freeze, end: T.far, tr: 'cut', draw(ctx, lt, t) {
  // they stop to listen: all four freeze, heads tilted; Rai's flat hand up
  const h = hh(t, 1.5);
  const cam = { x: 520 + h[0], y: 900 + h[1], z: 1.35 + lt * .03 };
  trail(ctx, t, cam, { front: c => team(c, t, 760, { dist: 2.2, freeze: lt > .35, raiHands: lt > .35 ? { F: { sh: [.1, -.3], elbowUp: 1 }, B: [-.06, -.05] } : null, lookDir: -1 }) });
  overlay(ctx, '#203020', .15, 'multiply');
} });
SHOTS.push({ start: T.far, end: T.creek, tr: 'cut', draw(ctx, lt, t) {
  // a crack off-screen; far between the trunks, a grey figure sways (60 m), then drifts away
  const h = hh(t, 2);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 + lt * .04 };
  const show = clamp((lt - .55) / .4);
  trail(ctx, t, { x: cam.x, y: 840, z: 1.0 + lt * .04 }, { far: c => {
    c.save(); c.globalAlpha = show; quiet(c, { x: 640 - Math.max(0, lt - 1.3) * 60, y: 1060, s: 150, flip: lt > 1.3 ? -1 : 1, t, ph: 3, id: 5, dist: lt > 1.3 ? (lt - 1.3) * .4 : null, reach: .5, shadow: false }); c.restore();
  } });
  applyCam(ctx, cam, 1);
  // over the shoulders: the team, dark, in the foreground
  person(ctx, { kind: 'caio', back: true, x: 160, y: 2050, s: 900, flip: 1, crouch: .2, headTilt: .2, shadow: false });
  person(ctx, { kind: 'rai', back: true, x: 900, y: 2150, s: 1000, flip: -1, crouch: .2, headTilt: -.15, shadow: false, hands: { F: { sh: [.18, -.24], elbowUp: 1 } } });
  overlay(ctx, '#1a2418', .2, 'multiply');
  const p = proj({ x: cam.x, y: 840, z: 1.0 + lt * .04 }, 640 - Math.max(0, lt - 1.3) * 60, 900);
  chip(ctx, '60 m', p[0], p[1] - 210, { style: 'red', size: 40, align: 'center', a: clamp((lt - .8) / .25) });
} });
SHOTS.push({ start: T.creek, end: T.onward, tr: 'cut', draw(ctx, lt, t) {
  // closer: one across the creek (25 m). They crouch behind a buttress root until it loops off.
  const h = hh(t, 3);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 + lt * .05 };
  applyCam(ctx, cam, .1); grad(ctx, [[0, '#4d6a4a'], [1, '#9aae80']], -300, 1000);
  applyCam(ctx, cam, .3); for (let i = 0; i < 7; i++) tree(ctx, -200 + i * 230, 900, 900, 40, { seed: 70 + i, cw: 240, leaf: '#3f6040', trunk: '#4a5040', ink: 0 }); mist(ctx, 760, 140, .4, t);
  applyCam(ctx, cam, .6);
  // far bank across the creek: the quiet one sways there, head tilted toward the sound
  ctx.fillStyle = '#3a3a26'; ctx.fillRect(-600, 960, 2400, 80);
  const x = 800 + Math.sin(lt * .9) * 40 + Math.max(0, lt - 1.4) * 160;
  quiet(ctx, { x, y: 1000, s: 430, flip: lt > 1.4 ? 1 : -1, t, ph: 5, id: 6, dist: lt > 1.4 ? (lt - 1.4) * .4 : null, reach: .65, tilt: .4, turn: .5 });
  { const cg = ctx.createLinearGradient(0, 1035, 0, 1295); cg.addColorStop(0, '#6f8a8c'); cg.addColorStop(.25, '#2c3236'); cg.addColorStop(1, '#141618'); ctx.fillStyle = cg; ctx.fillRect(-600, 1035, 2400, 260);
    const rr = rng(4); ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const xx = ((rr() * 2000 + t * 70) % 2000) - 500, yy = 1045 + rr() * 230; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 30, yy - 4, xx + 70, yy); ctx.lineWidth = 3 + rr() * 3; ctx.strokeStyle = `rgba(240,220,180,${.3 + rr() * .35})`; ctx.stroke(); } }
  ctx.strokeStyle = 'rgba(220,200,170,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const xx = ((i * 230 + t * 30) % 1600) - 300; ctx.beginPath(); ctx.moveTo(xx, 1050 + i * 12); ctx.lineTo(xx + 60, 1050 + i * 12); ctx.stroke(); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#2e2a1c'; ctx.fillRect(-600, 1260, 2400, 1200);
  // team crouched behind the root, peeking, terrified
  const peek = Math.sin(t * 2) * 4;
  person(ctx, { kind: 'caio', x: 80, y: 1430, s: 440, flip: 1, crouch: 1.2, lean: .25, face: FEAR([1, -.3], { mouth: 'o' }), sweat: 1, hands: { F: [.2, -.15], B: [.16, -.1] } });
  const B = person(ctx, { kind: 'bia', x: 270, y: 1435 + peek, s: 460, flip: 1, crouch: 1.2, lean: .2, face: FEAR([1, -.3]), sweat: .8, hands: { F: [.24, -.2], B: [.18, -.12] } });
  pipoca(ctx, { x: B.arms.B[0][0] - 10, y: B.arms.B[0][1] + 10, s: 120, flip: 1, t, wide: true, stiff: 1, look: [1, -.3] });
  person(ctx, { kind: 'rai', x: 470, y: 1440, s: 460, flip: 1, crouch: 1.2, lean: .2, face: { eyes: 'wide', look: [1, -.3], mouth: 'flat', browAng: .25 }, hands: { F: [.24, -.2], B: [.16, -.1] } });
  // the buttress root, foreground
  ctx.beginPath(); ctx.moveTo(-200, 1670); ctx.quadraticCurveTo(250, 1260, 620, 1320); ctx.quadraticCurveTo(900, 1370, 1250, 1610); ctx.lineTo(1250, 2200); ctx.lineTo(-200, 2200); ctx.closePath(); fillStroke(ctx, '#4a3626', 7);
  ctx.strokeStyle = 'rgba(20,10,5,.4)'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-100 + i * 250, 1610); ctx.quadraticCurveTo(200 + i * 200, 1360, 700 + i * 120, 1320 + i * 10); ctx.stroke(); }
  overlay(ctx, '#1a2418', .18, 'multiply');
  const p = proj({ x: cam.x, y: cam.y, z: cam.z }, 540, 960);
  chip(ctx, '25 m', 540, 520, { style: 'red', size: 44, align: 'center', a: clamp((lt - .3) / .25) });
} });
SHOTS.push({ start: T.onward, end: T.hat, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 540 + h[0] + lt * 40, y: 960 + h[1], z: 1.1 };
  trail(ctx, t, cam, { front: c => { team(c, t, 700 + lt * 70, { dist: lt * 70 / 260 + 3 }); fern(c, 1100, TR.ground + 30, 1.5, '#2f6a3a'); } });
  overlay(ctx, '#203020', .12, 'multiply');
  chip(ctx, 'SANTA RITA ↓ 15 km', 540, 520, { style: 'white', size: 40, align: 'center', a: clamp((lt - .2) / .3) });
} });
// ===== b6 · 12:20 · a monkey on your hat =====
SHOTS.push({ start: T.hat, end: T.rai, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 560 + h[0] + lt * 60, y: 930 + h[1], z: 1.3 };
  trail(ctx, t, cam, { midday: true, front: c => {
    const d = lt * 60 / 300 + 5;
    const x0 = 760 + lt * 60, s = 300;
    const talk = t > Ls(17) && t < Le(17);
    const R = team(c, t, x0, { s, dist: d, gap: .85, noPip: true, face: {
      caio: { eyes: talk ? 'normal' : 'happy', look: [1, 0], mouth: talk ? 'smirk' : 'grin', talk: talk ? t : null },
      bia: { eyes: 'happy', look: [1, 0], mouth: 'smile' },
      rai: { eyes: 'normal', look: [1, 0], mouth: 'flat', browAng: .1 } } });
    // Pipoca rides on Rai's hat, steering by the brim (Bia's shoulder is empty now)
    const hd = R.rai.head;
    pipoca(c, { x: hd[0] - 4, y: hd[1] - s * .2, s: 82, flip: 1, t, arms: 'brim', look: [1, 0], lean: Math.sin(t * 3) * .06 });
  } });
  overlay(ctx, '#fff2c0', .08, 'soft-light');
  chip(ctx, 'SANTA RITA ↓ 12 km', 540, 520, { style: 'white', size: 40, align: 'center', a: clamp((lt - .2) / .3) });
} });
SHOTS.push({ start: T.rai, end: T.rapids, tr: 'cut', draw(ctx, lt, t) {
  // close on Rai, deadpan; Pipoca leans out over the brim, peering ahead down the trail
  const h = hh(t, 2);
  const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 };
  trail(ctx, t, { x: 700 + lt * 40, y: 760, z: 2.4 }, { midday: true });
  applyCam(ctx, cam, 1);
  const talk = t > Ls(18) && t < Le(18);
  const g = gait(lt * .2 + 3, { stride: .12 });
  const R = person(ctx, { kind: 'rai', x: 460, y: 2250, s: 1500, flip: 1, bob: g.bob * .5, face: { eyes: 'half', look: [1, 0], mouth: 'flat', talk: talk ? t : null } });
  const peer = kf(lt, [[.6, 0], [1.2, 1]]);
  pipoca(ctx, { x: R.head[0] + 20, y: R.head[1] - 300, s: 330, flip: 1, t, arms: 'brim', look: [1, .2], peer, lean: .25 * peer });
  overlay(ctx, '#fff2c0', .08, 'soft-light');
} });
// ===== b7 · 18:10 · the rapids =====
SHOTS.push({ start: T.rapids, end: T.relax, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 640 + h[0], y: 900 + h[1], z: .85 + lt * .02 };
  rapids(ctx, t, cam, { mid: c => {
    const arrive = Math.min(lt, 1.8) * 60;
    ['rai', 'bia', 'caio'].forEach((k, j) => {
      const x = [180, 390, 520][j] + arrive - 100;
      const g = gait(arrive / 150 + j * .3, { stride: .12 });
      person(c, { kind: k, x, y: RP.ground + 2, s: 150, flip: 1, feet: lt < 1.8 ? g.feet : null, bob: lt < 1.8 ? g.bob : 0 });
      if (k === 'bia') pipoca(c, { x: x - 4, y: RP.ground - 80, s: 40, flip: 1, t });
    });
    // sign post: downstream to Santa Rita
    line(c, 1180, RP.ground, 1180, RP.ground - 150, 10, '#5a3e28');
    c.beginPath(); c.moveTo(1110, RP.ground - 170); c.lineTo(1250, RP.ground - 170); c.lineTo(1290, RP.ground - 140); c.lineTo(1250, RP.ground - 110); c.lineTo(1110, RP.ground - 110); c.closePath(); fillStroke(c, '#c9a165', 5);
  } });
  overlay(ctx, '#ff7a3a', .1, 'soft-light');
  const sp = proj(cam, 1180, RP.ground - 200);
  chip(ctx, 'SANTA RITA ↓ 12 km', 1010, 560, { style: 'white', size: 38, align: 'right', a: clamp((lt - .5) / .3) });
} });
function relaxScene(ctx, t, lt, cam, o = {}) {
  rapids(ctx, t, cam, { mid: c => {
    // Rai at the foot of the slope, talking at normal volume; Bia breathing out; Caio kneeling at the edge
    const talk = o.talk;
    person(c, { kind: 'rai', x: 40, y: RP.ground - 26, s: 310, flip: 1, hands: { F: [.16, -.12], B: [-.06, -.05] }, face: { eyes: 'normal', look: [1, 0], mouth: 'smile', talk: talk ? t : null },
      propF: (cc, arm, R, w) => { if (w === 'behind') machete(cc, arm, 330, 1.7); } });
    const exh = o.exhale || 0;
    const B = person(c, { kind: 'bia', x: 400, y: RP.ground + 4, s: 350, flip: 1, crouch: exh * .12, lean: -.05 + exh * .06, hands: { F: [.1, -.02], B: [-.08, -.02] }, face: { eyes: exh > .5 ? 'happy' : 'normal', look: [1, 0], mouth: 'smile' } });
    if (o.exhale && o.exhale < 1.01 && !o.stiff) { c.save(); c.globalAlpha = clamp(exh * (1.4 - exh)) * .8; puff(c, B.head[0] + 80, B.head[1] + 30, 30, t, '#e6e9f0', 3, 1); c.restore(); }
    pipoca(c, { x: B.arms.F[0][0] + 6, y: B.arms.F[0][1] + 10, s: 120, flip: 1, t, stiff: o.stiff || 0, wide: o.stiff > .5, look: o.stiff ? [1, .2] : [1, 0], peer: o.stiff || 0 });
    const cx = 640, cy = RP.ground + 26;
    person(c, { kind: 'caio', x: cx, y: cy, s: 360, crouch: 1.15, lean: .25, feet: { F: [.16, 0], B: [-.14, .02] }, hands: { F: { w: [cx + 40, cy + 30] }, B: { w: [cx + 10, cy + 34] } }, face: { turn: -.3, eyes: 'happy', look: [-1, 0], mouth: 'grin' } });
    bottle(c, cx + 30, cy + 40, 360, .5);
    if (o.walker) o.walker(c);
  } });
  overlay(ctx, '#ff7a3a', .1, 'soft-light');
}
SHOTS.push({ start: T.relax, end: T.down, tr: 'cut', draw(ctx, lt, t) {
  const h = hh(t, 2);
  const cam = { x: 470 + h[0], y: 900 + h[1], z: 1.0 + lt * .02 };
  relaxScene(ctx, t, lt, cam, { talk: lt < 1.6, exhale: kf(lt, [[1.0, 0], [2.0, 1]]) });
} });
SHOTS.push({ start: T.down, end: T.stiff, tr: 'cut', draw(ctx, lt, t) {
  // wider, low, downstream along the bank path at right: a grey figure lurches toward them out of the dusk, unheard
  const h = hh(t, 2);
  const cam = { x: 1150 + h[0] - lt * 30, y: 900 + h[1], z: .85 + lt * .05 };
  rapids(ctx, t, cam, { mid: c => {
    // the team, small, far upstream at the left; the path leads right into the dark
    person(c, { kind: 'rai', x: 640, y: RP.ground - 8, s: 140, flip: 1 });
    person(c, { kind: 'bia', x: 760, y: RP.ground, s: 150, flip: 1 });
    pipoca(c, { x: 748, y: RP.ground - 78, s: 38, flip: 1, t });
    person(c, { kind: 'caio', x: 850, y: RP.ground + 12, s: 155, crouch: 1.1, lean: .25 });
    const g = c.createLinearGradient(1300, 0, 2000, 0); g.addColorStop(0, 'rgba(10,12,30,0)'); g.addColorStop(1, 'rgba(10,12,30,.75)'); c.fillStyle = g; c.fillRect(1300, -500, 900, 2600);
    quiet(c, { x: 1640 - lt * 110, y: RP.ground - 4, s: 330 + lt * 50, flip: -1, t, ph: .7, id: 3, dist: lt * 110 / 330, reach: .6, tilt: .42 });
  } });
  overlay(ctx, '#1c2a5a', .3, 'multiply');
} });
SHOTS.push({ start: T.stiff, end: T.final, tr: 'cut', draw(ctx, lt, t) {
  // back to the relaxed team; on "couldn't hear" Pipoca stiffens and stares downstream, past Caio
  const h = hh(t, 2);
  const cam = { x: 520 + h[0], y: 850 + h[1], z: lerp(2.0, 2.7, easeOut(clamp((t - wt(21, "couldn't")) / .5))) };
  const st = clamp((t - wt(21, "couldn't") + .1) / .3);
  relaxScene(ctx, t, lt, cam, { exhale: 1, stiff: st });
} });
SHOTS.push({ start: T.final, end: T.card, tr: 'cut', draw(ctx, lt, t) {
  // the twist image, new beyond the preview: a step behind Caio, the grey hand rises to a hand-span from his shoulder. Hold.
  const h = hh(t, 1.2);
  const cam = { x: 590 + h[0], y: 790 + h[1], z: 1.3 + lt * .07 };
  const rise = kf(lt, [[.15, 0], [1.1, 1]], easeOut);
  hookScene(ctx, t, lt, cam, { walkerX: 680, hands: () => ({ F: { w: [lerp(650, 735, rise), lerp(RP.ground - 40, 705, rise)], elbowUp: 1 }, B: { sh: [.12, .14] } }), caioMouth: 'smile' });
  overlay(ctx, '#200008', .22 * clamp(lt / 1.2), 'multiply');
  chip(ctx, '2 m', 230, 620, { style: 'red', size: 52, align: 'center', a: clamp((lt - .4) / .25) });
} });
SHOTS.push({ start: T.card, end: END, tr: 'cut', draw(ctx, lt, t) { choiceCard(ctx, lt); } });

// ---------- overlays: HUD, LATER chip, rule cards ----------
function clockAt(t) { if (t < T.horn) return '06:29'; if (t < T.backwin) return '06:30'; if (t < T.trail) return '06:34'; if (t < T.hat) return '07:10'; if (t < T.rapids) return '12:20'; return '18:10'; }
window.POST = (ctx, t) => {
  if (t < T.b2) {
    chip(ctx, 'LATER · 18:10', 1010, 250, { style: 'amber', size: 32, align: 'right' });
    ruleCard(ctx, t - 1.5, 'THE RULE', 'WAIT FOR SOMETHING LOUDER', null, null, 99, { y: 300, size: 54 });
  } else if (t < T.card && t >= T.b2 && !(t >= T.map && t < T.trail)) {
    hud(ctx, t, clockAt(t));
  }
  if (t >= T.trail + .05 && t < T.freeze - .2) ruleCard(ctx, t - T.trail - .05, 'RULE #2', 'MOVE QUIET, STOP AND LISTEN', 'Sound carries far in the jungle', 'US Army FM 21-76', T.freeze - T.trail - .6, { y: 380, size: 58 });
};
