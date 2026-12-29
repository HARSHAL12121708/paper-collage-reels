#!/usr/bin/env python3
"""Create a project folder: new_project.py OUT_DIR [--format reel|wide] [--example]"""
import argparse, pathlib, shutil
p = argparse.ArgumentParser(); p.add_argument('out'); p.add_argument('--format', choices=['reel', 'wide'], default='reel'); p.add_argument('--example', action='store_true', help='start from the finished Fordlandia film (wide)')
a = p.parse_args(); root = pathlib.Path(__file__).resolve().parent.parent; out = pathlib.Path(a.out)
if out.exists() and any(out.iterdir()): raise SystemExit(f'{out} is not empty')
shutil.copytree(root / 'assets' / ('example-fordlandia' if a.example else 'starter'), out, dirs_exist_ok=True); shutil.copytree(root / 'assets/engine', out / 'engine')
for f in ('render.mjs', 'render.LICENSE.txt', 'render_pieces.sh'): shutil.copy(root / 'scripts' / f, out / f)
if not a.example:
    h = out / 'index.html'; h.write_text(h.read_text(encoding='utf8').replace("FORMAT = 'reel'", f"FORMAT = '{a.format}'"), encoding='utf8')
print('created', out)
