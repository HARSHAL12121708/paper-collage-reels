// Collage helpers on top of kit.js, plus the frame loop. A film calls film({...}) once; see references/engine.md.
const GREEN = '#5f7350', cl = H.clamp, eo = H.ease.out, eio = H.ease.inOut, FLAT = { x: 0, y: 0, z: 1 };
const seg = (t, a, b) => cl((t - a) / (b - a));
const IM = {}; // photos by name
// real photo -> archival print. col = keep colour (today's photos), otherwise ink halftone
const photo = (name, w, h, crop, o = {}) => {
  const k = 1.5, W = Math.round(w * k), Hh = Math.round(h * k), im = IM[name], [cx, cy, cw] = crop, sw = im.width * cw, sh = sw * h / w;
  const paint = (c) => c.drawImage(im, im.width * cx, im.height * cy, sw, sh, 0, 0, W, Hh);
  if (o.col) { const l = H.layer(W, Hh), c = l.getContext('2d'); c.filter = 'saturate(.72) contrast(1.05) sepia(.14)'; paint(c); return l; }
  return treat(W, Hh, o.seed || 5, paint, { cell: 4.2, blur: 0.4, mix: 0.68, con: o.con || 1.2, lift: o.lift || 0.03 });
};
const printOf = (img, seed, torn, border = 12, amp = 7, credit) => {
  const iw = img.width / 1.5, ih = img.height / 1.5, w = iw + border * 2, h = ih + border * 2;
  return sprite(w, h, 34, (c) => {
    const p = edgePoly(w, h, torn, seed, amp); shadowFill(c, p, '#faf7f0'); texture(c, p, .4, seed * 29, seed * 17);
    c.save(); pathPoly(c, p.map(([x, y]) => [x * (1 - 9 / w), y * (1 - 9 / h)])); c.clip(); c.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    if (credit) { c.font = '400 12px "Oswald"'; const n = c.measureText(credit).width + 16; c.fillStyle = 'rgba(20,18,16,.62)'; c.fillRect(iw / 2 - n, ih / 2 - 22, n, 22); c.fillStyle = '#f3efe5'; c.fillText(credit, iw / 2 - n + 8, ih / 2 - 7); }
    c.restore();
  });
};
// map: equirectangular, k px per degree, centred on lon0/lat0. hot = country names (Natural Earth, English) to tint.
const mapSpr = (w, h, lon0, lat0, k, seed, hot = []) => {
  const X = (lo) => (lo - lon0) * k, Y = (la) => -(la - lat0) * k;
  const s = sprite(w, h, 34, (c) => {
    const p = edgePoly(w, h, [0, 1, 1, 0], seed, 6); shadowFill(c, p, '#cfd8d2'); c.save(); pathPoly(c, p); c.clip();
    c.strokeStyle = 'rgba(40,60,60,.16)'; c.lineWidth = 1; for (let g = -180; g <= 180; g += 10) { c.beginPath(); c.moveTo(X(g), -h); c.lineTo(X(g), h); c.stroke(); } for (let g = -60; g <= 80; g += 10) { c.beginPath(); c.moveTo(-w, Y(g)); c.lineTo(w, Y(g)); c.stroke(); }
    for (const [n, r] of GEO.land) { c.beginPath(); r.forEach(([a, b], i) => i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); c.closePath(); c.fillStyle = hot.includes(n) ? '#a9b48c' : '#e4d9bd'; c.fill(); c.strokeStyle = 'rgba(40,34,28,.6)'; c.lineWidth = 1.3; c.stroke(); }
    c.lineJoin = c.lineCap = 'round'; for (const [n, l] of GEO.riv) { c.beginPath(); l.forEach(([a, b], i) => i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); c.strokeStyle = '#4b7780'; c.lineWidth = 2.2; c.stroke(); }
    c.restore(); texture(c, p, 0.75, seed * 20 % 300, 40);
  });
  s.X = X; s.Y = Y; return s;
};
// a person as a cut-paper figure (drawn, never a photo).
// o: hat 'bowler' | 'turban' | 'cap' | 'none'; body 'coat' | 'dress'; col, accent (colours)
const personPath = (c, o = {}) => {
  const hat = o.hat || 'bowler'; c.beginPath();
  if (hat === 'bowler') { c.moveTo(-34, -150); c.bezierCurveTo(-36, -196, 36, -196, 34, -150); c.lineTo(56, -146); c.quadraticCurveTo(58, -138, 46, -138); c.lineTo(31, -138); }
  else if (hat === 'turban') { c.moveTo(-34, -138); c.bezierCurveTo(-64, -160, -46, -204, 0, -200); c.bezierCurveTo(46, -204, 64, -160, 34, -138); }
  else if (hat === 'cap') { c.moveTo(-32, -140); c.bezierCurveTo(-38, -186, 34, -186, 33, -150); c.lineTo(62, -143); c.lineTo(60, -136); c.lineTo(31, -138); }
  else { c.moveTo(-31, -138); c.bezierCurveTo(-36, -184, 36, -184, 31, -138); }
  c.bezierCurveTo(36, -118, 28, -100, 20, -96); c.lineTo(19, -86); c.bezierCurveTo(48, -80, 66, -70, 70, -40); c.lineTo(80, 40); c.quadraticCurveTo(80, 58, 66, 56); c.lineTo(58, 20);
  if (o.body === 'dress') { c.lineTo(50, 40); c.lineTo(88, 190); c.lineTo(30, 196); c.lineTo(30, 206); c.lineTo(8, 206); c.lineTo(8, 197); c.lineTo(-8, 197); c.lineTo(-8, 206); c.lineTo(-30, 206); c.lineTo(-30, 196); c.lineTo(-88, 190); c.lineTo(-50, 40); }
  else { c.lineTo(62, 104); c.lineTo(38, 106); c.lineTo(36, 190); c.lineTo(56, 198); c.lineTo(56, 206); c.lineTo(8, 206); c.lineTo(4, 108); c.lineTo(-4, 108); c.lineTo(-10, 206); c.lineTo(-58, 206); c.lineTo(-58, 198); c.lineTo(-38, 190); c.lineTo(-38, 106); c.lineTo(-62, 104); }
  c.lineTo(-58, 20); c.lineTo(-66, 56); c.quadraticCurveTo(-80, 58, -80, 40); c.lineTo(-70, -40); c.bezierCurveTo(-66, -70, -48, -80, -19, -86); c.lineTo(-20, -96); c.bezierCurveTo(-28, -100, -36, -118, -31, -138);
  if (hat === 'bowler') { c.lineTo(-46, -138); c.quadraticCurveTo(-58, -138, -56, -146); } c.closePath();
};
const person = (o = {}) => sprite(210, 440, 34, (c) => {
  const col = o.col || '#25221f', P = () => personPath(c, o);
  c.save(); c.shadowColor = 'rgba(40,28,15,.45)'; c.shadowBlur = 15; c.shadowOffsetY = 8; c.lineJoin = 'round'; c.lineWidth = 17; c.strokeStyle = '#f8f5ee'; P(); c.stroke(); c.restore();
  P(); c.fillStyle = col; c.fill(); c.save(); P(); c.clip();
  c.fillStyle = o.skin || '#d9cfb8'; c.fillRect(-32, -137, 64, 42); c.fillStyle = col; c.fillRect(-34, -139, 68, 6);
  if (o.hat === 'turban' || o.hat === 'cap') { c.fillStyle = o.accent || RED; c.fillRect(-70, -210, 140, 74); }
  if (o.body === 'dress') { c.fillStyle = o.accent || RED; c.fillRect(-60, 26, 120, 14); }
  else { c.fillStyle = '#f3efe5'; c.beginPath(); c.moveTo(-14, -86); c.lineTo(14, -86); c.lineTo(0, -34); c.fill(); c.fillStyle = o.accent || RED; c.beginPath(); c.moveTo(-5, -84); c.lineTo(5, -84); c.lineTo(3, -44); c.lineTo(-3, -44); c.fill(); for (const y of [-6, 20, 46]) { ell(c, 9, y, 3, 3); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); } }
  paperFill(c, -300, -300, 600, 600); c.restore();
});
// dashed "missing person" outline, for absence or a mystery name
const ghost = (cc, o = {}, mark = '?') => { cc.save(); personPath(cc, o); cc.fillStyle = 'rgba(250,246,236,.9)'; cc.fill(); cc.setLineDash([12, 9]); cc.lineWidth = 5; cc.strokeStyle = RED; cc.stroke(); cc.restore(); if (mark) { cc.fillStyle = RED; cc.font = HEAD(74); cc.textAlign = 'center'; cc.fillText(mark, 0, 40); } };
const card = (w, h, seed, col, paint) => sprite(w, h, 30, (c) => { const p = edgePoly(w, h, [0, 0, 0, 0], seed, 3); shadowFill(c, p, col); texture(c, p, 0.45, seed * 30 % 400, 40); c.save(); pathPoly(c, p); c.clip(); paint(c); c.restore(); });
const HEAD = (px) => `400 ${px}px "Anton", "Khand"`, LABEL = (px) => `700 ${px}px "Oswald", "Mukta"`;
const strip = (s, px, o = {}) => makeStrip(s, HEAD(px), o);
const tag = (s, px, o = {}) => makeStrip(s, LABEL(px), { padX: 13, padY: 8, sh: 0.6, ...o });
const DK = { bg: INK, fg: '#f3efe5' }, RD = { bg: RED, fg: '#fff6ea' };
C.nums = {}; // counters: one cached strip per value
const num = (s, px, o) => C.nums[s + px + (o?.bg || '')] || (C.nums[s + px + (o?.bg || '')] = strip(s, px, o));
// a counter that runs from v0 to v1 between a and b and pops when it lands
const count = (c, cam, x, y, t, tq, a, b, v0, v1, fmt, px, s = 1) => { if (tq < a) return; const v = Math.round(H.lerp(v0, v1, eo(seg(tq, a, b))) / ((v1 - v0) / 20)) * ((v1 - v0) / 20), end = tq >= b, A = arrive(tq, a, 'drop'), f = end ? 1 + .1 * (1 - seg(tq, b, b + .28)) : 1; place(c, cam, 1.1, x, y, -.02 + A.r, s * A.s * f, (cc) => drawSpr(cc, num(fmt(end ? v1 : v), px, { seed: 26, ...(end ? RD : DK) }))); };
// two bars at true scale: big and small in the same unit
const bars = (c, cam, xb, xs, base, hMax, big, small, tq, a, a2, w = 200) => { const one = (x, h, col, seed) => { if (h > 2) place(c, cam, 1, x, base - h / 2, 0, 1, (cc) => { const p = edgePoly(w, h, [0, 0, 0, 0], seed, 3); shadowFill(cc, p, col); texture(cc, p, .6); }); }; one(xb, hMax * eo(seg(tq, a, a + .75)), RED, 44); one(xs, Math.max(6, hMax * small / big) * eo(seg(tq, a2, a2 + .3)), '#e8b530', 45); };
// smooth curve through lon/lat points on a map sprite, for a moving route
const route = (M, R, n = 12) => { const pts = [], g = (i) => R[Math.max(0, Math.min(R.length - 1, i))]; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, f = (d) => .5 * (2 * g(i)[d] + (g(i + 1)[d] - g(i - 1)[d]) * u + (2 * g(i - 1)[d] - 5 * g(i)[d] + 4 * g(i + 1)[d] - g(i + 2)[d]) * u * u + (3 * g(i)[d] - g(i - 1)[d] - 3 * g(i + 1)[d] + g(i + 2)[d]) * u ** 3); pts.push([M.X(f(0)), M.Y(f(1))]); } const e = R[R.length - 1]; pts.push([M.X(e[0]), M.Y(e[1])]); return pts; };
// ---------- frame loop ----------
const film = async ({ dur, photos = [], init, scenes, score }) => {
  const Kx = 1.5, W = VW * Kx, Hh = VH * Kx, cv = document.getElementById('c'); cv.width = W; cv.height = Hh;
  const X = cv.getContext('2d'), lay = H.layer(W, Hh), lx = lay.getContext('2d'), TW = .16; // TW: half length of a camera-whip join
  scenes[scenes.length - 1].b = 1e9;
  window.seek = (t) => {
    const tq = q12(t), i = scenes.findIndex((s) => t < s.b), s = scenes[i];
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.fillStyle = PAPER; X.fillRect(0, 0, W, Hh);
    const inU = i ? 1 - seg(t, s.a, s.a + TW) : 0, outU = s.b < 1e8 ? seg(t, s.b - TW, s.b) : 0, off = (inU ? inU ** 2 : -(outU ** 2)) * W * .47, v = inU || outU;
    lx.setTransform(Kx, 0, 0, Kx, 0, 0); lx.clearRect(0, 0, VW, VH); s.draw(lx, t, tq);
    if (!v) X.drawImage(lay, 0, 0); else for (let n = 0; n < 9; n++) { X.globalAlpha = 1 / (n + 1); const d = off + (n - 4) * v * W * .024; X.drawImage(lay, d, 0); X.save(); X.translate(d > 0 ? d : d + W, 0); X.scale(-1, 1); X.drawImage(lay, d > 0 ? 0 : -W, 0); X.restore(); }
    X.globalAlpha = 1; X.setTransform(Kx, 0, 0, Kx, 0, 0); finish(X, t); X.setTransform(1, 0, 0, 1, 0, 0);
  };
  window.__duration = window.DURATION = dur; window.scoreSound = score;
  for (const n of photos) { const im = new Image(); im.src = `ph/${n}.jpg`; await im.decode(); IM[n] = im; }
  await Promise.all(['400 90px Anton', '700 30px "Libre Baskerville"', 'italic 400 30px "Libre Baskerville"', '700 30px Oswald', '400 12px Oswald', '700 90px Khand', '700 30px Mukta'].map((f) => document.fonts.load(f, 'AÂ$09अ₹'))); await document.fonts.ready;
  fibre(); grainTiles(); init(); window.seek(0); window.__ready = true;
};
// ---------- soft sound: paper only, no whooshes; music bed sits under the voice ----------
const paperSounds = (k, { lands = [], marks = [], joins = [] }) => { const P = (n, t, g, o) => k.play(n, t, { gain: g, ...o }); lands.forEach((t) => { P('slap', t + .02, .3); P('paper', t, .35, { dur: .16 }); }); joins.forEach((t) => P('paper', Math.max(0, t - .12), .5, { dur: .3 })); marks.forEach(([t, d = .4]) => P('stroke', t, .5, { dur: d, material: 'marker' })); };
const BEDS = { calm: [['D3', 'A3', 'D4', 'F4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['F3', 'C4', 'F4', 'A4'], ['C3', 'G3', 'C4', 'E4']], tense: [['G2', 'D3', 'G3', 'Bb3'], ['A2', 'E3', 'A3', 'C#4'], ['D3', 'A3', 'D4', 'F4'], ['Eb3', 'Bb3', 'Eb4', 'G4']], bright: [['C3', 'G3', 'C4', 'E4'], ['A2', 'E3', 'A3', 'C4'], ['F3', 'C4', 'F4', 'A4'], ['G2', 'D3', 'G3', 'B3']], royal: [['D3', 'A3', 'D4', 'E4'], ['C3', 'G3', 'C4', 'D4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['A2', 'E3', 'A3', 'D4']] };
const musicBed = (k, dur, mood = 'calm', { bar = 2.4, step = [0, 2, 1, 3, 2, 1, 3, 2] } = {}) => { for (let i = 0; i * bar < dur - 1; i++) { const n = BEDS[mood][i % 4]; n.forEach((f, q) => k.tone(i * bar, { f, type: 'triangle', dur: bar + .5, gain: .05, a: .5, hold: bar - .6, bus: 'music', filter: 'lowpass', f2: 900, pan: (q - 1.5) * .25, verb: .3 })); step.forEach((q, j) => k.tone(i * bar + j * bar / step.length, { f: k.hz(n[q]) * 2, type: 'triangle', dur: .5, gain: .06, a: .004, bus: 'music', filter: 'lowpass', f2: 2200, pan: (j % 3 - 1) * .3, verb: .25 })); } };
