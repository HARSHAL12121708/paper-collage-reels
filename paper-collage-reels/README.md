# Paper Collage Reels

A Claude skill that makes documentary reels and long videos in a cut-paper style: torn photo prints, maps, big paper words, yellow highlighter and red marker. Hindi and English, 9:16 or 16:9.

![Frames from the example film](preview.jpg)

## What it does

1. Asks for your channel or category, and the format.
2. Finds and scores 5 topics with a virality check. You choose.
3. Writes a fact-checked script and checks it again. You approve.
4. Finds free photos on Wikimedia Commons and saves the credits.
5. Adds the voice, soft paper sounds and music under it.
6. Builds the video in code and renders an MP4.
7. Writes the title, description, tags and caption.

## Install

**In the Claude app:** download this repository (green **Code** button, then **Download ZIP**), unzip it, and zip the inner `paper-collage-reels` folder, the one with `SKILL.md` in it. Upload that zip as a skill in Claude's settings.

**In Claude Code:** copy the inner folder into your skills folder.
```bash
git clone <this repository's address>
cp -r paper-collage-reels/paper-collage-reels ~/.claude/skills/
```

Then open `references/channels.md` and replace the blank example with your own channels.

## Use

Tell Claude: **"Make a reel with the paper collage skill."**

Or say more at once: "Paper collage reel, history channel, Hindi, 60 seconds. You decide the topic."

## Try the example without Claude

Needs Node 22+, ffmpeg, Chrome and Python 3.
```bash
cd paper-collage-reels
python3 scripts/new_project.py my-film --example
cd my-film
node render.mjs index.html --stills 0,4,16,30 --sheet --out stills     # quick look
pip install playwright && python3 ../scripts/make_audio.py .            # music and effects
bash render_pieces.sh film.mp4                                         # full video; repeat until ALL DONE
```
On Windows, run the last line in Git Bash or WSL.

## Needs

- Python packages: `playwright`, `pillow`, and `faster-whisper` with `av<17` for word timings
- A voice: any text-to-speech tool connected to Claude, or your own recording saved as `vo.mp3`

## Good to know

- Without a graphics card, rendering takes about 15 minutes for 30 seconds of video.
- Check the licence of every photo, and put `CREDITS.txt` in your video description.
- Map borders come from Natural Earth and may differ from your country's official map.
- The virality score is a judgement, not a promise of views.

## Licence

MIT for the skill, see [LICENSE](LICENSE). Fonts, map data, photos and the renderer belong to others, see [THIRD_PARTY.md](THIRD_PARTY.md).
