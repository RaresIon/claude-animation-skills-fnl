// ---------- HUD, chips, name tags, cards ----------
const RED = '#e8463a', YEL = '#ffd23a';
function scr(ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; }
// text with a drawn down-arrow wherever "↓" appears
function richText(ctx, str, x, y, size, col, align = 'left') {
  ctx.font = `700 ${size}px Poppins`; ctx.textBaseline = 'middle';
  const parts = str.split('↓'); const aw = size * .62;
  let total = parts.reduce((a, p) => a + ctx.measureText(p).width, 0) + (parts.length - 1) * aw;
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  parts.forEach((p, i) => {
    ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.fillText(p, cx, y); cx += ctx.measureText(p).width;
    if (i < parts.length - 1) { const ax = cx + aw / 2; ctx.beginPath(); ctx.moveTo(ax, y + size * .34); ctx.lineTo(ax - size * .24, y + size * .06); ctx.lineTo(ax - size * .08, y + size * .06); ctx.lineTo(ax - size * .08, y - size * .32); ctx.lineTo(ax + size * .08, y - size * .32); ctx.lineTo(ax + size * .08, y + size * .06); ctx.lineTo(ax + size * .24, y + size * .06); ctx.closePath(); ctx.fill(); cx += aw; }
  });
  return total;
}
function measureRich(ctx, str, size) { ctx.font = `700 ${size}px Poppins`; const parts = str.split('↓'); return parts.reduce((a, p) => a + ctx.measureText(p).width, 0) + (parts.length - 1) * size * .62; }
// chip: style 'dark' | 'red' | 'white' | 'amber'; a = appear progress 0..1 (pops in)
function chip(ctx, str, x, y, o = {}) {
  const a = o.a == null ? 1 : o.a; if (a <= 0) return;
  const size = o.size || 34, pad = size * .5;
  const w = measureRich(ctx, str, size) + pad * 2 + (o.dot ? size * .7 : 0), h = size * 1.6;
  ctx.save(); scr(ctx);
  const k = backOut(clamp(a)); ctx.globalAlpha = clamp(a * 2);
  let x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.translate(x0 + w / 2, y); ctx.scale(.7 + .3 * k, .7 + .3 * k); ctx.translate(-(x0 + w / 2), -y);
  const st = o.style || 'dark';
  const bg = { dark: 'rgba(14,14,20,.78)', red: RED, white: '#f6f2ea', amber: '#f2a531' }[st];
  const fg = st === 'white' || st === 'amber' ? '#151318' : '#fff';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  rrect(ctx, x0, y - h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  if (st === 'dark') { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke(); }
  let tx = x0 + pad;
  if (o.dot) { const blink = .55 + .45 * Math.sin((o.t || 0) * 6); circle(ctx, tx + size * .2, y, size * .2); ctx.fillStyle = `rgba(232,70,58,${blink})`; ctx.fill(); tx += size * .7; }
  richText(ctx, str, tx, y + 1, size, fg);
  ctx.restore();
  return w;
}
// distance chip with a leader line to a world point already projected to screen
function tagLine(ctx, x0, y0, x1, y1, a, col = '#fff') { if (a <= 0) return; ctx.save(); scr(ctx); ctx.globalAlpha = a; line(ctx, x0, y0, x1, y1, 4, col); circle(ctx, x1, y1, 7); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
// world -> screen for a given camera (depth 1)
function proj(cam, X, Y) { const z = cam.z, r = cam.r || 0; let dx = (X - cam.x) * z, dy = (Y - cam.y) * z; return [540 + dx * Math.cos(r) - dy * Math.sin(r), 960 + dx * Math.sin(r) + dy * Math.cos(r)]; }
// name tag: "BIA · ECOLOGIST · 41" with a colour bar, pointing at a screen point
function nameTag(ctx, name, role, x, y, a, col, px, py) {
  if (a <= 0) return;
  ctx.save(); scr(ctx);
  const k = easeOut(clamp(a)); ctx.globalAlpha = clamp(a * 1.5);
  ctx.font = '700 40px Poppins'; const w1 = ctx.measureText(name).width; ctx.font = '700 28px Poppins'; const w2 = ctx.measureText(role).width;
  const w = Math.max(w1, w2) + 60, h = 100;
  const x0 = x - w / 2 + (1 - k) * -40;
  if (px != null) line(ctx, clamp(px, x0 + 20, x0 + w - 20), y + h / 2 - 4, px, py, 4, '#f6f2ea');
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  rrect(ctx, x0, y - h / 2, w, h, 14); ctx.fillStyle = '#f6f2ea'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x0, y - h / 2, 16, h, [14, 0, 0, 14]); ctx.fillStyle = col; ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 40px Poppins'; ctx.fillStyle = '#151318'; ctx.fillText(name, x0 + 34, y - 17);
  ctx.font = '700 28px Poppins'; ctx.fillStyle = '#5a5560'; ctx.fillText(role, x0 + 34, y + 24);
  ctx.restore();
}
// rule card that slides in from the left
function ruleCard(ctx, lt, title, body, sub, source, out = 99, o = {}) {
  const a = easeOut(clamp(lt / .35)) * (1 - easeIn(clamp((lt - out) / .3)));
  if (a <= 0) return;
  ctx.save(); scr(ctx);
  const x = lerp(-900, 70, a), y = o.y || 400, w = 940, fs = o.size || 66, lh = fs * 1.15;
  ctx.font = `700 ${fs}px Poppins`;
  const lines = wrapWords(ctx, body, w - 90);
  const h = 120 + lines.length * lh + (sub ? 56 : 0) + (source ? 70 : 0);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  rrect(ctx, x, y, w, h, 24); ctx.fillStyle = 'rgba(16,14,20,.9)'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, 18, h, [24, 0, 0, 24]); ctx.fillStyle = RED; ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 36px Poppins'; ctx.fillStyle = RED; ctx.fillText(title, x + 52, y + 56);
  ctx.font = `700 ${fs}px Poppins`; ctx.fillStyle = '#fff'; lines.forEach((l, i) => ctx.fillText(l, x + 52, y + 128 + i * lh));
  let yy = y + 128 + lines.length * lh;
  if (sub) { ctx.font = '700 34px Poppins'; ctx.fillStyle = '#cfc8d6'; ctx.fillText(sub, x + 52, yy + 4); yy += 56; }
  ctx.restore();
  if (source) chip(ctx, source, x + 52, yy + 18, { size: 28, style: 'white', a: clamp((lt - .3) / .3) });
}
function wrapWords(ctx, str, maxW) {
  const words = str.split(' '); const out = []; let cur = '';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr; }
  if (cur) out.push(cur); return out;
}
// series + clock HUD
function hud(ctx, t, clock) {
  chip(ctx, 'SILENT RIVER · PART 2', 70, 250, { size: 30, style: 'red' });
  chip(ctx, `DAY 1 · ${clock} · RIO NEGRO, BRAZIL`, 70, 316, { size: 30, style: 'dark', dot: true, t });
}
// the choice card (never narrated)
function choiceCard(ctx, lt) {
  ctx.save(); scr(ctx);
  ctx.fillStyle = '#0d0c12'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(540, 760, 50, 540, 900, 1100); g.addColorStop(0, 'rgba(232,70,58,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const a0 = easeOut(clamp(lt / .3));
  ctx.globalAlpha = a0; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 40px Poppins'; ctx.fillStyle = RED; ctx.fillText('WHAT SHOULD THEY DO?', 540, 360);
  ctx.font = '700 118px Poppins'; ctx.fillStyle = '#fff'; ctx.fillText('A, B OR C?', 540, 470);
  const opts = [['A', 'Cross the rapids now'], ['B', 'Climb the slope and sleep up high'], ['C', 'Throw a stone to draw it off']];
  opts.forEach(([k, txt], i) => {
    const a = easeOut(clamp((lt - .25 - i * .18) / .35)); if (a <= 0) return;
    const y = 640 + i * 190, x = 80 + (1 - a) * 80;
    ctx.globalAlpha = a;
    rrect(ctx, x, y, 920, 160, 26); ctx.fillStyle = '#1c1a24'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke();
    circle(ctx, x + 85, y + 80, 52); ctx.fillStyle = [RED, YEL, '#4fa3e0'][i]; ctx.fill();
    ctx.font = '700 62px Poppins'; ctx.fillStyle = '#151318'; ctx.textAlign = 'center'; ctx.fillText(k, x + 85, y + 84);
    ctx.font = '700 44px Poppins'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
    const ls = wrapWords(ctx, txt, 700); ls.forEach((l, j) => ctx.fillText(l, x + 170, y + 80 + (j - (ls.length - 1) / 2) * 52));
  });
  const a2 = easeOut(clamp((lt - 1.0) / .4)); ctx.globalAlpha = a2; ctx.textAlign = 'center';
  ctx.font = '700 46px Poppins'; ctx.fillStyle = YEL; ctx.fillText('PART 3 TOMORROW', 540, 1270);
  ctx.restore();
  chip(ctx, 'COMMENT A, B OR C ↓', 540, 1380, { size: 42, style: 'white', align: 'center', a: clamp((lt - 1.2) / .3) });
}
