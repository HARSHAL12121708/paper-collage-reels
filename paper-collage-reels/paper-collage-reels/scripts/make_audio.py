#!/usr/bin/env python3
"""Render the film's own sound score and mix it well under the voice: make_audio.py PROJECT_DIR [--vo vo.mp3]
Writes PROJECT_DIR/mix.wav. Needs Python playwright, ffmpeg and Chrome/Chromium."""
import argparse, base64, functools, glob, http.server, os, pathlib, shutil, subprocess, threading
from playwright.sync_api import sync_playwright
p = argparse.ArgumentParser(); p.add_argument('dir'); p.add_argument('--vo'); a = p.parse_args(); d = pathlib.Path(a.dir).resolve(); vo = pathlib.Path(a.vo) if a.vo else d / 'vo.mp3'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(d))); threading.Thread(target=srv.serve_forever, daemon=True).start()
exe = os.environ.get('CHROME_PATH') or next(filter(None, map(shutil.which, ('google-chrome', 'chromium', 'chromium-browser'))), None) or next(iter(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium*/*/chrome*'))), None)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe, args=['--no-sandbox']); g = b.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); g.wait_for_function('window.__ready===true', timeout=90000)
    D = g.evaluate('DURATION'); s = g.evaluate("async()=>{const r=await SOUND.renderOffline(window.scoreSound,DURATION,48000,{voiceover:false});const u=new Uint8Array(r.inter.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"); b.close()
fx = d / 'fx.f32'; fx.write_bytes(base64.b64decode(s))
inp = ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', str(fx)]; end = f'afade=t=out:st={D - .6}:d=0.6'
if vo.exists():
    L = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(vo)]))
    if L > D: raise SystemExit(f'voice is {L:.1f}s but the film is {D}s: make DUR longer')
    # voice at -15 LUFS, music and effects at -29 and ducked again while he speaks
    f = f'[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000,apad,atrim=0:{D},asplit[v][k];[0:a]loudnorm=I=-29:TP=-6:LRA=14,aresample=48000[f];[f][k]sidechaincompress=threshold=0.04:ratio=2.5:attack=15:release=350[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=false,{end}[o]'; inp += ['-i', str(vo)]
else: print('no voice file: mixing music and effects only'); f = f'[0:a]loudnorm=I=-20:TP=-3,aresample=48000,{end}[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inp, '-filter_complex', f, '-map', '[o]', '-t', str(D), str(d / 'mix.wav')], check=True); fx.unlink(); print('mix.wav', D, 's')
