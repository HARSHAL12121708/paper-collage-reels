#!/usr/bin/env python3
"""Word times from the narration: timings.py vo.mp3 [--lang en|hi]. Prints word@seconds, then the pauses.
Needs: pip install faster-whisper "av<17". Hindi spelling may differ from the script; trust the times and the order, not the spelling."""
import argparse, re, subprocess
p = argparse.ArgumentParser(); p.add_argument('audio'); p.add_argument('--lang', default='en'); a = p.parse_args()
try:
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel('small.en' if a.lang == 'en' else 'small', compute_type='int8').transcribe(a.audio, language=a.lang, word_timestamps=True)
    for s in segs: print(' '.join(f'{w.word.strip()}@{w.start:.2f}' for w in s.words))
except Exception as e: print(f'no word times ({e}); place words by the pauses below')
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.audio, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('pauses:', ' '.join(f'{x}-{y}' for x, y in zip(re.findall(r'silence_start: ([\d.]+)', o), re.findall(r'silence_end: ([\d.]+)', o))))
print('length:', re.search(r'Duration: ([\d:.]+)', o).group(1))
