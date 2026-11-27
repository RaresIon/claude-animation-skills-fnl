// ---------- world-space stick rig: every limb is solved from its socket, so nothing can come loose ----------
// person({x, y (ground under the feet), s (height px), flip (1 faces right), crouch 0..1, lean (rad, forward +),
//         feet:{F:[dx,dy],B:[dx,dy]} units from the ground point (dx forward), hands:{F:..., B:...},
//         headTilt, look, face, kind:'bia'|'rai'|'caio'|'inf', ...})
// hands: [dx,dy] units from the ground point (dx forward), or {w:[X,Y]} world point, or {sh:[dx,dy]} units from the shoulder.
const SKIN_INF = '#9aa29c', SKIN_INF_SH = '#7c847f', LIMB_INF = '#3b403d';
function solve2(P, T, a, b, pick) {
  // two-bone IK in world space; returns the elbow/knee. pick(e1,e2) chooses the bend
  let vx = T[0] - P[0], vy = T[1] - P[1]; let d = Math.hypot(vx, vy) || 1e-4;
  const md = (a + b) * .998; let k = 1; if (d > md) { k = md / d; d = md; }
  d = Math.max(d, Math.abs(a - b) + 1e-3);
  const base = Math.atan2(vy, vx);
  const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const e1 = [P[0] + Math.cos(base + al) * a, P[1] + Math.sin(base + al) * a];
  const e2 = [P[0] + Math.cos(base - al) * a, P[1] + Math.sin(base - al) * a];
  const E = pick(e1, e2);
  // end effector actually reached (clamped when out of reach)
  const ang = Math.atan2(T[1] - E[1], T[0] - E[0]);
  const Tr = k < 1 ? [P[0] + vx * k, P[1] + vy * k] : T;
  const end = [E[0] + Math.cos(Math.atan2(Tr[1] - E[1], Tr[0] - E[0])) * b, E[1] + Math.sin(Math.atan2(Tr[1] - E[1], Tr[0] - E[0])) * b];
  return [E, end];
}
// walking: distance-driven so the planted foot never slides. Returns feet offsets + bob.
function gait(dist, o = {}) {
  const S = o.stride || .16, lift = o.lift || .05, drag = o.drag || 0;
  const ph = dist / (2 * S);
  const foot = (phi, dragK) => {
    const c = ((ph + phi) % 1 + 1) % 1;
    if (c < .5) return [S / 2 - (c / .5) * S, 0];
    const k = (c - .5) / .5;
    return [-S / 2 + ease(k) * S, -lift * (1 - dragK) * Math.sin(Math.PI * k)];
  };
  return { feet: { F: foot(0, 0), B: foot(.5, drag) }, bob: -Math.abs(Math.sin(2 * Math.PI * ph)) * (o.bobAmt || .012), ph };
}
function rig(o) {
  const s = o.s, f = o.flip || 1, c = o.crouch || 0;
  const L = (o.lean || 0) * f;
  const hipH = (.30 - .13 * c) - (o.bob || 0);
  const hip = [o.x + (o.hipDx || 0) * s * f, o.y - hipH * s];
  const T = (lx, ly) => { const vx = lx * f * s, vy = ly * s; return [hip[0] + Math.cos(L) * vx - Math.sin(L) * vy, hip[1] + Math.sin(L) * vx + Math.cos(L) * vy]; };
  const G = (d) => [o.x + d[0] * s * f, o.y + d[1] * s];
  const feet = o.feet || { F: [.06, 0], B: [-.05, 0] };
  const legs = {};
  for (const k of ['F', 'B']) {
    const sock = T(k === 'F' ? .04 : -.04, 0);
    const tgt = G(feet[k]);
    const [knee, foot] = solve2(sock, tgt, .158 * s, .158 * s, (a, b) => ((a[0] - b[0]) * f > 0 ? a : b));
    legs[k] = [sock, knee, foot];
  }
  const al = o.armLen || 1;
  const sh = { F: T(.085, -.235), B: T(-.085, -.235) };
  const arms = {};
  const hands = o.hands || {};
  for (const k of ['F', 'B']) {
    let h = hands[k];
    let tgt;
    if (!h) h = k === 'F' ? [.11, -.06] : [-.09, -.06];
    if (h.w) tgt = h.w; else if (h.sh) tgt = [sh[k][0] + h.sh[0] * s * f, sh[k][1] + h.sh[1] * s]; else tgt = G(h);
    const up = h.elbowUp ? 1 : 0;
    const [el, hand] = solve2(sh[k], tgt, .145 * s * al, .135 * s * al, (a, b) => {
      if (h.elbowOut != null) return ((a[0] - b[0]) * f * h.elbowOut > 0 ? a : b);
      return (up ? (a[1] < b[1]) : (a[1] > b[1])) ? a : b;
    });
    arms[k] = [sh[k], el, hand];
  }
  const head = T(0, -.47);
  return { o, s, f, L, hip, T, legs, arms, head, hr: .19 * s, neck: T(0, -.33) };
}
function limb(ctx, pts, w, col) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
const LOOK = {
  bia: { shirt: '#86a982', hat: 'wide', hatCol: '#c8a165' },
  rai: { shirt: '#e9e2cf', vest: '#e07b39', hat: 'straw', hatCol: '#dcc278', barefoot: true, stubble: true },
  caio: { shirt: '#4f8bd0', hoodie: '#8b8d94', glasses: true, pack: '#d33a2f' },
  inf: { shirt: '#5f6a70' },
};
function person(ctx, o) {
  const R = rig(o), s = R.s, f = R.f, inf = o.kind === 'inf';
  const lk = Object.assign({}, LOOK[o.kind || 'bia'], o.look2 || {});
  const ink = inf ? LIMB_INF : INK, lw = .028 * s;
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  // contact shadow
  if (o.shadow !== false) { ellipse(ctx, o.x, o.y + .005 * s, .2 * s, .032 * s); ctx.fillStyle = o.shadowCol || 'rgba(10,10,20,.28)'; ctx.fill(); }
  // backpack (behind everything)
  if (lk.pack && !o.back) {
    ctx.save(); ctx.translate(...R.T(-.13, -.17)); ctx.rotate(R.L);
    rrect(ctx, -.075 * s, -.11 * s, .15 * s, .2 * s, .04 * s); fillStroke(ctx, lk.pack, .016 * s);
    ctx.fillStyle = '#fff'; ctx.fillRect(-.012 * s, -.045 * s, .024 * s, .07 * s); ctx.fillRect(-.035 * s, -.022 * s, .07 * s, .024 * s);
    ctx.restore();
  }
  // legs (behind torso)
  for (const k of ['B', 'F']) {
    const p = R.legs[k]; limb(ctx, p, lw, ink);
    const ft = p[2];
    ellipse(ctx, ft[0] + .02 * s * f, ft[1] + .002 * s, .04 * s, .02 * s);
    ctx.fillStyle = lk.barefoot ? '#c79a72' : ink; ctx.fill(); if (lk.barefoot) { ctx.lineWidth = .01 * s; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  // back arm
  if (o.propB) o.propB(ctx, R.arms.B, R, 'behind');
  limb(ctx, R.arms.B, lw, ink); handDot(ctx, R, 'B', ink);
  if (o.propB) o.propB(ctx, R.arms.B, R, 'front');
  // torso
  ctx.save(); ctx.translate(...R.hip); ctx.rotate(R.L); ctx.scale(s * f, s);
  const tw = .24, tTop = -.33, tBot = .03;
  const torso = () => { ctx.beginPath(); ctx.roundRect(-tw / 2, tTop, tw, tBot - tTop, [.1, .1, .11, .11]); };
  torso(); ctx.fillStyle = lk.shirt; ctx.fill();
  ctx.save(); torso(); ctx.clip();
  if (lk.vest) { ctx.fillStyle = lk.vest; ctx.fillRect(-tw, tTop, tw * .78, 1); ctx.fillRect(tw * .3, tTop, tw, 1); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-tw / 2, -.12, tw, .018); }
  if (lk.hoodie) { ctx.fillStyle = lk.hoodie; ctx.fillRect(-tw, tTop, tw * .72, 1); ctx.fillRect(tw * .38, tTop, tw, 1); ctx.fillStyle = '#e8e8ea'; ctx.fillRect(-.03, -.31, .01, .12); }
  if (o.kind === 'bia') { // binocular strap + binoculars
    ctx.beginPath(); ctx.moveTo(-.1, -.32); ctx.lineTo(.07, -.1); ctx.lineWidth = .014; ctx.strokeStyle = '#3a2a20'; ctx.stroke();
    rrect(ctx, .03, -.13, .08, .05, .012); ctx.fillStyle = '#2a2a2e'; ctx.fill();
  }
  if (o.kind === 'caio') { ctx.beginPath(); ctx.moveTo(-.11, -.3); ctx.lineTo(-.05, .0); ctx.lineWidth = .02; ctx.strokeStyle = '#a32a22'; ctx.stroke(); }
  if (inf) { // torn hem + stains of dirt (no gore)
    ctx.fillStyle = 'rgba(0,0,0,.28)'; path(ctx, [[-.12, -.05], [-.06, -.09], [-.08, -.03], [-.03, -.01], [-.12, .04]]); ctx.fill();
    path(ctx, [[.05, -.25], [.09, -.2], [.06, -.18], [.1, -.13], [.04, -.16]]); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-tw, tTop, tw * 2, .05);
  }
  ctx.fillStyle = 'rgba(20,10,30,.18)'; ctx.fillRect(tw * .12, tTop, tw, 1);
  ctx.restore();
  torso(); ctx.lineWidth = .017; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
  if (lk.pack && o.back) {
    ctx.save(); ctx.translate(...R.T(0, -.15)); ctx.rotate(R.L);
    rrect(ctx, -.1 * s, -.13 * s, .2 * s, .24 * s, .05 * s); fillStroke(ctx, lk.pack, .016 * s);
    ctx.fillStyle = '#fff'; ctx.fillRect(-.014 * s, -.06 * s, .028 * s, .09 * s); ctx.fillRect(-.045 * s, -.03 * s, .09 * s, .028 * s);
    ctx.restore();
  }
  // head
  drawHead(ctx, R, o, lk);
  // front arm (over torso)
  if (o.propF) o.propF(ctx, R.arms.F, R, 'behind');
  limb(ctx, R.arms.F, lw, ink); handDot(ctx, R, 'F', ink);
  if (o.propF) o.propF(ctx, R.arms.F, R, 'front');
  if (o.after) o.after(ctx, R);
  ctx.restore();
  return R;
}
function handDot(ctx, R, k, ink) {
  const h = R.arms[k][2], s = R.s, o = R.o;
  if (o.kind === 'inf' && o.claw && o.claw[k]) { infHand(ctx, h, R.arms[k][1], s, o.claw[k]); return; }
  if (o.palm && o.palm[k]) { // open palm (covering a mouth): an oval with fingers, joined to the wrist
    const e = R.arms[k][1]; const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(a);
    ellipse(ctx, .03 * s, 0, .05 * s, .038 * s); fillStroke(ctx, '#f3ede2', .012 * s);
    for (let i = -1; i <= 1; i++) line(ctx, .05 * s, i * .02 * s, .085 * s, i * .022 * s, .016 * s, '#f3ede2');
    ctx.restore();
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(a); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(.05 * s, i * .02 * s); ctx.lineTo(.085 * s, i * .022 * s); ctx.lineWidth = .004 * s; ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.stroke(); } ctx.restore();
    return;
  }
  circle(ctx, h[0], h[1], .03 * s); ctx.fillStyle = ink; ctx.fill();
}
// grey infected hand with long stiff fingers; open 0..1
function infHand(ctx, h, el, s, open = 1) {
  const a = Math.atan2(h[1] - el[1], h[0] - el[0]);
  const fx = Math.cos(a) >= 0 ? 1 : -1;            // which way the arm points
  ctx.save(); ctx.translate(h[0], h[1]);
  ellipse(ctx, 0, 0, .034 * s, .03 * s, a); fillStroke(ctx, SKIN_INF, .01 * s);
  for (let i = 0; i < 4; i++) {
    // fingers hang forward and down from the wrist, slightly splayed, bent at the knuckle
    const base = a * .35 + fx * (.15 + i * .2 * (.4 + open * .6)) + (fx > 0 ? .5 : Math.PI - .5) * 0;
    const dir0 = fx > 0 ? .35 + i * .22 * (.5 + open * .5) : Math.PI - .35 - i * .22 * (.5 + open * .5);
    const L1 = (.04 + (i === 1 || i === 2 ? .01 : 0)) * s, L2 = .035 * s;
    const x0 = Math.cos(a) * .02 * s, y0 = Math.sin(a) * .02 * s + (i - 1.5) * .006 * s;
    const mx = x0 + Math.cos(dir0) * L1, my = y0 + Math.sin(dir0) * L1;
    const d2 = dir0 + fx * (.5 + (1 - open) * .6);
    const ex = mx + Math.cos(d2) * L2, ey = my + Math.sin(d2) * L2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = .022 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .012 * s; ctx.strokeStyle = SKIN_INF; ctx.stroke();
  }
  ctx.restore();
}
function drawHead(ctx, R, o, lk) {
  const s = R.s, f = R.f, inf = o.kind === 'inf';
  ctx.save(); ctx.translate(...R.head); ctx.rotate(R.L + (o.headTilt || 0) * f); ctx.scale(s * f, s);
  const hr = .19;
  // hair bun behind (Bia)
  if (o.kind === 'bia') { for (const [bx, by, br] of [[-.17, .02, .07], [-.21, -.03, .055], [-.2, .07, .05], [-.14, -.08, .06]]) { circle(ctx, bx, by, br); fillStroke(ctx, '#2e2320', .012); } }
  circle(ctx, 0, 0, hr); ctx.fillStyle = inf ? SKIN_INF : HEAD; ctx.fill();
  ctx.save(); circle(ctx, 0, 0, hr); ctx.clip();
  ctx.beginPath(); ctx.arc(0, 0, hr + .01, 0, TAU); ctx.arc(-.045, -.04, hr, 0, TAU, true); ctx.fillStyle = inf ? SKIN_INF_SH : HEAD_SH; ctx.fill();
  if (lk.stubble) { ctx.fillStyle = '#9b958c'; const r = rng(4); for (let i = 0; i < 26; i++) { circle(ctx, .02 + (r() - .3) * .2, .1 + r() * .07, .006); ctx.fill(); } }
  if (inf) { ctx.strokeStyle = 'rgba(60,70,64,.5)'; ctx.lineWidth = .008; ctx.beginPath(); ctx.moveTo(.05, -.15); ctx.lineTo(.08, -.09); ctx.lineTo(.06, -.05); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-.11, .05); ctx.lineTo(-.07, .09); ctx.stroke(); }
  ctx.restore();
  circle(ctx, 0, 0, hr); ctx.lineWidth = .017; ctx.strokeStyle = INK; ctx.stroke();
  if (o.back) { if (o.kind === 'bia') { circle(ctx, 0, .03, .08); fillStroke(ctx, '#2e2320', .012); } if (inf) { ctx.strokeStyle = 'rgba(40,50,46,.5)'; ctx.lineWidth = .012; ctx.beginPath(); ctx.moveTo(-.05, .05); ctx.lineTo(.02, .12); ctx.stroke(); } }
  else if (inf) infFace(ctx, hr, o);
  else {
    const fc = Object.assign({ turn: .35 }, o.face || {});
    drawFace(ctx, 0, 0, hr, fc, { t: o.t || 0 }, null);
    if (fc.talk != null) { const m = Math.abs(Math.sin(fc.talk * 18)) * .03; ellipse(ctx, fc.turn * .06, .09, .03, .006 + m); fillStroke(ctx, '#5a1e24', .011); }
    if (lk.glasses) { for (const sd of [-1, 1]) { circle(ctx, sd * .072 + fc.turn * .06, -.005, .056); ctx.lineWidth = .014; ctx.strokeStyle = INK; ctx.stroke(); } line(ctx, -.016 + fc.turn * .06, -.01, .016 + fc.turn * .06, -.01, .012); }
    if (o.sweat) sweat(ctx, .19, -.1, .05, o.sweat);
  }
  // hats
  if (lk.hat === 'wide') {
    ctx.beginPath(); ctx.ellipse(0, -.13, .33, .06, 0, 0, TAU); fillStroke(ctx, lk.hatCol, .015);
    ctx.beginPath(); ctx.moveTo(-.16, -.14); ctx.quadraticCurveTo(-.15, -.31, 0, -.31); ctx.quadraticCurveTo(.15, -.31, .16, -.14); ctx.closePath(); fillStroke(ctx, lk.hatCol, .015);
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(-.158, -.19, .316, .035);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -.13, .33, .06, 0, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(40,20,0,.2)'; ctx.fillRect(-.4, -.13, .8, .1); ctx.restore();
  } else if (lk.hat === 'straw') {
    ctx.beginPath(); const n = 22; for (let i = 0; i <= n; i++) { const a = i / n * TAU; const rr = 1 + (i % 2 ? .1 : -.04); const px = Math.cos(a) * .34 * rr, py = -.12 + Math.sin(a) * .07 * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); fillStroke(ctx, lk.hatCol, .014);
    ctx.beginPath(); ctx.moveTo(-.15, -.13); ctx.lineTo(-.12, -.28); ctx.quadraticCurveTo(0, -.32, .12, -.28); ctx.lineTo(.15, -.13); ctx.closePath(); fillStroke(ctx, lk.hatCol, .014);
    ctx.strokeStyle = 'rgba(120,90,30,.6)'; ctx.lineWidth = .008; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * .04, -.14); ctx.lineTo(i * .035, -.28); ctx.stroke(); }
    ctx.fillStyle = '#8a3a22'; ctx.fillRect(-.148, -.17, .296, .025);
  }
  ctx.restore();
}
function infFace(ctx, hr, o) {
  // milky, staring eyes in dark sunken sockets under a heavy brow shadow; slack, half-open jaw. No pupils.
  const fc = o.face || {}; const turn = fc.turn != null ? fc.turn : .3;
  ctx.save(); circle(ctx, 0, 0, hr); ctx.clip();
  const g0 = ctx.createLinearGradient(0, -hr, 0, .02); g0.addColorStop(0, 'rgba(25,30,28,.55)'); g0.addColorStop(1, 'rgba(25,30,28,0)'); ctx.fillStyle = g0; ctx.fillRect(-hr, -hr, hr * 2, hr);
  ctx.fillStyle = 'rgba(40,50,46,.35)';
  for (const sd of [-1, 1]) { ellipse(ctx, sd * .1 + turn * .05, .08, .03, .05, sd * .3); ctx.fill(); }
  ctx.restore();
  for (const sd of [-1, 1]) {
    const x = sd * .074 + turn * .06, y = -.006, rr = .047;
    ellipse(ctx, x, y + .004, rr + .02, rr + .014); ctx.fillStyle = 'rgba(22,26,24,.7)'; ctx.fill();
    ctx.save(); ctx.shadowColor = 'rgba(235,255,240,.9)'; ctx.shadowBlur = 12;
    ellipse(ctx, x, y + .006, rr, rr * .62, sd * -.12); ctx.fillStyle = '#f2f6ef'; ctx.fill(); ctx.restore();
    ellipse(ctx, x, y + .006, rr, rr * .62, sd * -.12); ctx.lineWidth = .011; ctx.strokeStyle = INK; ctx.stroke();
  }
  const mo = fc.mouth != null ? fc.mouth : .5;
  const mx = turn * .06 + .006, my = .11;
  ctx.save(); ctx.translate(mx, my); ctx.rotate(-.18);
  ctx.beginPath(); ctx.moveTo(-.05, -.004); ctx.lineTo(-.02, -.01); ctx.lineTo(.01, -.006); ctx.lineTo(.045, -.012);
  ctx.quadraticCurveTo(.03, .012 + mo * .018, .0, .014 + mo * .02); ctx.quadraticCurveTo(-.035, .014 + mo * .012, -.05, -.004);
  fillStroke(ctx, '#140e10', .011);
  ctx.fillStyle = '#d9d6c4'; for (const tx of [-.028, -.008, .014]) ctx.fillRect(tx, -.009, .012, .008);
  ctx.restore();
}
// ---------- Pipoca the capuchin ----------
// sits at (x,y) = seat point; s = size (about 1/3 of a person). returns mouth + hands for contact.
function pipoca(ctx, o) {
  const s = o.s, f = o.flip || 1, t = o.t || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * f, s); ctx.rotate(o.lean || 0);
  // tail: curled S
  ctx.beginPath(); ctx.moveTo(-.12, -.05);
  const tw = Math.sin(t * 2) * .04 + (o.tailUp || 0);
  ctx.bezierCurveTo(-.45, .05, -.5, -.35 - tw, -.32, -.48 - tw); ctx.quadraticCurveTo(-.22, -.55 - tw, -.24, -.44 - tw);
  ctx.lineWidth = .065; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .04; ctx.strokeStyle = '#7a4a2a'; ctx.stroke();
  // legs
  ellipse(ctx, .06, -.02, .1, .05); fillStroke(ctx, '#6a3f24', .025);
  // body
  ellipse(ctx, 0, -.2, .17, .22, .15); fillStroke(ctx, '#7a4a2a', .03);
  ctx.save(); ellipse(ctx, 0, -.2, .17, .22, .15); ctx.clip(); ellipse(ctx, .07, -.14, .09, .14); ctx.fillStyle = '#c99a6a'; ctx.fill(); ctx.restore();
  // head
  const hx = .1 + (o.peer || 0) * .08, hy = -.5 + (o.stiff || 0) * -.03;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate((o.headTilt || 0));
  circle(ctx, 0, 0, .19); fillStroke(ctx, '#7a4a2a', .03);
  // ears
  for (const sd of [-1, 1]) { circle(ctx, sd * .18, .0, .05); fillStroke(ctx, '#e8cfa6', .02); }
  // cream face
  ellipse(ctx, .02, .04, .14, .135); ctx.fillStyle = '#f1dcb5'; ctx.fill();
  // black cap of fur
  ctx.beginPath(); ctx.arc(0, 0, .19, Math.PI * 1.08, Math.PI * 1.92); ctx.quadraticCurveTo(0, -.09, -.18, -.05); ctx.closePath(); ctx.fillStyle = '#1d1612'; ctx.fill();
  if (o.stiff > .5) { ctx.lineCap = 'round'; for (const [a, l] of [[-2.2, .1], [-1.57, .12], [-.9, .1]]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * .25, Math.sin(a) * .25); ctx.lineTo(Math.cos(a) * (.25 + l), Math.sin(a) * (.25 + l)); ctx.lineWidth = .035; ctx.strokeStyle = '#e8463a'; ctx.stroke(); } }
  if (o.stiff) { ctx.strokeStyle = '#1d1612'; ctx.lineWidth = .02; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * .06, -.17); ctx.lineTo(i * .075, -.17 - .07 * o.stiff); ctx.stroke(); } }
  circle(ctx, 0, 0, .19); ctx.lineWidth = .03; ctx.strokeStyle = INK; ctx.stroke();
  // eyes
  const lx = (o.look || [1, 0])[0] * .015, ly = (o.look || [0, 0])[1] * .015;
  ctx.translate((o.peer || 0) * .05, 0);
  const er = o.wide ? .04 : .032;
  for (const sd of [-1, 1]) { circle(ctx, .03 + sd * .06, .0, er); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); circle(ctx, .03 + sd * .06 + lx, ly, o.wide ? .014 : .02); ctx.fillStyle = INK; ctx.fill(); }
  // mouth
  const mo = o.mouth || 0;
  if (mo > .05) { ellipse(ctx, .04, .1, .03 + mo * .02, .01 + mo * .045); fillStroke(ctx, '#5a1e24', .012); }
  else { ctx.beginPath(); ctx.moveTo(.0, .1); ctx.quadraticCurveTo(.04, .115, .08, .1); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
  // red collar
  ctx.beginPath(); ctx.ellipse(hx - .02, hy + .2, .11, .035, .1, 0, TAU); fillStroke(ctx, '#d8312b', .02);
  circle(ctx, hx + .04, hy + .24, .022); fillStroke(ctx, '#f2c230', .01);
  // arms
  const arm = o.arms || 'down';
  ctx.lineWidth = .05; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (arm === 'brim') { ctx.beginPath(); ctx.moveTo(.08, -.3); ctx.lineTo(.25, -.2); ctx.lineTo(.32, -.06); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-.04, -.3); ctx.lineTo(-.18, -.16); ctx.lineTo(-.22, -.04); ctx.stroke(); }
  else if (arm === 'grip') { ctx.beginPath(); ctx.moveTo(.08, -.3); ctx.lineTo(.22, -.25); ctx.lineTo(.3, -.3); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(.06, -.3); ctx.lineTo(.14, -.16); ctx.lineTo(.12, -.04); ctx.stroke(); }
  ctx.restore();
  // world-space mouth position (for a hand to cover it)
  const c = Math.cos(o.lean || 0), sn = Math.sin(o.lean || 0);
  const mx = (hx + .04) , my = (hy + .1);
  return { mouth: [o.x + (c * mx - sn * my) * s * f, o.y + (sn * mx + c * my) * s], head: [o.x + hx * s * f, o.y + hy * s] };
}
// ---------- the quiet ones: stiff, hunched, head tilted, lurching ----------
const INF_SHIRTS = ['#5f6a70', '#6e5d4c', '#55604b', '#74686a', '#4d5560', '#6b6450', '#5a4f57'];
// o: x,y,s,flip,t, dist (walk distance in units; omit for idle sway), reach 0..1, ph (personal phase), id (shirt)
function quiet(ctx, o) {
  const t = o.t || 0, ph = o.ph || 0, r = o.reach == null ? .6 : o.reach;
  let feet, bob = 0;
  if (o.dist != null) { const g = gait(o.dist, { stride: .12, drag: .75, lift: .04, bobAmt: .02 }); feet = g.feet; bob = g.bob; }
  else feet = { F: [.07, 0], B: [-.06, 0] };
  const sway = Math.sin(t * 1.3 + ph) * .025;
  const q = Object.assign({}, o, {
    kind: 'inf', feet, bob, hipDx: o.dist != null ? 0 : sway,
    lean: (o.lean != null ? o.lean : .2) + Math.sin(t * 1.7 + ph) * .05,
    headTilt: (o.tilt != null ? o.tilt : .32) + Math.sin(t * 1.1 + ph * 2) * .08,
    armLen: 1.08,
    hands: o.hands || {
      F: { sh: [lerp(.02, .23, r) + Math.sin(t * 1.4 + ph) * .01, lerp(.26, .03, r)] },
      B: { sh: [lerp(-.03, .18, r), lerp(.26, .08, r) + Math.sin(t * 1.2 + ph) * .01] },
    },
    claw: { F: .5, B: .4 },
    look2: { shirt: INF_SHIRTS[(o.id || 0) % INF_SHIRTS.length] },
    face: { turn: o.turn != null ? o.turn : .35, mouth: .45 + Math.sin(t * .9 + ph) * .12 },
  });
  return person(ctx, q);
}

