// Paper collage drawing kit. (0,0) is the centre of the frame.
const VW = window.FORMAT === 'wide' ? 1280 : 720, VH = window.FORMAT === 'wide' ? 720 : 1280;
const TAU = Math.PI * 2, SS = 1.5; // SS: sprite pixels per unit
const PAPER = '#efe7d6', INK = '#1c1917', RED = '#b5442f', CARD = '#f6f1e5', NEWS = '#e7dec7';
const C = {}; // everything drawn once is kept here
const q12 = (t) => Math.floor(t * 12 + 1e-6) / 12; // cut paper moves on 12 steps a second

const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); };
const pathPoly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

// rough line by repeatedly pushing midpoints sideways
const ragged = (a, b, amp, r) => {
  let pts = [a, b];
  for (let push = amp, len = Math.hypot(b[0] - a[0], b[1] - a[1]); len > 4; len /= 2, push *= .62) {
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny) || 1, next = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], k = (r() - .5) * 2 * push / n; next.push([(p[0] + q[0]) / 2 + nx * k, (p[1] + q[1]) / 2 + ny * k], q); }
    pts = next;
  }
  return pts;
};
// paper outline, w x h around 0. torn = [top, right, bottom, left]; other sides are a scissor cut
const edgePoly = (w, h, torn, seed, amp = 5) => {
  const r = H.rng(seed + 3), j = () => (r() - .5) * 5, k = [[-w / 2 + j(), -h / 2 + j()], [w / 2 + j(), -h / 2 + j()], [w / 2 + j(), h / 2 + j()], [-w / 2 + j(), h / 2 + j()]];
  return k.flatMap((p, i) => torn[i] ? ragged(p, k[(i + 1) % 4], amp, r).slice(0, -1) : [p]);
};

const sprite = (w, h, pad, paint) => { const fw = w + pad * 2, fh = h + pad * 2, cv = H.layer(fw * SS, fh * SS), c = cv.getContext('2d'); c.setTransform(SS, 0, 0, SS, fw / 2 * SS, fh / 2 * SS); paint(c); return { cv, w, h, fw, fh }; };
const drawSpr = (c, s) => c.drawImage(s.cv, -s.fw / 2, -s.fh / 2, s.cv.width / SS, s.cv.height / SS);
const shadowFill = (c, poly, col, k = 1) => {
  c.save(); c.fillStyle = col; pathPoly(c, poly);
  for (const [blur, y, a] of [[20 * k, 9 * k, .34 * k], [3, 1.5, .28]]) { c.shadowColor = `rgba(45,30,14,${a})`; c.shadowBlur = blur; c.shadowOffsetX = y * .4; c.shadowOffsetY = y; c.fill(); } c.restore();
};

