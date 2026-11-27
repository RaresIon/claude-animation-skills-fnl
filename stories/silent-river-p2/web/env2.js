// ---------- Silent River environments ----------
function grad(ctx, stops, y0, y1, x0 = -800, x1 = 1880) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c));
  ctx.fillStyle = g; ctx.fillRect(x0, Math.min(y0, -3000), x1 - x0, 8000);
}
const SKY = {
  dawn: [[0, '#1d2547'], [.55, '#5a4f7a'], [.85, '#c98b8a'], [1, '#f0b98c']],
  day: [[0, '#6fb0d8'], [1, '#d7ecef']],
  dusk: [[0, '#1c2a5a'], [.45, '#5a4a7a'], [.75, '#d9734a'], [1, '#f5b35a']],
};
function overlay(ctx, col, a, mode = 'source-over') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function mist(ctx, y, h, a, t, col = '220,225,240') {
  ctx.save(); const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(-800, y - h, 2700, h * 2); ctx.restore();
}
// jungle silhouette band (far bank)
function jungleBand(ctx, y, h, col, seed = 1, x0 = -600, x1 = 1700) {
  // a canopy of rounded crowns (never flat tops)
  const r = rng(seed); ctx.beginPath();
  for (let x = x0; x <= x1; x += 34 + r() * 30) { const cr = h * (.28 + r() * .3); const cy = y + h - cr * (1.1 + r() * .9); ctx.moveTo(x + cr, cy); ctx.arc(x, cy, cr, 0, TAU); }
  ctx.rect(x0, y + h * .55, x1 - x0, h * .45 + 400);
  ctx.fillStyle = col; ctx.fill();
}
// a jungle tree: trunk + leafy crown
function tree(ctx, x, base, h, w, o = {}) {
  const tc = o.trunk || '#4a3426', lc = o.leaf || '#2f5b3a', ink = o.ink == null ? 5 : o.ink;
  ctx.beginPath(); ctx.moveTo(x - w * .5, base); ctx.quadraticCurveTo(x - w * .35, base - h * .5, x - w * .25, base - h); ctx.lineTo(x + w * .25, base - h); ctx.quadraticCurveTo(x + w * .35, base - h * .5, x + w * .5, base); ctx.closePath();
  fillStroke(ctx, tc, ink);
  if (o.buttress) { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * w * .2, base - h * .25); ctx.quadraticCurveTo(x + sd * w * .5, base - h * .05, x + sd * w * 1.3, base); ctx.lineTo(x + sd * w * .3, base); ctx.closePath(); fillStroke(ctx, tc, ink); } }
  ctx.save(); ctx.beginPath(); ctx.rect(x, base - h, w, h); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, base - h, w, h); ctx.restore();
  if (o.crown !== false) {
    const r = rng(o.seed || 3); const cy = base - h, cw = o.cw || w * 4;
    ctx.beginPath(); for (let i = 0; i < 7; i++) { const bx = x + (r() - .5) * cw, by = cy + (r() - .7) * cw * .35, br = cw * (.18 + r() * .14); ctx.moveTo(bx + br, by); ctx.arc(bx, by, br, 0, TAU); }
    ctx.fillStyle = lc; ctx.fill(); if (ink) { ctx.lineWidth = ink; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lc; ctx.fill(); }
  }
}
function fern(ctx, x, y, s, col = '#3c7a46', ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  for (let i = -3; i <= 3; i++) { ctx.save(); ctx.rotate(i * .32); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -60, 4, -120 + Math.abs(i) * 14); ctx.quadraticCurveTo(-12, -60, 0, 0); fillStroke(ctx, col, 3); ctx.restore(); }
  ctx.restore();
}
function vine(ctx, x, y0, y1, t, col = '#3e6a34', sw = 0) {
  const k = Math.sin(t * 1.2 + x) * 6 + sw;
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + k, (y0 + y1) / 2, x + k * .6, y1);
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
  for (let yy = y0 + 40; yy < y1; yy += 55) { const xx = x + k * ((yy - y0) / (y1 - y0)); ellipse(ctx, xx + 10, yy, 13, 6, .5); fillStroke(ctx, col, 2.5); }
}
// sound rings (an event you can see): colour, progress 0..1
function rings(ctx, x, y, r, p, col = '#e8463a', n = 3, lw = 8) {
  for (let i = 0; i < n; i++) {
    const k = p * 1.3 - i * .18; if (k <= 0 || k >= 1) continue;
    ctx.save(); ctx.globalAlpha = (1 - k) * .95; ctx.beginPath(); ctx.arc(x, y, r * (.2 + k), 0, TAU); ctx.lineWidth = lw * (1 - k * .5); ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
  }
}
function ripple(ctx, x, y, p, w = 60, col = 'rgba(210,220,235,') {
  for (let i = 0; i < 3; i++) { const k = p - i * .22; if (k <= 0 || k > 1) continue; ctx.beginPath(); ctx.ellipse(x, y, w * (.2 + k), w * .25 * (.2 + k), 0, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = col + (1 - k) * .8 + ')'; ctx.stroke(); }
}
// ---------- the station (one geography for every high wide) ----------
// world coords: horizon 640; bank lower-left; hut on stilts x 120..400; ladder at its river side; dock out to the right.
const ST = { hor: 640, hutX: 120, hutW: 280, hutTop: 600, hutFloor: 790, ground: 935, ladderTop: [414, 790], ladderBot: [452, 935], dockY: 958, dockX0: 470, dockX1: 1000 };
function riverWater(ctx, y0, t, o = {}) {
  ctx.fillStyle = o.col || '#120d0b'; ctx.fillRect(-800, y0, 2700, 3000);
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 700); g.addColorStop(0, o.sheen || 'rgba(220,150,140,.55)'); g.addColorStop(.35, 'rgba(110,80,110,.35)'); g.addColorStop(1, 'rgba(30,20,15,0)'); ctx.fillStyle = g; ctx.fillRect(-800, y0, 2700, 500);
  ctx.strokeStyle = o.line || 'rgba(230,190,180,.22)'; ctx.lineWidth = 3;
  const r = rng(9);
  for (let i = 0; i < 26; i++) { const yy = y0 + 12 + i * i * 2.4; const xx = (r() * 1400 - 200 + t * 14 * (1 + i * .05)) % 1500 - 200; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 40 + i * 5, yy); ctx.stroke(); }
}
function hut(ctx, o = {}) {
  const { hutX: x, hutW: w, hutTop: top, hutFloor: fl, ground: gy } = ST;
  // stilts
  for (const sx of [x + 18, x + 100, x + 180, x + w - 18]) { rrect(ctx, sx - 9, fl - 4, 18, gy - fl + 10, 4); fillStroke(ctx, '#4b3424', 4); }
  ctx.beginPath(); ctx.moveTo(x + 18, gy - 20); ctx.lineTo(x + 180, fl + 20); ctx.moveTo(x + 100, fl + 20); ctx.lineTo(x + w - 18, gy - 20); ctx.lineWidth = 7; ctx.strokeStyle = '#4b3424'; ctx.stroke();
  // floor platform + walls
  rrect(ctx, x - 14, fl - 16, w + 50, 22, 4); fillStroke(ctx, '#6a4a32', 4);
  rrect(ctx, x, top + 30, w, fl - top - 30, 4); fillStroke(ctx, o.wall || '#8a6444', 5);
  ctx.save(); rrect(ctx, x, top + 30, w, fl - top - 30, 4); ctx.clip(); ctx.strokeStyle = 'rgba(40,25,15,.45)'; ctx.lineWidth = 3;
  for (let yy = top + 52; yy < fl; yy += 24) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  ctx.restore();
  // roof (palm thatch)
  ctx.beginPath(); ctx.moveTo(x - 40, top + 46); ctx.lineTo(x + w / 2, top - 50); ctx.lineTo(x + w + 40, top + 46); ctx.closePath(); fillStroke(ctx, o.roof || '#8f7a45', 5);
  ctx.strokeStyle = 'rgba(60,45,20,.5)'; ctx.lineWidth = 3; for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x + w / 2, top - 50); ctx.lineTo(x - 40 + i * (w + 80) / 9, top + 46); ctx.stroke(); }
  // window with plank shutter (river side) + gap
  rrect(ctx, x + w - 112, top + 70, 74, 64, 3); fillStroke(ctx, '#2a1d15', 4);
  ctx.fillStyle = '#6e4e34'; ctx.fillRect(x + w - 112, top + 70, 30, 64); ctx.fillRect(x + w - 76, top + 70, 38, 64);
  if (o.gapGlow) { ctx.fillStyle = `rgba(255,210,150,${o.gapGlow})`; ctx.fillRect(x + w - 82, top + 72, 6, 60); }
  // back window (land side)
  rrect(ctx, x + 22, top + 70, 60, 58, 3); fillStroke(ctx, o.backOpen ? '#120c08' : '#6e4e34', 4);
  if (o.backOpen) { ctx.save(); ctx.translate(x + 22, top + 70); ctx.scale(1 - o.backOpen * .85, 1); ctx.fillStyle = '#6e4e34'; ctx.fillRect(0, 0, 60, 58); ctx.restore(); }
  // door + ladder
  rrect(ctx, x + w - 32, top + 60, 30, fl - top - 62, 2); fillStroke(ctx, '#3a2818', 4);
  const [lx0, ly0] = ST.ladderTop, [lx1, ly1] = ST.ladderBot;
  for (const off of [-16, 16]) line(ctx, lx0 + off, ly0, lx1 + off, ly1, 7, '#5a3e28');
  for (let i = 1; i < 6; i++) { const k = i / 6; line(ctx, lerp(lx0, lx1, k) - 16, lerp(ly0, ly1, k), lerp(lx0, lx1, k) + 16, lerp(ly0, ly1, k), 5, '#5a3e28'); }
  // little lab sign
  rrect(ctx, x + 96, top + 150, 70, 22, 3); fillStroke(ctx, '#d8d0b8', 3);
}
function dock(ctx, t, o = {}) {
  const y = ST.dockY, x0 = ST.dockX0, x1 = ST.dockX1;
  for (let px = x0 + 30; px < x1; px += 95) { rrect(ctx, px - 7, y, 14, 60, 3); fillStroke(ctx, '#3d2a1c', 3); }
  rrect(ctx, x0, y - 12, x1 - x0, 18, 3); fillStroke(ctx, '#7a5a3c', 4);
  ctx.strokeStyle = 'rgba(40,25,15,.5)'; ctx.lineWidth = 2; for (let px = x0 + 20; px < x1; px += 20) { ctx.beginPath(); ctx.moveTo(px, y - 12); ctx.lineTo(px, y + 6); ctx.stroke(); }
}
function bankShape(ctx) {
  ctx.beginPath(); ctx.moveTo(-800, ST.hor + 40); ctx.lineTo(300, ST.hor + 40); ctx.quadraticCurveTo(460, 820, 500, 990); ctx.quadraticCurveTo(560, 1300, 520, 2600); ctx.lineTo(-800, 2600); ctx.closePath();
}
function riverBoat(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip || 1), s);
  // hull
  ctx.beginPath(); ctx.moveTo(-160, -10); ctx.lineTo(170, -10); ctx.quadraticCurveTo(200, -10, 185, 25); ctx.lineTo(-150, 25); ctx.closePath(); fillStroke(ctx, '#e8e2d2', 5);
  ctx.fillStyle = '#2f6fa8'; ctx.fillRect(-152, 10, 335, 10);
  // two decks
  rrect(ctx, -140, -70, 270, 60, 4); fillStroke(ctx, '#f2efe4', 5);
  rrect(ctx, -120, -120, 200, 50, 4); fillStroke(ctx, '#f2efe4', 5);
  ctx.beginPath(); ctx.moveTo(-150, -70); ctx.lineTo(140, -70); ctx.lineTo(130, -84); ctx.lineTo(-140, -84); ctx.closePath(); fillStroke(ctx, '#c0392b', 4);
  ctx.beginPath(); ctx.moveTo(-130, -120); ctx.lineTo(90, -120); ctx.lineTo(80, -132); ctx.lineTo(-120, -132); ctx.closePath(); fillStroke(ctx, '#c0392b', 4);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = o.lit ? '#ffd88a' : '#4a5560'; ctx.fillRect(-128 + i * 32, -58, 18, 26); }
  // crew: tiny shapes
  if (o.crew) for (let i = 0; i < 3; i++) { const cx = -60 + i * 40 + Math.sin(t * 6 + i) * 4; circle(ctx, cx, -88 - 14, 7); ctx.fillStyle = '#222'; ctx.fill(); ctx.fillRect(cx - 4, -96, 8, 16); }
  // lamp
  circle(ctx, 165, -30, 9); ctx.fillStyle = '#fff2b0'; ctx.fill();
  ctx.restore();
  if (o.glow) { ctx.save(); const g = ctx.createRadialGradient(x + 165 * s * (o.flip || 1), y - 30 * s, 2, x + 165 * s * (o.flip || 1), y - 30 * s, 90 * s * 2); g.addColorStop(0, `rgba(255,230,150,${o.glow})`); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 400, y - 400, 800, 800); ctx.restore(); }
}
function station(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .05); grad(ctx, SKY.dawn, -200, ST.hor);
  applyCam(ctx, cam, .12); jungleBand(ctx, ST.hor - 120, 120, '#2b2a44', 2); mist(ctx, ST.hor - 20, 50, .35, t, '230,190,200');
  applyCam(ctx, cam, .3); jungleBand(ctx, ST.hor - 70, 80, '#1f2235', 5);
  applyCam(ctx, cam, 1);
  riverWater(ctx, ST.hor, t);
  if (o.beforeBank) o.beforeBank(ctx);
  bankShape(ctx); ctx.fillStyle = '#3b3326'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); bankShape(ctx); ctx.clip(); const g = ctx.createLinearGradient(0, ST.hor, 0, 1500); g.addColorStop(0, '#2b2a2a'); g.addColorStop(.4, '#4a3d2c'); g.addColorStop(1, '#2a2018'); ctx.fillStyle = g; ctx.fillRect(-800, ST.hor, 2000, 2000);
  const r = rng(12); ctx.fillStyle = '#2f4a2c'; for (let i = 0; i < 40; i++) { ellipse(ctx, -100 + r() * 620, ST.hor + 60 + r() * 900, 20 + r() * 26, 6 + r() * 6); ctx.fill(); }
  ctx.restore();
  // treeline far left
  if (!o.noTrees) { tree(ctx, -40, ST.ground - 40, 520, 70, { seed: 4, cw: 300, leaf: '#1f3a2a', trunk: '#2e2219' });
  tree(ctx, 60, ST.ground - 120, 420, 46, { seed: 7, cw: 220, leaf: '#244430', trunk: '#33261c' }); }
  else { tree(ctx, -330, ST.ground - 30, 560, 80, { seed: 4, cw: 320, leaf: '#1f3a2a', trunk: '#2e2219' }); }
  if (o.behindHut) o.behindHut(ctx);
  hut(ctx, o.hut || {});
  dock(ctx, t);
  if (o.front) o.front(ctx);
  // foreground reeds
  ctx.fillStyle = '#141712'; for (let i = 0; i < 14; i++) { const x = -20 + i * 40; ctx.beginPath(); ctx.moveTo(x, 1950); ctx.quadraticCurveTo(x + 10 + Math.sin(t + i) * 6, 1700 - (i % 3) * 60, x + 26, 1950); ctx.fill(); }
}
// ---------- inside the lab ----------
function labInterior(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#2a1c14'; ctx.fillRect(-600, -600, 2400, 3200);
  // plank walls
  for (let x = -600; x < 1800; x += 90) { ctx.fillStyle = (x / 90) % 2 ? '#3a281c' : '#33231a'; ctx.fillRect(x, -600, 88, 2000); line(ctx, x, -600, x, 1400, 3, 'rgba(10,6,4,.6)'); }
  // shelf with jars
  rrect(ctx, 60, 520, 360, 16, 3); fillStroke(ctx, '#5a3e28', 3);
  for (let i = 0; i < 5; i++) { rrect(ctx, 80 + i * 66, 450, 44, 70, 8); fillStroke(ctx, ['#6a8a7a', '#8a7a5a', '#5a6a8a', '#7a6a4a', '#6a7a5a'][i], 3); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(86 + i * 66, 458, 8, 50); }
  // window with gap on the river side (right wall)
  const wx = o.winX || 760, wy = 560;
  rrect(ctx, wx - 10, wy - 10, 250, 300, 6); fillStroke(ctx, '#1a110b', 5);
  ctx.save(); rrect(ctx, wx, wy, 230, 280, 4); ctx.clip();
  const g = ctx.createLinearGradient(0, wy, 0, wy + 280); g.addColorStop(0, '#c98b8a'); g.addColorStop(1, '#5a4f7a'); ctx.fillStyle = g; ctx.fillRect(wx, wy, 230, 280);
  if (o.through) o.through(ctx, wx, wy);
  ctx.restore();
  const gap = o.gap == null ? 26 : o.gap;
  ctx.fillStyle = '#5e422c'; ctx.fillRect(wx, wy, 115 - gap / 2, 280); ctx.fillRect(wx + 115 + gap / 2, wy, 115 - gap / 2, 280);
  for (const xx of [wx, wx + 115 + gap / 2]) { ctx.strokeStyle = 'rgba(20,10,5,.6)'; ctx.lineWidth = 3; ctx.strokeRect(xx, wy, 115 - gap / 2, 280); }
  // back window (land side, left)
  const bx = 0, by = 580;
  rrect(ctx, bx - 10, by - 10, 190, 230, 6); fillStroke(ctx, '#1a110b', 5);
  ctx.fillStyle = '#5a3e2a'; const op = o.backOpen || 0;
  ctx.save(); rrect(ctx, bx, by, 170, 210, 3); ctx.clip(); const g2 = ctx.createLinearGradient(0, by, 0, by + 210); g2.addColorStop(0, '#9a7a92'); g2.addColorStop(1, '#3a3a52'); ctx.fillStyle = g2; ctx.fillRect(bx, by, 170, 210);
  tree(ctx, bx + 60, by + 230, 260, 30, { seed: 8, cw: 160, leaf: '#1f3a2a', trunk: '#2e2219', ink: 3 }); ctx.restore();
  ctx.save(); ctx.translate(bx, by); ctx.scale(1 - op * .9, 1); ctx.fillStyle = '#5a3e2a'; ctx.fillRect(0, 0, 170, 210); ctx.strokeStyle = 'rgba(20,10,5,.6)'; ctx.lineWidth = 3; ctx.strokeRect(0, 0, 170, 210); ctx.restore();
  // floor
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#4a3222'; ctx.fillRect(-600, 1150, 2400, 1200); for (let y = 1150; y < 2000; y += 46) line(ctx, -600, y, 1800, y, 3, 'rgba(10,6,4,.45)');
  // light shaft from the gap
  if (o.shaft !== false) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const sx = (o.winX || 760) + 115; ctx.beginPath(); ctx.moveTo(sx - 12, 560); ctx.lineTo(sx + 12, 560); ctx.lineTo(sx - 120, 1250); ctx.lineTo(sx - 260, 1250); ctx.closePath(); ctx.fillStyle = 'rgba(240,170,150,.12)'; ctx.fill(); ctx.restore(); }
}
// a plank wall with a slit: draws everything behind via `view` then masks it
function slitView(ctx, t, view, o = {}) {
  view(ctx);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cx = o.cx || 540, w = o.w || 300, x0 = cx - w / 2, x1 = cx + w / 2, y0 = o.y0 || -50, y1 = o.y1 || 2000;
  ctx.beginPath(); ctx.rect(-50, -50, W + 100, H + 100);
  ctx.moveTo(x0, y0); ctx.lineTo(x0 + 18, (y0 + y1) / 2); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1 - 14, (y0 + y1) / 2); ctx.lineTo(x1, y0); ctx.closePath();
  ctx.fillStyle = '#20150e'; ctx.fill('evenodd');
  // plank grain
  ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, x0 + 50, H + 100); ctx.rect(x1, -50, W, H + 100); ctx.clip();
  for (let x = -40; x < W; x += 70) line(ctx, x, -50, x + 6, H + 50, 4, 'rgba(70,45,30,.6)');
  ctx.restore();
  line(ctx, x0, y0, x0 + 18, (y0 + y1) / 2, 6, '#5e422c'); line(ctx, x0 + 18, (y0 + y1) / 2, x0, y1, 6, '#5e422c');
  line(ctx, x1, y0, x1 - 14, (y0 + y1) / 2, 6, '#5e422c'); line(ctx, x1 - 14, (y0 + y1) / 2, x1, y1, 6, '#5e422c');
  ctx.restore();
}
// ---------- under the black river ----------
function underwater(ctx, t, cam) {
  applyCam(ctx, cam, .2); grad(ctx, [[0, '#6a4a22'], [.4, '#3a2412'], [1, '#120a05']], -100, 1800);
  // god rays
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) { const x = 100 + i * 230 + Math.sin(t * .6 + i) * 30; ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x + 70, -100); ctx.lineTo(x - 120, 1500); ctx.lineTo(x - 260, 1500); ctx.closePath(); ctx.fillStyle = 'rgba(220,160,80,.07)'; ctx.fill(); }
  ctx.restore();
  applyCam(ctx, cam, .5);
  // surface line
  ctx.fillStyle = 'rgba(230,180,110,.25)'; ctx.fillRect(-600, 150, 2400, 10);
  // particles
  const r = rng(5); for (let i = 0; i < 70; i++) { const x = (r() * 1500 - 200 + t * 8 * (r() - .3)) , y = (r() * 1600 + 200 - t * 10 * r()); circle(ctx, x, y, 1.5 + r() * 2.5); ctx.fillStyle = 'rgba(230,190,130,.35)'; ctx.fill(); }
  applyCam(ctx, cam, 1);
  // river bed
  ctx.beginPath(); ctx.moveTo(-600, 1240); for (let x = -600; x <= 1800; x += 60) ctx.lineTo(x, 1240 + Math.sin(x * .013) * 22 + Math.sin(x * .05) * 6); ctx.lineTo(1800, 2400); ctx.lineTo(-600, 2400); ctx.closePath(); fillStroke(ctx, '#2a1a0e', 5);
  const r2 = rng(8); for (let i = 0; i < 12; i++) { ellipse(ctx, -100 + r2() * 1400, 1255 + r2() * 30, 18 + r2() * 30, 10 + r2() * 10); fillStroke(ctx, '#3e2a18', 3); }
  for (let i = 0; i < 9; i++) { const x = -60 + i * 160; ctx.beginPath(); ctx.moveTo(x, 1250); ctx.quadraticCurveTo(x + 20 + Math.sin(t * 1.5 + i) * 25, 1120, x + Math.sin(t + i) * 30, 1010 + (i % 3) * 40); ctx.lineWidth = 7; ctx.strokeStyle = '#3a4a22'; ctx.stroke(); }
}
// ---------- jungle creek trail ----------
// creek runs left to right at y ~1120..1240; the bank path above it at ground y = 1080
const TR = { ground: 1085, creekTop: 1140 };
function trail(ctx, t, cam, o = {}) {
  const mid = o.midday;
  applyCam(ctx, cam, .08); grad(ctx, mid ? [[0, '#7fae6a'], [1, '#cfe2a8']] : [[0, '#5d7a5a'], [1, '#a9b98a']], -300, 1100);
  applyCam(ctx, cam, .25);
  for (let i = 0; i < 8; i++) tree(ctx, -300 + i * 230 + (i % 2) * 60, 1060, 900, 40, { seed: 20 + i, cw: 260, leaf: mid ? '#5b8a4a' : '#4a6a48', trunk: mid ? '#6a5a40' : '#556048', ink: 0 });
  mist(ctx, 900, 160, mid ? .25 : .4, t, mid ? '240,250,210' : '210,225,210');
  if (o.far) o.far(ctx);
  applyCam(ctx, cam, .55);
  for (let i = 0; i < 6; i++) tree(ctx, -200 + i * 330, 1075, 1100, 70, { seed: 40 + i, cw: 380, leaf: mid ? '#3f7440' : '#2f5a3a', trunk: '#4a3a2a', ink: 4 });
  if (o.mid) o.mid(ctx);
  applyCam(ctx, cam, 1);
  // ground + path
  ctx.fillStyle = mid ? '#6a5a36' : '#4e4430'; ctx.fillRect(-900, TR.ground - 10, 3000, 80);
  ctx.beginPath(); ctx.moveTo(-900, TR.ground - 10); ctx.lineTo(2100, TR.ground - 10); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  // creek
  const cg = ctx.createLinearGradient(0, TR.creekTop, 0, TR.creekTop + 200); cg.addColorStop(0, '#6f8a8c'); cg.addColorStop(.25, '#2c3236'); cg.addColorStop(1, '#141618'); ctx.fillStyle = cg; ctx.fillRect(-900, TR.creekTop, 3000, 200);
  ctx.lineCap = 'round'; const r = rng(3);
  for (let i = 0; i < 34; i++) { const x = ((r() * 2400 + t * 70) % 2400) - 900, y = TR.creekTop + 14 + r() * 170; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 35, y - 5, x + 70 + r() * 40, y); ctx.lineWidth = 3 + r() * 3; ctx.strokeStyle = `rgba(240,220,180,${.3 + r() * .35})`; ctx.stroke(); }
  line(ctx, -900, TR.creekTop, 2100, TR.creekTop, 5);
  ctx.fillStyle = '#3a3020'; ctx.fillRect(-900, TR.ground + 60, 3000, TR.creekTop - TR.ground - 60);
  // far bank beyond the creek (lower: we look across it)
  ctx.fillStyle = '#2c3a22'; ctx.fillRect(-900, TR.creekTop + 200, 3000, 1200);
  if (o.front) o.front(ctx);
  // light shafts
  if (mid) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const x = 120 + i * 300 + Math.sin(t * .3 + i) * 20; ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 90, -50); ctx.lineTo(x - 140, 1400); ctx.lineTo(x - 300, 1400); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,170,.12)'; ctx.fill(); } ctx.restore(); }
}
// ---------- the rapids at dusk ----------
// side view: steep slope behind (top), rocky bank strip (ground y 1040), white water in front (below)
const RP = { ground: 1040, water: 1100 };
function rapids(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .05); grad(ctx, SKY.dusk, -300, 700);
  applyCam(ctx, cam, .15); jungleBand(ctx, 300, 260, '#3a2a4a', 31);
  applyCam(ctx, cam, .4);
  // steep slope rising behind (inland, uphill to the left)
  ctx.beginPath(); ctx.moveTo(-700, 1040); ctx.lineTo(-700, 200); ctx.quadraticCurveTo(300, 380, 1500, 980); ctx.lineTo(1500, 1040); ctx.closePath(); fillStroke(ctx, '#2a3a2a', 5);
  const r = rng(6); for (let i = 0; i < 26; i++) { const x = -600 + r() * 1700, y = 260 + (x + 600) * .45 + r() * 200; if (y < 1000) tree(ctx, x, y + 60, 140 + r() * 80, 16, { seed: 60 + i, cw: 110, leaf: ['#2f4a34', '#38563a', '#26402c'][i % 3], trunk: '#2a2018', ink: 3 }); }
  applyCam(ctx, cam, 1);
  // rocky bank + path to the right (downstream)
  ctx.beginPath(); ctx.moveTo(-900, RP.ground - 10); for (let x = -900; x <= 2100; x += 80) ctx.lineTo(x, RP.ground - 10 + Math.sin(x * .02) * 8); ctx.lineTo(2100, RP.water + 30); ctx.lineTo(-900, RP.water + 30); ctx.closePath(); fillStroke(ctx, '#5a4a40', 5);
  ctx.fillStyle = 'rgba(160,120,90,.5)'; ctx.fillRect(500, RP.ground - 8, 1600, 14);
  if (o.mid) o.mid(ctx);
  // water
  rapidsWater(ctx, t, RP.water);
  if (o.front) o.front(ctx);
}
function rapidsWater(ctx, t, y0) {
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 900); g.addColorStop(0, '#2e3a4a'); g.addColorStop(1, '#141a24'); ctx.fillStyle = g; ctx.fillRect(-900, y0, 3000, 2000);
  const r = rng(11);
  // rocks
  for (let i = 0; i < 9; i++) { const x = -200 + i * 170 + r() * 60, y = y0 + 80 + r() * 600, rw = 60 + r() * 60; ellipse(ctx, x, y, rw, rw * .5); fillStroke(ctx, '#3a3640', 5); ellipse(ctx, x - rw * .2, y - rw * .15, rw * .5, rw * .2); ctx.fillStyle = 'rgba(255,190,140,.25)'; ctx.fill();
    // white water piling on the rock
    for (let k = 0; k < 5; k++) { const ph = (t * 2.2 + k * .23 + i * .37) % 1; ellipse(ctx, x - rw * (1.1 - ph * .2) + k * 14, y - rw * .3 + Math.sin(ph * 9) * 6, 44 * (1 - ph * .4), 20, 0); ctx.fillStyle = `rgba(240,245,250,${.85 - ph * .5})`; ctx.fill(); } }
  // streaks of foam rushing right
  for (let i = 0; i < 14; i++) { const yy = y0 + 30 + i * 60 + Math.sin(t * 3 + i) * 8; ctx.beginPath(); for (let x = -900; x <= 2100; x += 40) { const k = Math.sin(x * .02 + t * 6 + i * 1.7) * 10; x === -900 ? ctx.moveTo(x, yy + k) : ctx.lineTo(x, yy + k); } ctx.lineWidth = 14 + (i % 3) * 6; ctx.strokeStyle = `rgba(235,242,250,${.28 + (i % 4) * .08})`; ctx.stroke(); }
  for (let i = 0; i < 160; i++) { const yy = y0 + 10 + r() * 900; const sp = 260 + r() * 300; const x = ((r() * 2600 + t * sp) % 2600) - 900; const len = 40 + r() * 120; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + len / 2, yy - 8, x + len, yy); ctx.lineWidth = 3 + r() * 6; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(235,240,248,${.35 + r() * .5})`; ctx.stroke(); }
  // spray along the edge
  for (let i = 0; i < 40; i++) { const x = -900 + i * 75 + Math.sin(t * 5 + i) * 10, y = y0 + Math.sin(t * 7 + i * 1.7) * 6; circle(ctx, x, y, 10 + (i % 3) * 5); ctx.fillStyle = 'rgba(240,245,250,.8)'; ctx.fill(); }
}
// ---------- map insert ----------
function mapInsert(ctx, lt) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1a1712'; ctx.fillRect(0, 0, W, H);
  const k = easeOut(clamp(lt / .4));
  ctx.translate(540, 740); ctx.scale(.78 + .07 * k, .78 + .07 * k); ctx.rotate(-.02);
  rrect(ctx, -430, -560, 860, 1080, 18); fillStroke(ctx, '#e9dfc4', 8);
  ctx.save(); rrect(ctx, -430, -560, 860, 1080, 18); ctx.clip(); ctx.fillStyle = 'rgba(120,150,90,.35)'; for (let i = 0; i < 40; i++) { const r = rng(i + 3); ellipse(ctx, -430 + r() * 860, -560 + r() * 1080, 40 + r() * 60, 30 + r() * 40); ctx.fill(); } ctx.restore();
  // Rio Negro across the top
  ctx.beginPath(); ctx.moveTo(-430, -420); ctx.quadraticCurveTo(0, -470, 430, -400); ctx.lineWidth = 70; ctx.strokeStyle = '#3a3a48'; ctx.stroke();
  text(ctx, 'RIO NEGRO', 220, -430, 28, '#e9dfc4', INK, 0, 'Poppins', 700);
  // creek winding down
  const pd = clamp((lt - .3) / 1.2);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-40, -430); ctx.bezierCurveTo(160, -250, -200, -60, 60, 90); ctx.bezierCurveTo(240, 210, -120, 300, 20, 400);
  ctx.setLineDash([2000]); ctx.lineDashOffset = 2000 * (1 - pd); ctx.lineWidth = 18; ctx.strokeStyle = '#2f5f8a'; ctx.stroke(); ctx.restore();
  // station
  rrect(ctx, -150, -400, 70, 50, 6); fillStroke(ctx, '#8a6444', 5); text(ctx, 'STATION', -115, -320, 26, INK, INK, 0, 'Poppins', 700);
  // dotted route from the hut's back into the trees, then along the creek
  ctx.save(); ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.moveTo(-160, -370); ctx.quadraticCurveTo(-240, -330, -150, -250); ctx.bezierCurveTo(60, -180, -150, -40, 20, 80);
  ctx.lineWidth = 7; ctx.strokeStyle = '#d33a2f'; ctx.globalAlpha = clamp((lt - .6) / .4); ctx.stroke(); ctx.restore();
  // Santa Rita
  const sa = clamp((lt - 1.1) / .3);
  ctx.globalAlpha = sa;
  circle(ctx, 20, 420, 22); fillStroke(ctx, '#d8d0b8', 5);
  text(ctx, 'SANTA RITA', 20, 480, 34, INK, INK, 0, 'Poppins', 700);
  // boat icon (Rai's boat is there)
  ctx.save(); ctx.translate(-150, 410); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(28, 18); ctx.lineTo(-28, 18); ctx.closePath(); fillStroke(ctx, '#e07b39', 4); line(ctx, 0, 0, 0, -36, 4); ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(26, -8); ctx.lineTo(2, -8); ctx.closePath(); fillStroke(ctx, '#f6f2ea', 3); ctx.restore();
  // radio icon crossed out (went quiet)
  ctx.save(); ctx.translate(180, 410); rrect(ctx, -30, -20, 60, 40, 6); fillStroke(ctx, '#555', 4); circle(ctx, 12, 0, 9); ctx.fillStyle = '#ccc'; ctx.fill(); line(ctx, -18, -20, -26, -46, 4);
  line(ctx, -40, -50, 40, 30, 10, '#d33a2f'); line(ctx, 40, -50, -40, 30, 10, '#d33a2f'); ctx.restore();
  ctx.globalAlpha = 1;
  ctx.restore();
}
