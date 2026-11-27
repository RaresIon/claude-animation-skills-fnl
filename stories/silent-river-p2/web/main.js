// ---------- compositor: shots, transitions, captions, grade ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const WARP = null;
function warpMap(x, from, to) { const A = WARP.anchors; if (x <= A[0][from]) return x - A[0][from] + A[0][to]; for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1][from]) { const k = (x - A[i][from]) / (A[i + 1][from] - A[i][from]); return A[i][to] + k * (A[i + 1][to] - A[i][to]); } const L = A[A.length - 1]; return x - L[from] + L[to]; }
const toOld = t => WARP ? warpMap(t, 1, 0) : t, toNew = t => WARP ? warpMap(t, 0, 1) : t;
const DUR = WARP ? WARP.new_end + 0.6 : SHOTS[SHOTS.length - 1].end;
window.SHOT_SPANS = SHOTS.map((s, i) => [toNew(s.start), i === SHOTS.length - 1 ? DUR : toNew(s.end)]);
const TOTAL_FRAMES = Math.round(DUR * FPS);

// grain tiles
const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

// captions: 3 words at a time, one emphasised word, never across a sentence
const CHUNKS = (() => {
  // 3 words at a time within each voiced sentence (no orphans: 4 -> 2+2, 7 -> 3+2+2)
  const lines = []; WORDS.forEach(w => { (lines[w.line] = lines[w.line] || []).push(w); });
  const ch = [];
  // split each voiced line at sentence ends, then 3 words at a time
  lines.forEach(L => { if (!L) return; const sents = []; let cur = []; L.forEach(w => { cur.push(w); if (/[.?!]$/.test(w.w)) { sents.push(cur); cur = []; } }); if (cur.length) sents.push(cur);
    sents.forEach(p => { for (let i = 0; i < p.length; i += 3) { const ws = p.slice(i, i + 3); ch.push({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e }); } }); });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .6 ? n.s : c.e + .3; });
  const EMPH = window.EMPH || [];
  ch.forEach(c => {
    const ws = c.words.map(w => capText(w.w));
    let k = ws.findIndex(w => EMPH.includes(w));
    if (k < 0) { let best = -1; ws.forEach((w, j) => { if (w.length > 3 && (best < 0 || w.length > ws[best].length)) best = j; }); k = best; }
    c.emph = k; c.ws = ws;
  });
  return ch;
})();
function capText(s) { return s.toLowerCase().replace(/[–—]/g, ' ').replace(/[^\p{L}\p{N}%'\- ]/gu, '').replace(/\s+/g, ' ').trim(); }
function drawCaption(ctx, t) {
  if ((window.CAP_OFF || []).some(([a, b]) => t >= a && t < b)) return;
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .1); const sc = .85 + .15 * backOut(k);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 1345); ctx.scale(sc, sc);
  ctx.font = '700 70px Poppins'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = ctx.measureText(' ').width; const sizes = c.ws.map((w, j) => j === c.emph ? 80 : 70);
  const widths = c.ws.map((w, j) => { ctx.font = `700 ${sizes[j]}px Poppins`; return ctx.measureText(w).width; });
  const total = widths.reduce((a, b) => a + b, 0) + sp * (c.ws.length - 1);
  if (total > 960) ctx.scale(960 / total, 960 / total);
  let x = -total / 2;
  c.ws.forEach((w, j) => {
    ctx.font = `700 ${sizes[j]}px Poppins`;
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
    ctx.lineWidth = 13; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText(w, x, 0);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = j === c.emph ? YEL : '#fff'; ctx.fillText(w, x, 0);
    x += widths[j] + sp;
  });
  ctx.restore();
}
function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore();
}
function blit(src, dx, blur) {
  // horizontal motion blur by averaging shifted copies
  const n = blur > 2 ? 9 : 1;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = dx + off; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - W, 0); if (x < 0) out.drawImage(src, x + W, 0); }
  out.restore();
}
function renderFrame(f) {
  const tNew = f / FPS; const t = Math.min(toOld(tNew), SHOTS[SHOTS.length - 1].end - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  const WT = .2; // whip half-length (6 frames)
  out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  let dx = 0, blur = 0, done = false;
  // outgoing whip
  if (s.tr === 'whip' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT); dx = -p * 420; blur = p * 260; }
  const prev = SHOTS[i - 1];
  if (prev && prev.tr === 'whip' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT); dx = p * 420; blur = p * 260; }
  renderShot(bctx, i, t);
  blit(buf, dx, blur);
  // grade: vignette + grain
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const g = out.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,20,.32)'); out.fillStyle = g; out.fillRect(0, 0, W, H);
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = .07; const gr = grains[f % 4]; const pat = out.createPattern(gr, 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(-256, -256, W + 512, H + 512);
  out.restore();
  if (window.POST) window.POST(out, tNew, f);
  drawCaption(out, tNew);
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