// paper surface: cloudy tone, then fibres and specks. Used multiplied over flat colour.
const fibre = () => {
  if (C.fibre) return C.fibre;
  const W = 1024, cv = H.layer(W, W), c = cv.getContext('2d'), r = H.rng(808); c.fillStyle = '#fbf9f4'; c.fillRect(0, 0, W, W);
  const wrap = (x, y, m, fn) => { for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) if (x + dx > -m && x + dx < W + m && y + dy > -m && y + dy < W + m) { c.save(); c.translate(x + dx, y + dy); fn(); c.restore(); } };
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * W, s = 40 + r() * 130, a = .03 + r() * .05, col = r() < .6 ? '172,146,104' : '255,255,255'; wrap(x, y, s, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, s); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-s, -s, s * 2, s * 2); }); }
  for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * W, l = 5 + r() * 15, a = r() * TAU, bend = (r() - .5) * 8, dark = r() < .5, o = .05 + r() * .1; wrap(x, y, 24, () => { c.rotate(a); c.strokeStyle = dark ? `rgba(112,88,56,${o})` : `rgba(255,255,255,${o * 2.4})`; c.lineWidth = .9; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, bend, l / 2, 0); c.stroke(); }); }
  for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(84,62,38,${.07 + r() * .17})`; ell(c, r() * W, r() * W, .5 + r() * .8, .5 + r() * .7); c.fill(); }
  return (C.fibre = cv);
};
const paperFill = (c, x, y, w, h, ox = 0, oy = 0) => { c.save(); c.globalCompositeOperation = 'multiply'; C.fibrePat = C.fibrePat || c.createPattern(fibre(), 'repeat'); c.fillStyle = C.fibrePat; c.translate(ox, oy); c.fillRect(x - ox, y - oy, w, h); c.restore(); };
const texture = (c, poly, alpha, ox = 0, oy = 0) => { c.save(); pathPoly(c, poly); c.clip(); c.globalAlpha = alpha; paperFill(c, -1400, -1400, 2800, 2800, ox, oy); c.restore(); };
const grainTiles = () => C.grain || (C.grain = [1, 2, 3].map((n) => { const cv = H.layer(300, 300), c = cv.getContext('2d'), im = c.createImageData(300, 300), r = H.rng(n * 41); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = H.clamp(128 + r.gauss() * 62, 0, 255); im.data[i + 3] = 255; } c.putImageData(im, 0, 0); return cv; }));

// picture -> ink print. Dark areas become bigger dots on a 45 degree screen, blended with the plain tone.
const treat = (w, h, seed, paint, { cell = 4, mix = .5, con = 1.25, lift = 0, blur = .5 } = {}) => {
  const src = H.layer(w, h), s = src.getContext('2d'); paint(s, w, h); const out = H.layer(w, h), c = out.getContext('2d'); c.filter = `grayscale(1) blur(${blur}px)`; c.drawImage(src, 0, 0); c.filter = 'none';
  const im = c.getImageData(0, 0, w, h), d = im.data, r = H.rng(seed), f = Math.PI / cell / Math.SQRT2;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const edge = ((x / w - .5) ** 2 + (y / h - .5) ** 2) * .32, tone = H.clamp((d[i] / 255 - .5) * con + .5 + lift - edge + (r() - .5) * .1);
    const screen = (Math.cos((x + y) * f) * Math.cos((x - y) * f) + 1) / 2, dot = H.clamp((screen - tone) * 3.2 + .5), k = H.lerp(dot, 1 - tone, mix);
    d[i] = 239 - 208 * k; d[i + 1] = 232 - 204 * k; d[i + 2] = 216 - 190 * k;
  }
  c.putImageData(im, 0, 0); for (let i = 0; i < w * h / 3200; i++) { c.fillStyle = r() < .7 ? 'rgba(244,238,224,.7)' : 'rgba(26,22,18,.45)'; ell(c, r() * w, r() * h, .4 + r(), .4 + r()); c.fill(); } return out;
};

// cut-out words on a strip. The highlight box for o.hl is returned as spr.hl
const makeStrip = (text, font, o = {}) => {
  const m = (C.probe = C.probe || H.layer(4, 4).getContext('2d')); m.font = font; const size = parseFloat(font.match(/([\d.]+)px/)[1]), b = m.measureText(text), tw = b.width, up = Math.max(b.actualBoundingBoxAscent, size * .62), down = Math.max(b.actualBoundingBoxDescent, 1);
  const px = o.padX ?? size * .17, py = o.padY ?? size * .13, w = tw + px * 2, h = up + down + py * 2, base = up - (up + down) / 2;
  const spr = sprite(w, h, 30, (c) => { const p = edgePoly(w, h, o.torn || [0, 0, 0, 0], o.seed || 1, o.amp || 4); shadowFill(c, p, o.bg || CARD, o.sh || 1); texture(c, p, o.bg === INK ? .14 : .55, (o.seed || 1) * 97, 0); c.font = font; c.fillStyle = o.fg || INK; c.fillText(text, -tw / 2, base); });
  if (o.hl) { const i = text.indexOf(o.hl); if (i < 0) throw Error(`"${o.hl}" is not in "${text}"`); const x = -tw / 2 + m.measureText(text.slice(0, i)).width; spr.hl = [x - size * .05, base - up * .92, m.measureText(o.hl).width + size * .1, up * 1.02]; }
  return spr;
};
// newspaper cutting. head and deck are arrays of lines; put |bars| round the words to highlight. Body text is only grey lines.
const makeClipping = ({ w, h, seed = 1, torn = [0, 1, 1, 1], kicker = '', head = [], headPx = 30, deck = [], deckPx = 18 }) => {
  let hl = null; const spr = sprite(w, h, 34, (c) => {
    const p = edgePoly(w, h, torn, seed, 6); shadowFill(c, p, NEWS); texture(c, p, .9, seed * 31, 90); c.save(); pathPoly(c, p); c.clip();
    const L = -w / 2 + 24, wide = w - 48; let y = -h / 2 + 34; c.fillStyle = INK; c.font = '700 14px "Oswald"'; c.fillText(kicker, L, y); c.fillRect(L, y += 8, wide, 2); y += 8;
    c.font = `700 ${headPx}px "Libre Baskerville"`; head.forEach((s) => c.fillText(s, L, y += headPx * 1.2)); y += 12;
    c.font = `italic 400 ${deckPx}px "Libre Baskerville"`; deck.forEach((s) => { y += deckPx * 1.42; let x = L; s.split('|').forEach((part, i) => { const n = c.measureText(part).width; if (i % 2) hl = [x - 4, y - deckPx * .85, n + 8, deckPx * 1.1]; c.fillText(part, x, y); x += n; }); });
    const r = H.rng(seed + 8), cw = (wide - 18) / 2; c.fillStyle = 'rgba(60,52,42,.38)'; for (const x0 of [L, L + cw + 18]) for (let v = y + 22; v < h / 2 - 14; v += 12) for (let x = x0; x < x0 + cw - 8;) { const n = Math.min(8 + r() * 30, x0 + cw - x); c.fillRect(x, v, n, 4.5); x += n + 5; } c.restore();
  }); spr.hl = hl; return spr;
};

// ---- marks drawn live; u goes from 0 to 1 ----
const pin = (c, x, y, s = 1, col = RED) => { c.save(); c.translate(x, y); c.scale(s, s); ell(c, 6, 1, 8, 2.6); c.fillStyle = 'rgba(40,28,14,.28)'; c.fill(); c.strokeStyle = '#6a645c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -17); c.stroke(); ell(c, 0, -24, 8.5, 8.5); c.fillStyle = col; c.fill(); ell(c, -3, -27, 2.4, 1.8, -.6); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); c.restore(); };
const hilite = (c, box, u, seed = 1) => {
  if (!box || u <= 0) return; const [x, y, w, h] = box, end = w * H.clamp(u), top = [], low = []; for (let d = -h * .06; d <= end + h * .05; d += 5) { top.push([x + d, y + H.wave(d * .021, seed) * h * .06]); low.unshift([x + d - h * .05, y + h + H.wave(d * .024, seed + 9) * h * .06]); }
  c.save(); c.globalCompositeOperation = 'multiply'; pathPoly(c, [...top, ...low]); c.fillStyle = 'rgba(255,221,44,.88)'; c.fill(); c.clip(); c.fillStyle = 'rgba(238,184,20,.25)'; for (const k of [.2, .52, .81]) c.fillRect(x - h, y + h * (k + H.wave(seed, k * 9) * .03), end + h * 2, h * .07); c.fillRect(x - h * .1, y, h * .2, h); c.restore();
};
const tape = (c, x, y, w, h, rot, seed = 1) => { const r = H.rng(seed + 60), zig = (sx, dir) => Array.from({ length: 9 }, (_, i) => [sx + (i % 2 ? 3 : -2.5) + r() * 1.5, dir * (-h / 2 + h * i / 8)]); c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(45,30,14,.25)'; c.shadowBlur = 4; c.shadowOffsetY = 2; pathPoly(c, [...zig(w / 2, 1), ...zig(-w / 2, -1)]); c.fillStyle = 'rgba(226,212,178,.82)'; c.fill(); c.shadowColor = 'transparent'; c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 4; i++) c.fillRect(-w / 2 - 4, -h / 2 + r() * h, w + 8, 1 + r() * 2); c.restore(); };
const traceTo = (c, pts, u) => { const whole = H.clamp(u) * (pts.length - 1), n = Math.floor(whole); c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i <= n; i++) c.lineTo(...pts[i]); if (n < pts.length - 1) c.lineTo(H.lerp(pts[n][0], pts[n + 1][0], whole - n), H.lerp(pts[n][1], pts[n + 1][1], whole - n)); };
const marker = (c, pts, u, col = RED, lw = 7) => { if (u <= 0) return; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; for (const [a, k, d] of [[.88, 1, 0], [.3, .45, .22]]) { c.save(); c.translate(-lw * d, lw * d); c.globalAlpha = a; c.lineWidth = lw * k; traceTo(c, pts, u); c.stroke(); c.restore(); } c.restore(); };
const loopPts = (x, y, rx, ry, seed = 1) => Array.from({ length: 81 }, (_, i) => { const u = i / 80, a = -2.1 + seed * .17 + u * TAU * 1.09, k = .97 + u * .08 + H.wave(u * 5, seed) * .035; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
const linePts = (ax, ay, bx, by, seed = 1, wob = 2) => Array.from({ length: 15 }, (_, i) => [H.lerp(ax, bx, i / 14), H.lerp(ay, by, i / 14) + H.wave(i * .6, seed) * wob]);
const inkArrow = (c, pts, u, lw = 3, col = INK, dash = null) => { if (u <= 0) return; c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash || []); traceTo(c, pts, u); c.stroke(); if (u >= 1) { const e = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 4)], n = 10 + lw * 2.6; c.translate(...e); c.rotate(Math.atan2(e[1] - b[1], e[0] - b[0])); pathPoly(c, [[4, 0], [-n, -n * .48], [-n * .7, 0], [-n, n * .48]]); c.fill(); } c.restore(); };

// ---- camera and landing moves. depth 1 = main plane, below 1 = behind, above 1 = in front ----
const place = (c, cam, depth, x, y, rot, s, fn) => { const k = 1 + (cam.z - 1) * depth; c.save(); c.translate(VW / 2, VH / 2); c.scale(k, k); c.translate(x - cam.x * depth, y - cam.y * depth); c.rotate(rot || 0); c.scale(s, s); fn(c); c.restore(); };
const FROM = { drop: [0, 0, .17], slideL: [-290, 0, 0], slideR: [290, 0, 0], slideU: [0, 310, 0], slideD: [0, -310, 0] };
const arrive = (tq, start, kind = 'drop') => { const n = Math.round((tq - start) * 12); if (tq < start - 1e-6) return null; const u = [1, .34, -.07][n] || 0, [dx, dy, ds] = FROM[kind]; return { dx: dx * u, dy: dy * u, s: 1 + ds * u, r: .045 * u }; };
const putSpr = (c, cam, depth, spr, x, y, rot, s, tq, start, kind, extra) => { const A = arrive(tq, start, kind); if (A) place(c, cam, depth, x + A.dx, y + A.dy, rot + A.r, s * A.s, (cc) => { drawSpr(cc, spr); if (extra) extra(cc); }); };
const bgPaper = (c, cam, tint = PAPER) => { c.fillStyle = tint; c.fillRect(0, 0, VW, VH); place(c, cam, .2, 0, 0, 0, 1, (cc) => paperFill(cc, -1000, -1000, 2000, 2000)); };
const block = (c, cam, depth, x, y, w, h, rot, col, seed, torn = [0, 0, 0, 0], amp = 6) => { const key = `b${seed}_${w}_${h}_${torn}`, p = C[key] || (C[key] = edgePoly(w, h, torn, seed, amp)); place(c, cam, depth, x, y, rot, 1, (cc) => { shadowFill(cc, p, col, .6); texture(cc, p, .6, seed * 53, 0); }); };
// film grain that changes on the 12-step clock, and darker corners
const finish = (c, t) => { const n = Math.floor(t * 12), r = H.rng(n + 1), tile = grainTiles()[n % 3], ox = Math.floor(r() * 300), oy = Math.floor(r() * 300); c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .24; for (let x = -ox; x < VW; x += 300) for (let y = -oy; y < VH; y += 300) c.drawImage(tile, x, y); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; const far = Math.hypot(VW, VH) / 2, g = c.createRadialGradient(VW / 2, VH / 2, far * .42, VW / 2, VH / 2, far * 1.06); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ddd2c2'); c.fillStyle = g; c.fillRect(0, 0, VW, VH); c.restore(); };
