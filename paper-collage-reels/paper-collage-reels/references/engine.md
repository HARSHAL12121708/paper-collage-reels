# Engine guide

Contents: project files, coordinates, making pieces, putting them on screen, live marks, ready devices, film() and sound, common faults.

## Project files
`index.html` sets `window.FORMAT` ('reel' = 1080x1920, 'wide' = 1920x1080). `engine/` is shared code: do not edit it for one video. `film.js` is the video. Photos are in `ph/name.jpg`. The voice is `vo.mp3` and the final sound is `mix.wav`.

## Coordinates
(0,0) is the centre. A reel is 720 x 1280 units, wide is 1280 x 720; the engine scales up 1.5 times.
- **Reel safe area:** key words and faces inside x -310..270 and y -500..330. App buttons and captions cover the right edge and the bottom.
- **Wide safe area:** x -580..580, y -310..310.
- Smallest text: 40 for labels in a reel, 28 in wide. Headlines 84-150.
- A strip's width is about 0.45 x size x letters in English. Check it: `spr.w`.

Every frame depends only on `t` (seconds). Use `tq` (12 steps a second) for cut-paper movement and `t` for camera and highlighter. No `Math.random()`: use `H.rng(seed)`.

## Making pieces, once, in init(), stored on C
| Call | Gives |
|---|---|
| `photo(name, w, h, [x, y, width], {con, lift, col})` | crop as fractions of the photo; ink halftone, or `col: 1` to keep colour (good for "today") |
| `printOf(img, seed, [top, right, bottom, left], border, amp, credit)` | torn print; 1 = torn side; short credit in the corner |
| `strip(text, px, {seed, hl, ...DK or ...RD})` | headline strip; `hl` is the word to highlight; DK dark, RD red. English and Hindi |
| `tag(text, px, opts)` | smaller label |
| `card(w, h, seed, colour, (c) => {...})` | paper card with your own drawing on it |
| `person({hat, body, col, accent, skin})` | cut-paper person; hat bowler, turban, cap or none; body coat or dress |
| `mapSpr(w, h, lon, lat, k, seed, ['India'])` | map centred there, k units per degree; the named countries are tinted. Use `M.X(lon)`, `M.Y(lat)` |
| `makeClipping({...})` | newspaper look with unreadable body text. Only for a real headline with its real source and date |
| `sprite(w, h, pad, (c) => {...})` | anything else you draw |

Maps use Natural Earth outlines. Borders in disputed regions, Kashmir included, may not match India's official map. For an Indian audience, frame the map so that no disputed border shows, or draw a simple map without borders.

## Putting them on screen, in a scene's draw(c, t, tq)
- `bgPaper(c, cam, tint)` first. `cam = {x, y, z}`; keep it always drifting a little.
- `block(c, cam, depth, x, y, w, h, rot, colour, seed, torn)`: flat colour shape behind things.
- `putSpr(c, cam, depth, spr, x, y, rot, scale, tq, start, 'drop'|'slideL'|'slideR'|'slideU'|'slideD', (cc) => {...})`: lands at `start`; the last function draws on top, in the piece's own space.
- `place(c, cam, depth, x, y, rot, scale, (cc) => {...})`: anything moving freely.
- Depth: 0.5 behind, 1 main, 1.2 in front. `FLAT` is a still camera.

Set `start` about 0.1 s before the spoken word.

## Live marks
`hilite(cc, spr.hl, seg(t, a, b), seed)`, `marker(cc, loopPts(x, y, rx, ry, seed), seg(tq, a, b), RED, 6)` for a ring, `linePts` for a strike-out, `tape(cc, x, y, w, h, rot, seed)`, `pin(cc, x, y, size)`, `inkArrow(cc, points, progress, width, colour, dash)`.

## Ready devices
- `count(c, cam, x, y, t, tq, a, b, from, to, format, px)`: running number that turns red when it lands.
- `bars(c, cam, xBig, xSmall, base, height, big, small, tq, a, a2)`: two bars at true scale.
- `route(M, [[lon, lat], ...])`: smooth path points for `inkArrow` and a moving vehicle.
- `ghost(cc, personOptions, '?')`: dashed outline of a missing person.
- Look in `assets/example-fordlandia/film.js` for: ship route with cards, plates breaking, disease spreading over a leaf and a field, notes falling into a hole, a stamp.

Draw a new device for the story's main idea in each video. That is what stops the videos looking alike.

## film() and sound
```js
film({ dur, photos: ['fort'], init, scenes: [{ a: 0, b: 4.2, draw(c, t, tq) {} }, ...], score });
```
Scenes run in order; the end of one is the start of the next. The engine joins them with a soft sideways blur. Make `dur` 1-1.5 s longer than the voice.

`score(k)`: call `paperSounds(k, {lands: [...], marks: [[t, length]], joins: [...]})` and `musicBed(k, dur, 'calm'|'tense'|'bright'|'royal', {bar, step})`. Single sounds: `k.play('thud'|'stamp'|'tick'|'tock'|'press'|'ding', t, {gain})`. Never use a whoosh.

## Common faults
- A word is cut off at the edge: measure `spr.w * scale`, and remember that the camera moves it.
- A sentence covers a face or label: move the sentence, not the face.
- A dark photo turns to mud: raise `lift` to 0.2 and `con` to 1.5.
- Hindi is cut at the top: it is not a font fault, the strip is too close to another piece.
- The page never becomes ready: a photo name in `photos` has no file in `ph/`.
- Empty paper for more than a second: bring the next piece in earlier.
