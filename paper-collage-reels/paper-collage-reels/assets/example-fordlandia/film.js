// Worked example, wide format: "Fordlandia" (32 s). Times are seconds on the narration clock.
const DUR = 31.6;
const FORD = [-55.5, -3.83];
const buildings = {
  SAWMILL: (c) => { c.fillStyle = INK; c.beginPath(); c.moveTo(-70, 30); c.lineTo(-70, -10); c.lineTo(0, -40); c.lineTo(70, -10); c.lineTo(70, 30); c.fill(); c.save(); c.translate(0, 8); c.fillStyle = '#d8d2c2'; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = i % 2 ? 24 : 30; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); ell(c, 0, 0, 5, 5); c.fillStyle = INK; c.fill(); c.restore(); c.fillStyle = '#9b7146'; for (let i = 0; i < 3; i++) c.fillRect(-84 + i * 4, 32 + i * 7, 168 - i * 8, 5); },
  HOSPITAL: (c) => { c.fillStyle = INK; c.fillRect(-78, -14, 156, 52); c.beginPath(); c.moveTo(-88, -14); c.lineTo(-60, -38); c.lineTo(60, -38); c.lineTo(88, -14); c.fill(); c.fillStyle = CARD; for (let i = -3; i < 4; i++) if (i) c.fillRect(i * 21 - 6, 2, 12, 16); c.fillStyle = RED; c.fillRect(-5, -6, 10, 34); c.fillRect(-17, 6, 34, 10); },
  'POWER HOUSE': (c) => { c.fillStyle = INK; c.fillRect(-70, -8, 140, 46); c.fillRect(24, -50, 13, 46); c.fillRect(48, -44, 13, 40); c.fillStyle = 'rgba(60,55,50,.35)'; for (const [x, y, r] of [[34, -58, 9], [46, -64, 12], [60, -58, 9]]) { ell(c, x, y, r, r * .8); c.fill(); } c.fillStyle = '#e8b530'; c.beginPath(); c.moveTo(-30, -2); c.lineTo(-48, 18); c.lineTo(-36, 18); c.lineTo(-42, 34); c.lineTo(-20, 12); c.lineTo(-32, 12); c.fill(); },
};
const shipSpr = () => sprite(130, 70, 20, (c) => { const P = () => { c.beginPath(); c.moveTo(-58, 4); c.lineTo(58, 4); c.lineTo(44, 28); c.lineTo(-46, 28); c.closePath(); c.rect(-30, -14, 44, 18); c.rect(-16, -34, 11, 20); c.rect(28, -26, 3, 30); }; c.save(); c.shadowColor = 'rgba(40,28,15,.4)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#f8f5ee'; P(); c.stroke(); c.restore(); P(); c.fillStyle = INK; c.fill(); c.fillStyle = RED; c.fillRect(-16, -28, 11, 6); });
const plate = (c, half) => { c.save(); if (half) { c.beginPath(); c.moveTo(-8 * half, -90); for (let i = 0; i <= 8; i++) c.lineTo((i % 2 ? 9 : -9), -90 + i * 22); c.lineTo(half * 100, 90); c.lineTo(half * 100, -90); c.clip(); } c.save(); c.shadowColor = 'rgba(40,28,15,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 6; ell(c, 0, 0, 76, 76); c.fillStyle = '#f4f1e9'; c.fill(); c.restore(); ell(c, 0, 0, 70, 70); c.strokeStyle = '#48698a'; c.lineWidth = 4; c.stroke(); ell(c, 0, 0, 48, 48); c.fillStyle = '#e6e1d4'; c.fill(); c.restore(); };
// one pointed rubber leaflet along +x
const leaflet = (c, L, w, col) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .3, -w, L * .75, -w * .9, L, 0); c.bezierCurveTo(L * .75, w * .9, L * .3, w, 0, 0); c.fillStyle = col; c.fill(); };
const LEAVES = [-2.55, -Math.PI / 2, -0.6];
const spots = (() => { const r = H.rng(77), o = []; for (let i = 0; i < 66; i++) { const l = r.int(0, 2), u = .14 + r() * .78; o.push({ l, u, v: (r() - .5) * Math.sin(u * 3.1) * 86, r: 5 + r() * 13, a: r() }); } return o; })();
const note = () => sprite(170, 78, 18, (c) => { const p = edgePoly(170, 78, [0, 0, 0, 0], 9, 2); shadowFill(c, p, '#bcc7a2', .6); texture(c, p, .5); c.strokeStyle = '#42583a'; c.lineWidth = 3; c.strokeRect(-76, -30, 152, 60); ell(c, 0, 0, 22, 25); c.stroke(); c.fillStyle = '#42583a'; c.font = '400 32px "Anton"'; c.textAlign = 'center'; c.fillText('$', 0, 13); });
const init = () => {
    C.mapA = mapSpr(1500, 1080, -58, -12, 21, 21, ['Brazil']); C.mapB = mapSpr(1240, 1000, -62, 21, 14.5, 22, ['Brazil']);
  C.aer = printOf(photo('aerial', 560, 372, [0.1, 0.02, 0.9], { con: 1.5, lift: .2 }), 31, [0, 1, 1, 0], 14, 8, 'Ford Motor Company, 1934');
  C.line = printOf(photo('line', 600, 420, [0.12, 0.08, 0.82]), 32, [1, 0, 1, 1], 14, 8, 'Ford assembly line, 1913');
  C.aer2 = printOf(photo('aerial', 660, 400, [0.38, 0.27, 0.55], { con: 1.55, lift: .22 }), 33, [1, 1, 0, 1], 14, 8);
  C.town = printOf(photo('town', 760, 470, [0.0, 0.07, 1], { col: 1 }), 34, [1, 1, 1, 0], 14, 8, 'Photo: Amit Evron, CC BY-SA 3.0');
  C.hosp = printOf(photo('hosp', 380, 250, [0, 0.02, 1], { col: 1 }), 35, [0, 1, 1, 1], 12, 7, 'R. Cruzatti, CC BY 4.0');
  C.man = person(); C.ship = shipSpr(); C.note = note();
  C.nm = tag('HENRY FORD', 34, { seed: 3, ...DK }); C.t1 = strip('AN AMERICAN TOWN', 84, { seed: 4, ...DK }); C.t2 = strip('IN THE AMAZON', 96, { seed: 5, hl: 'AMAZON' });
  C.rub = strip('HIS OWN RUBBER', 92, { seed: 6, hl: 'RUBBER' }); C.y28 = strip('1928', 150, { seed: 7, ...RD });
  C.dear = tag('DEARBORN, USA', 26, { seed: 8 }); C.tap = tag('FORDLÂNDIA', 30, { seed: 9, ...DK });
  C.cards = Object.entries(buildings).map(([n, f], i) => card(236, 190, 50 + i, CARD, (c) => { c.save(); c.translate(0, -18); f(c); c.restore(); c.fillStyle = INK; c.font = '700 30px "Oswald"'; c.textAlign = 'center'; c.fillText(n, 0, 78); }));
  C.food = strip('THE FOOD', 78, { seed: 11 }); C.rules = strip('THE RULES', 78, { seed: 12 }); C.y30 = strip('1930', 150, { seed: 13, ...DK }); C.riot = strip('RIOT', 190, { seed: 14, ...RD, torn: [1, 0, 1, 0], amp: 7 });
  C.dis = strip('LEAF BLIGHT', 92, { seed: 15, ...RD }); C.close = tag('TREES PLANTED TOO CLOSE', 28, { seed: 16 });
  C.y45 = strip('1945', 130, { seed: 17, ...DK }); C.sold = strip('SOLD', 120, { seed: 18, ...RD }); C.spent = tag('SPENT', 38, { seed: 19 }); C.back = tag('SOLD BACK TO BRAZIL', 34, { seed: 20 });
  C.never = strip('HE NEVER WENT THERE', 96, { seed: 23, hl: 'NEVER' }); C.now = tag('FORDLÂNDIA, 2010', 30, { seed: 24, ...DK });
};
const scenes = [
  { a: 0, b: 4.22, draw(c, t, tq) {                                    // town in the Amazon
    const z = H.lerp(1.0, 1.62, eio(seg(t, 0, 2.6))) + t * .012, u = eio(seg(t, 0, 2.6)), cam = { x: H.lerp(-40, 118, u), y: H.lerp(20, -110, u), z };
    bgPaper(c, cam, '#d9cdb2'); place(c, cam, 1, 0, 0, -.02, 1, (cc) => { drawSpr(cc, C.mapA); const x = C.mapA.X(FORD[0]), y = C.mapA.Y(FORD[1]);
      if (tq >= .5) { const A = arrive(tq, .5, 'slideD'); pin(cc, x, y + A.dy * .3, 1.3); } marker(cc, loopPts(x, y - 8, 38, 34, 2.2), seg(tq, 3.2, 3.6), RED, 5); });
    const flat = { x: t * 4, y: 0, z: 1 + t * .008 };
    putSpr(c, flat, 1.0, C.aer, 325, -128, .03, 1, tq, 1.25, 'drop', (cc) => { tape(cc, -230, -190, 110, 32, -.5, 1); tape(cc, 240, -192, 100, 30, .4, 2); });
    const sway = Math.sin(tq * 2.2) * .012;
    place(c, flat, 1.15, -430 + (1 - eo(seg(tq, -.25, .17))) * -160, 30, -.02 + sway, 1.28, (cc) => drawSpr(cc, C.man)); putSpr(c, flat, 1.2, C.nm, -430, 292, -.03, 1.1, tq, .3, 'drop');
    putSpr(c, flat, 1.15, C.t1, 190, 160, -.015, 1, tq, 1.6, 'slideR'); putSpr(c, flat, 1.15, C.t2, 230, 272, .012, 1, tq, 2.65, 'slideU', (cc) => hilite(cc, C.t2.hl, seg(t, 3.35, 3.8), 5));
  } },
  { a: 4.22, b: 5.98, draw(c, t, tq) {                                 // rubber
    const k = t - 4.2, cam = { x: k * 16, y: -k * 6, z: 1 + k * .035 }; bgPaper(c, cam); block(c, cam, .55, -420, 0, 560, 900, 0, GREEN, 14, [0, 1, 0, 0]);
    putSpr(c, cam, 1, C.line, -90, -60, -.025, 1.22, tq, 4.1, 'drop', (cc) => { tape(cc, -270, -212, 110, 32, -.6, 3); marker(cc, loopPts(-160, 125, 105, 48, 1.4), seg(tq, 4.75, 5.1), RED, 7); });
    putSpr(c, cam, 1.15, C.rub, 220, 252, .015, 1.05, tq, 4.6, 'slideU', (cc) => hilite(cc, C.rub.hl, seg(t, 5.1, 5.5), 6));
  } },
  { a: 5.98, b: 11.05, draw(c, t, tq) {                                // the ships of 1928
    const k = seg(t, 6, 11), cam = { x: H.lerp(-40, 70, eio(k)), y: H.lerp(-110, 130, eio(k)), z: 1.02 + k * .06 }; bgPaper(c, cam, '#d9cdb2');
    const M = C.mapB, R = [[-83.2, 42.3], [-79, 43.4], [-70, 47.6], [-60, 48.6], [-51, 45], [-44, 32], [-41, 14], [-45, 3.5], [-50, .3], [-54.3, -2.2], FORD];
    const pts = []; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 12; j++) { const g = (n) => R[Math.max(0, Math.min(R.length - 1, n))], u = j / 12, f = (d) => .5 * (2 * g(i)[d] + (g(i + 1)[d] - g(i - 1)[d]) * u + (2 * g(i - 1)[d] - 5 * g(i)[d] + 4 * g(i + 1)[d] - g(i + 2)[d]) * u * u + (3 * g(i)[d] - g(i - 1)[d] - 3 * g(i + 1)[d] + g(i + 2)[d]) * u ** 3); pts.push([M.X(f(0)), M.Y(f(1))]); } pts.push([M.X(FORD[0]), M.Y(FORD[1])]);
    const pr = eio(seg(tq, 6.5, 10.6));
    place(c, cam, 1, 0, 0, -.012, 1, (cc) => { drawSpr(cc, M); inkArrow(cc, pts, Math.min(pr, .999), 4, RED, [13, 9]); pin(cc, pts[0][0], pts[0][1], 1.1, INK); pin(cc, ...pts[pts.length - 1], 1.4);
      const i = Math.min(pts.length - 1, Math.floor(pr * (pts.length - 1))); cc.save(); cc.translate(pts[i][0], pts[i][1] - 14 + Math.sin(tq * 5) * 2); cc.rotate(Math.sin(tq * 4) * .05); cc.scale(-1.0, 1.0); drawSpr(cc, C.ship); cc.restore();
      cc.save(); cc.translate(pts[0][0] - 20, pts[0][1] - 52); drawSpr(cc, C.dear); cc.restore(); if (tq >= 6.3) { cc.save(); cc.translate(pts.at(-1)[0] - 20, pts.at(-1)[1] + 34); drawSpr(cc, C.tap); cc.restore(); } });
    const f = { x: 0, y: 0, z: 1 }; putSpr(c, f, 1, C.y28, -415, 235, -.04, 1.1, tq, 6.15, 'drop');
    [[8.15, 455, -225, .04], [9.0, 480, -10, -.03], [10.0, 445, 215, .035]].forEach(([a, x, y, r], i) => putSpr(c, f, 1, C.cards[i], x, y, r, 1.06, tq, a, 'slideR', (cc) => tape(cc, 0, -96, 90, 26, .05, 5 + i)));
  } },
  { a: 11.05, b: 16.3, draw(c, t, tq) {                                // riot
    const k = t - 11, hit = 15.42, sh = tq >= hit && tq < hit + .5 ? (1 - (tq - hit) / .5) * 16 : 0, r = H.rng(Math.floor(tq * 12) + 9), cam = { x: k * 6 + (r() - .5) * sh, y: (r() - .5) * sh, z: 1 + k * .016 };
    bgPaper(c, cam); block(c, cam, .5, 0, 280, 1500, 330, -.01, '#8b6b4a', 15, [1, 0, 0, 0]);
    putSpr(c, cam, .9, C.aer2, -250, -110, -.03, 1.02, tq, 11.0, 'drop', (cc) => tape(cc, -300, -200, 110, 32, -.5, 6));
    [[C.food, 12.3, 330, -230, .02], [C.rules, 13.0, 360, -110, -.02]].forEach(([s, a, x, y, ro], i) => putSpr(c, cam, 1.1, s, x, y, ro, 1.1, tq, a, 'slideR', (cc) => { const w = s.w / 2 - 6; marker(cc, linePts(-w, 14, w, -12, 60 + i), seg(tq, a + .3, a + .55), RED, 11); }));
    for (let i = 0; i < 5; i++) { const x = -420 + i * 210, y = 200 + (i % 2) * 34, a = 11.5 + i * .12; if (tq < a) continue; const A = arrive(tq, a, 'drop'), d = Math.max(0, tq - hit);
      if (!d) place(c, cam, 1.15, x, y, A.r + i, A.s, (cc) => plate(cc)); else for (const h of [-1, 1]) { const vx = h * (150 + i * 30) + (i - 2) * 60, vy = -620 - (i * 137 % 260); place(c, cam, 1.3, x + vx * d, y + vy * d + 1100 * d * d, i + h * d * (4 + i % 3), 1.05, (cc) => plate(cc, h)); } }
    putSpr(c, cam, 1.1, C.y30, -350, -205, -.04, .95, tq, 14.1, 'drop'); putSpr(c, cam, 1.25, C.riot, 130, 30, -.05, 1.35, tq, hit, 'drop');
  } },
  { a: 16.3, b: 18.85, draw(c, t, tq) {                                // leaf blight
    const k = t - 16.3, cam = { x: k * 8, y: 0, z: 1.02 + k * .03 }; bgPaper(c, cam, '#e6dcc2'); block(c, cam, .5, 470, 0, 520, 900, 0, INK, 16, [0, 0, 0, 1]);
    const sick = seg(tq, 16.75, 18.4), A = arrive(tq, 16.2, 'slideL') || { dx: 0, r: 0 };
    place(c, cam, 1, -230 + A.dx, 130, A.r + Math.sin(tq * 1.7) * .015, 1.3, (cc) => { const body = (o) => { for (const a of LEAVES) { cc.save(); cc.rotate(a); cc.translate(26, 0); o(cc, a); cc.restore(); } };
      cc.save(); cc.shadowColor = 'rgba(40,28,15,.4)'; cc.shadowBlur = 16; cc.shadowOffsetY = 9; body((q) => leaflet(q, 262, 74, '#f8f5ee')); cc.restore();
      cc.strokeStyle = '#6b5a35'; cc.lineWidth = 9; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(0, 0); cc.quadraticCurveTo(8, 80, -20, 150); cc.stroke();
      let l = 0; body((q) => { q.save(); q.translate(6, 0); leaflet(q, 246, 64, H.rgba(H.mix('#57794a', '#a38a45', sick * .85))); q.clip(); q.strokeStyle = 'rgba(240,235,200,.5)'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 0); q.lineTo(246, 0); q.stroke(); q.lineWidth = 1.4; for (let i = 1; i < 10; i++) for (const s of [-1, 1]) { q.beginPath(); q.moveTo(i * 24, 0); q.lineTo(i * 24 + 26, s * 50); q.stroke(); }
        for (const p of spots) if (p.l === l) { const g = cl((sick * 1.25 - p.a) * 4); if (g > 0) { ell(q, p.u * 240, p.v, p.r * g * 1.25, p.r * g * 1.1); q.fillStyle = '#c9a24c'; q.fill(); ell(q, p.u * 240, p.v, p.r * g * .85, p.r * g * .8); q.fillStyle = '#3a2417'; q.fill(); } } q.restore(); l++; }); });
    // plantation from above: disease jumps tree to tree
    place(c, cam, 1.05, 420, -70, .02, 1, (cc) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const d = Math.hypot(i - 1, j - 4) / 6.5, b = sick * 1.15 > d + .05, x = (i - 2.5) * 62, y = (j - 2.5) * 62; ell(cc, x + 4, y + 6, 28, 28); cc.fillStyle = 'rgba(0,0,0,.35)'; cc.fill(); const r = H.rng(i * 9 + j); cc.beginPath(); for (let q = 0; q < 12; q++) { const a = q / 12 * TAU, R = (b ? 21 : 26) + r() * 6; cc.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } cc.closePath(); cc.fillStyle = b ? '#8a6a3c' : '#6f9160'; cc.fill(); ell(cc, x - 5, y - 6, 9, 8); cc.fillStyle = b ? '#a5824d' : '#8bab78'; cc.fill(); } });
    putSpr(c, cam, 1.1, C.dis, -240, 268, -.02, 1.08, tq, 16.95, 'slideU'); putSpr(c, cam, 1.1, C.close, 405, 190, -.015, 1.02, tq, 17.75, 'slideU');
  } },
  { a: 18.85, b: 21.68, draw(c, t, tq) {                               // 20 million swallowed
    const k = t - 18.8, cam = { x: 0, y: -k * 5, z: 1 + k * .03 }; bgPaper(c, cam); const hx = 0, hy = 235;
    place(c, cam, 1, hx, hy, 0, 1, (cc) => { const hole = edgePoly(760, 190, [1, 1, 1, 1], 88, 14); cc.save(); cc.lineJoin = 'round'; cc.lineWidth = 20; cc.strokeStyle = '#fbf8f0'; pathPoly(cc, hole); cc.stroke(); cc.restore(); pathPoly(cc, hole); cc.fillStyle = '#16211a'; cc.fill();
      cc.save(); pathPoly(cc, hole); cc.clip(); const r = H.rng(5); for (let i = 0; i < 26; i++) { cc.save(); cc.translate(-380 + i * 30, 120); cc.rotate(-1.57 + (r() - .5) * .9 + Math.sin(tq * 2 + i) * .04); leaflet(cc, 100 + r() * 70, 18, ['#2f4a33', '#3d5c3f', '#24382a'][i % 3]); cc.restore(); } cc.restore(); });
    c.save(); c.beginPath(); c.rect(0, 0, 1280, 360 + hy + 22); c.clip(); for (let i = 0; i < 26; i++) { const a = 18.95 + i * .085, u = (tq - a) / .85; if (u < 0 || u > 1) continue; const r = H.rng(300 + i), x0 = (r() - .5) * 900; place(c, cam, 1.05, H.lerp(x0, hx + x0 * .38, u), H.lerp(-470, hy + 70, u * u), (r() - .5) * 2.4 * (1 - u * .3) + u, .95, (cc) => drawSpr(cc, C.note)); } c.restore();
    const v = Math.round(20 * eo(seg(tq, 19.35, 20.45))) * 1e6; if (tq >= 19.3) { const A = arrive(tq, 19.3, 'drop'), f = v >= 2e7 ? 1 + .1 * (1 - seg(tq, 20.42, 20.7)) : 1; place(c, cam, 1.1, 0, -70, -.02 + A.r, 1.28 * A.s * f, (cc) => { const s = num('$' + v.toLocaleString('en-US'), 118, { seed: 26, ...(v >= 2e7 ? RD : DK) }); drawSpr(cc, s); }); }
  } },
  { a: 21.68, b: 26.55, draw(c, t, tq) {                               // 1945: true-scale bars, 20,000,000 vs 250,000
    const k = t - 21.7, cam = { x: k * 7, y: 0, z: 1 + k * .014 }; bgPaper(c, cam, '#e9dfc8'); block(c, cam, .5, 0, 330, 1500, 130, 0, INK, 17);
    const h = 480 * eo(seg(tq, 21.95, 22.7)); if (h > 4) place(c, cam, 1, -190, 262 - h / 2, 0, 1, (cc) => { const p = edgePoly(230, h, [0, 0, 0, 0], 44, 3); shadowFill(cc, p, RED); texture(cc, p, .6); cc.save(); pathPoly(cc, p); cc.clip(); cc.strokeStyle = 'rgba(255,240,220,.2)'; cc.lineWidth = 2; for (let y = -h / 2; y < h / 2; y += 24) { cc.beginPath(); cc.moveTo(-115, y); cc.lineTo(115, y); cc.stroke(); } cc.restore(); });
    if (tq >= 22.5) place(c, cam, 1.02, -190, -60, 0, 1, (cc) => { drawSpr(cc, num('$20M', 92, { seed: 27 })); cc.translate(0, 84); drawSpr(cc, C.spent); });
    putSpr(c, cam, 1.05, C.y45, -440, -215, -.04, 1, tq, 22.0, 'drop'); putSpr(c, cam, 1.05, C.back, 260, 6, .01, 1.15, tq, 24.0, 'slideR');
    if (tq >= 25.3) place(c, cam, 1, 260, 259, 0, 1, (cc) => { cc.fillStyle = '#e8b530'; cc.fillRect(-115, -3, 230, 6); marker(cc, loopPts(0, -2, 150, 34, 4.1), seg(tq, 26.0, 26.35), RED, 6); });
    if (tq >= 25.3) { const A = arrive(tq, 25.3, 'drop'); place(c, cam, 1.08, 260, 145, .015 + A.r, 1.25 * A.s, (cc) => drawSpr(cc, num('ABOUT $250,000', 76, { seed: 28, hl: '$250,000' }))); if (t > 25.9) place(c, cam, 1.08, 260, 145, .015, 1.25, (cc) => hilite(cc, num('ABOUT $250,000', 76).hl, seg(t, 25.9, 26.25), 8)); }
    putSpr(c, cam, 1.15, C.sold, 290, -170, -.12, 1.25, tq, 23.55, 'drop');
  } },
  { a: 26.55, b: 99, draw(c, t, tq) {                                  // he never went
    const k = t - 26.5, cam = { x: k * 9, y: -k * 3, z: 1.0 + .02 * k }; bgPaper(c, cam); block(c, cam, .5, 430, 0, 620, 900, 0, GREEN, 18, [0, 0, 0, 1]);
    putSpr(c, cam, .95, C.town, 90, -70, .018, 1.12, tq, 26.45, 'drop', (cc) => { tape(cc, -350, -236, 120, 34, -.55, 7); tape(cc, 350, -238, 110, 32, .45, 8); });
    putSpr(c, cam, 1.0, C.now, -60, -290, -.02, 1.1, tq, 26.9, 'slideD');
    const go = seg(tq, 28.3, 28.95), mx = -395, my = 10;
    if (tq >= 28.3) place(c, cam, 1.1, mx, my, -.02, 1.2, (cc) => { cc.save(); personPath(cc); cc.fillStyle = 'rgba(250,246,236,.9)'; cc.fill(); cc.setLineDash([12, 9]); cc.lineWidth = 5; cc.strokeStyle = RED; cc.stroke(); cc.restore(); cc.fillStyle = RED; cc.font = '400 74px "Anton"'; cc.textAlign = 'center'; if (tq > 28.9) cc.fillText('?', 0, 40); });
    if (go < 1 && tq >= 26.95) { const A = arrive(tq, 26.95, 'slideL'); place(c, cam, 1.15, mx + A.dx - eio(go) * 520, my - go * 30, -.02 + A.r - go * .3, 1.2, (cc) => drawSpr(cc, C.man)); }
    if (tq >= 26.95 && go < .5) putSpr(c, cam, 1.2, C.nm, mx, 285, -.03, 1.05, tq, 27.2, 'drop');
    putSpr(c, cam, 1.15, C.never, 60, 240, -.015, 1.1, tq, 28.55, 'slideU', (cc) => hilite(cc, C.never.hl, seg(t, 28.95, 29.4), 12));
    putSpr(c, cam, 1.05, C.hosp, 425, -150, .05, .95, tq, 29.6, 'drop', (cc) => tape(cc, 0, -134, 100, 30, .06, 9));
  } },
];
const score = (k) => {
  const P = (n, t, g, o) => k.play(n, t, { gain: g, ...o });
  [.3, 1.25, 1.6, 2.65, 4.15, 4.6, 6.15, 8.15, 9, 10, 11.05, 12.3, 13, 14.1, 16.95, 17.75, 22, 24, 25.3, 26.5, 26.95, 28.55, 29.6].forEach((t, i) => { P('slap', t + .02, .3); P('paper', t, .35, { dur: .16 }); });
  scenes.slice(1).forEach((s) => P('paper', s.a - .12, .5, { dur: .3 }));
  [[3.35, .45], [5.1, .4], [25.9, .35], [28.95, .45]].forEach(([t, d]) => P('stroke', t, .5, { dur: d, material: 'marker' })); [[3.2, .4], [4.75, .35], [12.6, .25], [13.3, .25], [26, .35]].forEach(([t, d]) => P('stroke', t, .5, { dur: d, material: 'sharpie' }));
  for (let i = 0; i < 5; i++) P('tock', 11.5 + i * .12, .25, { f: 900 + i * 60 });
  P('thud', 15.42, .7); { const r = H.rng(3); for (let i = 0; i < 26; i++) k.tone(15.43 + r() * .5, { f: 1500 + r() * 3200, dur: .12 + r() * .16, gain: .045, pan: r() * 1.4 - .7, verb: .15 }); }
  for (let i = 0; i < 9; i++) P('tick', 16.8 + i * .18, .22, { f: 1600 }); for (let i = 0; i < 12; i++) P('tick', 19.35 + i * .09, .3); P('press', 20.45, .6); P('stamp', 23.57, .75); P('ding', 29.4, .3, { f: 'A5' });
  // music: slow plucked figure on a warm pad, resolves at the end
  const ch = [['D3', 'A3', 'D4', 'F4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['F3', 'C4', 'F4', 'A4'], ['C3', 'G3', 'C4', 'E4']], bar = 2.4;
  for (let i = 0; i * bar < DUR - 1; i++) { const n = i * bar > 15.4 && i * bar < 21 ? [['G2', 'D3', 'G3', 'Bb3'], ['A2', 'E3', 'A3', 'C#4']][i % 2] : ch[i % 4]; n.forEach((f, q) => k.tone(i * bar, { f, type: 'triangle', dur: bar + .5, gain: .05, a: .5, hold: bar - .6, bus: 'music', filter: 'lowpass', f2: 900, pan: (q - 1.5) * .25, verb: .3 }));
    [0, 2, 1, 3, 2, 1, 3, 2].forEach((q, j) => k.tone(i * bar + j * .3, { f: k.hz(n[q]) * 2, type: 'triangle', dur: .5, gain: .06, a: .004, bus: 'music', filter: 'lowpass', f2: 2200, pan: (j % 3 - 1) * .3, verb: .25 })); }
};
film({ dur: DUR, photos: ['aerial', 'line', 'town', 'hosp'], init, scenes, score });
