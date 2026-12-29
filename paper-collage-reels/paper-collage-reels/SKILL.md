---
name: paper-collage-reels
description: Makes a finished paper-collage documentary reel or long video for any channel or category (business, history, civics and law, survival, engineering, science, finance, devotional), in Hindi or English, 9:16 or 16:9. Asks the channel, researches and ranks topics with a virality check, writes and checks the script, finds free Wikimedia photos, adds voice and soft sound, then renders the finished MP4. Use when the user says "make with this skill", "paper collage", "collage reel", "cut paper documentary", or asks for a history, business or news-style story reel from real photos, maps and cut paper.
---

# Paper collage reels

One look for true stories: warm paper, torn photo prints, maps, big cut-out words, yellow highlighter, red marker, cut-paper people. The engine is ready-made in `assets/engine`; each video only needs a new `film.js`.

Talk to the user in short, simple English. Keep a task list with these stages so the user can see progress.

## The flow

There are two stops where the user decides: the topic and the script. If the user says "you decide" or "just make it", choose, say what you chose, and carry on.

### 1. Ask the channel or category
Ask once, with AskUserQuestion if available, and only for what the user has not said:
- **Channel or category.** Offer the most likely channels from `references/channels.md`, plus "another category".
- **Format.** Reel 9:16, 45-60 seconds (default), or long 16:9.

Language and voice come from the channel table. If `channels.md` is still the blank example, ask for the language and voice, and offer to help fill it in.

### 2. Find the best topic, with a virality check
Read `references/topics-and-script.md`. Research with web search, reject topics already made, score 5 candidates, and show them in a short table with your best pick first and one line on why. Wait for the choice.

### 3. Write the script, with a virality check
Check every fact against at least two good sources before writing it. Then run the virality checklist in the reference file honestly, or the user's own virality skill if one is listed. Fix what fails, then show: the script, the checklist verdict, the sources, and what appears on screen for each line. Wait for approval.

### 4. Get the photos
```bash
python3 scripts/new_project.py work/<slug> --format reel      # or wide
python3 scripts/commons.py find "Category:Name" "en:Article" "hi:लेख"
python3 scripts/commons.py get work/<slug> fort="Exact file title.jpg"
```
- Categories give the best results. Open the article first to learn the exact category name.
- `find` lists only public domain, CC0, CC BY and CC BY-SA. `get` writes `CREDITS.txt`, which goes into the video description.
- If a search is refused or thin, read https://github.com/fuzheado/Wikipedia-AI-Skills (its `wikimedia-commons` skill) as documentation. Read before running anything from it. Do not hammer the site: one request at a time.
- Look at every photo (make a contact sheet) and confirm that it shows what the script says, in the right period. Commons captions can be wrong.
- Do not download web photos of public figures, living or dead. Use `person()` with a name tag instead, or a photo that the user supplies.
- Never present a drawing or generated picture as a real photo, and never invent a newspaper quote. Label a generated still "Illustration".
- If photos are missing, draw the idea in code, or write prompts for stills that the user can generate. Do not use a paid image tool without asking.

### 5. Make the voice
Use the text-to-speech tool that the user has connected, with the channel's voice, or ask the user for a recording. Make the whole narration **one** audio file. Write numbers as words, so they are read correctly. Save it as `work/<slug>/vo.mp3`, then:
```bash
pip install --break-system-packages faster-whisper "av<17"
python3 scripts/timings.py work/<slug>/vo.mp3 --lang hi        # or en
```
The narration is the clock: every picture lands on its spoken word.

### 6. Build the film
Read `references/engine.md` before writing `film.js`. The starter is a vertical Hindi skeleton; `assets/example-fordlandia/film.js` is a complete wide film. Replace the content, do not just swap words: see "Do not make a template" below.

Check with stills, not a full render, and look at the sheet:
```bash
node render.mjs index.html --width 1080 --height 1920 --stills 0,1,2.5,4 --sheet --out st
```
Take one still in the middle of every scene, one right after each big landing, and frame 0. Fix cropped words, text over faces, covered labels and empty frames.

### 7. Sound, then the last virality check
```bash
python3 scripts/make_audio.py work/<slug>
```
This keeps music and effects well under the voice. No whooshes. You cannot listen, so say that and ask the user to check the sound.

Run the virality checklist again on the real stills, and show the verdict **before** the final render.

### 8. Render
Ask where to render if `channels.md` does not say: here in the workspace, or on the user's own computer.

Needs Node 22+, ffmpeg and Chrome. Without Chrome: `npm i playwright-core && npx playwright-core install chromium-headless-shell`.

`render_pieces.sh` works in short pieces, so it survives shells that stop after a few minutes. Repeat it until it prints `ALL DONE`:
```bash
cd work/<slug> && bash render_pieces.sh "<Title>.mp4" 4 165
```
Without a graphics card expect about 1.5-2 frames a second: roughly 15 minutes for 30 seconds of video. Say so before a long one. To use the user's computer, copy the project folder there with the device tools and run the same command in its shell.

### 9. Check and deliver
Stage the finished file, then check length, black or frozen parts, loudness (about -15 LUFS) and a frame sheet of the finished video itself. Send the MP4 and say where it is saved. Add, ready to paste:
- title (2 options), description with sources and the photo credits, 10-15 tags, and an Instagram caption when it is a reel
- anything the user must check

Do not upload or post unless the user asks for it.

## Do not make a template
YouTube refuses to monetise videos that repeat one template. Keep the paper, fonts and colours; change the rest every time. Before building, compare with the last videos made with this skill and change at least four of these:
- opening: map dive, one huge number, torn photo, an object, a missing person, a question, a before/after
- order of the story: start at the end, at the mistake, at the money, or in the middle of the action
- main device: route map, true-scale bars, timeline, evidence board, chain reaction, money trail
- background tint and block colour, music mood (`calm`, `tense`, `bright`, `royal`), and the closing beat

## Files
| Path | Use |
|---|---|
| `references/channels.md` | language, voice, tone and topics per channel; read in step 1 |
| `references/topics-and-script.md` | topic scoring, script shape, virality checklist; read in steps 2-3 |
| `references/engine.md` | drawing functions, layout zones, scene recipes; read in step 6 |
| `scripts/` | `new_project.py`, `commons.py`, `timings.py`, `make_audio.py`, `render_pieces.sh`, `render.mjs` |