// ---------- props ----------
function machete(ctx, arm, s, ang = null) {
  const [, el, h] = arm; const a = ang != null ? ang : Math.atan2(h[1] - el[1], h[0] - el[0]);
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(a);
  rrect(ctx, -.03 * s, -.018 * s, .07 * s, .036 * s, .01 * s); fillStroke(ctx, '#3a2418', .01 * s);
  ctx.beginPath(); ctx.moveTo(.04 * s, -.02 * s); ctx.lineTo(.34 * s, -.035 * s); ctx.quadraticCurveTo(.4 * s, -.01 * s, .37 * s, .03 * s); ctx.lineTo(.04 * s, .02 * s); ctx.closePath(); fillStroke(ctx, '#c9ccd2', .01 * s);
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(.06 * s, -.015 * s, .26 * s, .008 * s);
  ctx.restore();
}
function notebook(ctx, x, y, s, rot = 0, txt = '06:29') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -.09 * s, -.06 * s, .18 * s, .12 * s, .01 * s); fillStroke(ctx, '#f5c518', .01 * s);
  rrect(ctx, -.08 * s, -.05 * s, .16 * s, .1 * s, .006 * s); ctx.fillStyle = '#fffbea'; ctx.fill();
  for (let i = 0; i < 3; i++) line(ctx, -.07 * s, (-.03 + i * .022) * s, .02 * s, (-.03 + i * .022) * s, .004 * s, '#9aa');
  ctx.font = `700 ${.034 * s}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c0392b'; ctx.fillText(txt, .0, .035 * s);
  ctx.restore();
}
function bottle(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -.03 * s, -.09 * s, .06 * s, .14 * s, .02 * s); fillStroke(ctx, 'rgba(160,210,240,.85)', .009 * s);
  rrect(ctx, -.018 * s, -.115 * s, .036 * s, .03 * s, .006 * s); fillStroke(ctx, '#2f6fa8', .008 * s);
  ctx.restore();
}
