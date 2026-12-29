// STARTER: a 10 second vertical skeleton in Hindi. Copy the folder, then replace the beats, times and words.
// Frame is 720 x 1280 units, (0,0) in the centre. Keep key text inside x -310..270, y -500..330 (app buttons cover the rest).
const DUR = 10.4, PIN = [-55.5, -3.8];
const init = () => {
  C.map = mapSpr(1300, 1700, -58, -9, 24, 21, ['Brazil']);
  C.aer = printOf(photo('aerial', 560, 400, [0.1, 0.02, 0.9], { con: 1.5, lift: .2 }), 31, [0, 1, 1, 0], 14, 8, 'Ford Motor Company, 1934');
  C.man = person({ hat: 'bowler' }); C.nm = tag('हेनरी फ़ोर्ड', 40, { seed: 3, ...DK });
  C.h1 = strip('अमेज़न के जंगल में', 92, { seed: 4, hl: 'जंगल' }); C.h2 = strip('पूरा शहर!', 130, { seed: 5, ...RD });
  C.spent = tag('कुल खर्च', 44, { seed: 6 }); C.back = tag('वापस मिले', 44, { seed: 7 }); C.a = strip('$2 करोड़', 84, { seed: 8 }); C.b = strip('करीब $2.5 लाख', 84, { seed: 9, hl: '$2.5 लाख' });
  C.q = strip('और फ़ोर्ड वहाँ', 84, { seed: 10 }); C.q2 = strip('कभी गए ही नहीं', 100, { seed: 11, hl: 'कभी' });
};
const scenes = [
  { a: 0, b: 3.6, draw(c, t, tq) {
    const u = eio(seg(t, 0, 2.4)), cam = { x: H.lerp(0, 40, u), y: H.lerp(40, -120, u), z: H.lerp(1, 1.5, u) + t * .01 }; bgPaper(c, cam, '#d9cdb2');
    place(c, cam, 1, 0, 0, -.02, 1, (cc) => { drawSpr(cc, C.map); const x = C.map.X(PIN[0]), y = C.map.Y(PIN[1]); if (tq >= .4) pin(cc, x, y, 1.6); marker(cc, loopPts(x, y - 10, 44, 38, 2.2), seg(tq, 2.6, 3), RED, 6); });
    place(c, FLAT, 1.1, -205, 60, Math.sin(tq * 2.2) * .012, 1.15, (cc) => drawSpr(cc, C.man)); putSpr(c, FLAT, 1.2, C.nm, -205, 285, -.03, 1, tq, .3, 'drop');
    putSpr(c, FLAT, 1, C.aer, 105, -40, .03, .82, tq, 1.2, 'drop', (cc) => tape(cc, 0, -212, 110, 32, .05, 1));
    putSpr(c, FLAT, 1.1, C.h1, -10, -500, -.02, 1, tq, .7, 'slideL', (cc) => hilite(cc, C.h1.hl, seg(t, 1.3, 1.7), 5)); putSpr(c, FLAT, 1.1, C.h2, 0, -335, .02, 1, tq, 1.7, 'slideR');
  } },
  { a: 3.6, b: 6.9, draw(c, t, tq) {
    const k = t - 3.6, cam = { x: 0, y: -k * 6, z: 1 + k * .02 }; bgPaper(c, cam, '#e9dfc8'); block(c, cam, .6, 0, 560, 900, 400, 0, INK, 17);
    bars(c, cam, -165, 165, 350, 640, 20000000, 250000, tq, 3.8, 5.2, 210);
    putSpr(c, cam, 1.05, C.a, -150, -120, -.02, 1, tq, 4.2, 'drop'); putSpr(c, cam, 1.05, C.spent, -150, -20, .01, 1, tq, 4.4, 'slideU');
    putSpr(c, cam, 1.05, C.b, 120, 180, .015, .82, tq, 5.2, 'drop', (cc) => hilite(cc, C.b.hl, seg(t, 5.6, 6), 8)); putSpr(c, cam, 1.05, C.back, 165, 280, 0, 1, tq, 5.4, 'slideU');
    count(c, FLAT, 0, -440, t, tq, 3.8, 5.0, 0, 20000000, (v) => '$' + v.toLocaleString('en-IN'), 100);
  } },
  { a: 6.9, b: 99, draw(c, t, tq) {
    const k = t - 6.9, cam = { x: k * 5, y: 0, z: 1 + k * .015 }; bgPaper(c, cam); block(c, cam, .5, 0, 330, 1000, 760, 0, GREEN, 18, [1, 0, 0, 0]);
    putSpr(c, cam, .95, C.aer, 0, -130, .02, 1.1, tq, 6.8, 'drop', (cc) => { tape(cc, -260, -205, 110, 32, -.5, 2); tape(cc, 260, -205, 110, 32, .5, 3); });
    if (tq > 7.2) place(c, cam, 1.1, -200, 190, -.02, 1, (cc) => ghost(cc, {}, tq > 7.6 ? '?' : ''));
    putSpr(c, cam, 1.1, C.q, 0, -480, -.02, 1, tq, 7.4, 'slideL'); putSpr(c, cam, 1.1, C.q2, 55, 270, .015, .95, tq, 8.2, 'slideU', (cc) => hilite(cc, C.q2.hl, seg(t, 8.6, 9), 9));
  } },
];
const score = (k) => { paperSounds(k, { lands: [.3, .7, 1.2, 1.7, 3.8, 4.2, 5.2, 6.9, 7.4, 8.2], marks: [[1.3], [2.6], [5.6], [8.6]], joins: [3.6, 6.9] }); k.play('press', 5, { gain: .6 }); musicBed(k, DUR, 'calm'); };
film({ dur: DUR, photos: ['aerial'], init, scenes, score });
