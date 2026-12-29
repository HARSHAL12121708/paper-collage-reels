#!/usr/bin/env python3
"""Find and download free photos from Wikimedia Commons, one slow request at a time.

  commons.py find "Category:Fordlândia" "en:Fordlândia" "search:Ford assembly line"   list files with licence, date, author
  commons.py get PROJECT_DIR name="File title.jpg" name2="Other.jpg"                   download as ph/name.jpg and write CREDITS.txt

find accepts a Commons category, a Wikipedia article as lang:Title, or search:words. Categories work best; search is often rate limited.
Only public domain, CC0, CC BY and CC BY-SA files are listed or downloaded.
"""
import html, json, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
UA = 'PaperCollageReels/1.0 (https://commons.wikimedia.org/; documentary photo lookup) python-urllib'
FREE = re.compile(r'^(public domain|pd\b|cc0|cc by(-sa)? \d|cc-by(-sa)?-\d|no restrictions)', re.I)

def fetch(url, binary=False):
    err = None
    for k in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=40) as r:
                b = r.read()
            time.sleep(1.5)
            if binary: return b
            d = json.loads(b)
            if 'error' not in d: return d
            err = d['error'].get('code'); wait = 6
        except urllib.error.HTTPError as e:
            if e.code == 404: raise SystemExit(f'not found: {url}')
            ra = e.headers.get('retry-after') or ''; err = f'HTTP {e.code}'; wait = min(int(ra), 45) if ra.isdigit() else 8 * (k + 1)
        except (urllib.error.URLError, TimeoutError) as e: err = e; wait = 6
        time.sleep(wait)
    raise SystemExit(f'Wikimedia did not answer ({err}). Wait a few minutes, then try again.')

def api(host, **p):
    return fetch(f'https://{host}/w/api.php?' + urllib.parse.urlencode({**p, 'action': 'query', 'format': 'json', 'maxlag': 5, 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': 1280}))

def rows(d):
    for p in d.get('query', {}).get('pages', {}).values():
        if not p.get('imageinfo'): continue
        i = p['imageinfo'][0]; m = i.get('extmetadata', {})
        g = lambda k: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', str(m.get(k, {}).get('value', ''))))).strip()
        yield dict(title=p['title'].split(':', 1)[1], w=i['width'], h=i['height'], mime=i.get('mime', ''), lic=g('LicenseShortName'), date=g('DateTimeOriginal')[:24], artist=g('Artist')[:70], desc=g('ImageDescription')[:110], thumb=i.get('thumburl') or i['url'], page=i.get('descriptionurl', ''))

def find(qs):
    seen = set()
    for q in qs:
        print('##', q); n = 0
        if q.startswith('Category:'): d = api('commons.wikimedia.org', generator='categorymembers', gcmtitle=q, gcmtype='file', gcmlimit=50)
        elif q.startswith('search:'): d = api('commons.wikimedia.org', generator='search', gsrsearch=q[7:], gsrnamespace=6, gsrlimit=20)
        elif re.match(r'^[a-z]{2,3}:', q): l, t = q.split(':', 1); d = api(f'{l}.wikipedia.org', generator='images', titles=t, gimlimit=50, redirects=1)
        else: raise SystemExit(f'use Category:..., lang:Article or search:words, not "{q}"')
        for r in rows(d):
            if r['title'] in seen or not r['mime'].startswith('image/') or 'svg' in r['mime'] or r['w'] < 500 or not FREE.match(r['lic']): continue
            seen.add(r['title']); n += 1; print(f"{r['title']} | {r['w']}x{r['h']} | {r['lic']} | {r['date']} | {r['artist']} | {r['desc']}")
        if not n: print('(no usable free photos)')

def get(out, items):
    ph = pathlib.Path(out) / 'ph'; ph.mkdir(parents=True, exist_ok=True); lines = []
    for it in items:
        name, title = it.split('=', 1)
        if not re.fullmatch(r'[a-z0-9_]+', name): raise SystemExit(f'bad short name "{name}": use a-z, 0-9, _')
        r = next(rows(api('commons.wikimedia.org', titles='File:' + title.removeprefix('File:'))), None)
        if not r: raise SystemExit(f'not on Commons: {title}')
        if not FREE.match(r['lic']): raise SystemExit(f"licence not allowed for {title}: {r['lic'] or 'unknown'}")
        from PIL import Image; import io
        Image.open(io.BytesIO(fetch(r['thumb'], True))).convert('RGB').save(ph / f'{name}.jpg', quality=90)
        lines.append(f"{name}.jpg | {r['title']} | {r['artist'] or 'unknown author'} | {r['date']} | {r['lic']} | {r['page']}"); print('saved', lines[-1])
    with open(pathlib.Path(out) / 'CREDITS.txt', 'a', encoding='utf8') as f: f.write('\n'.join(lines) + '\n')

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'find': find(sys.argv[2:])
    elif len(sys.argv) > 3 and sys.argv[1] == 'get': get(sys.argv[2], sys.argv[3:])
    else: raise SystemExit(__doc__)
