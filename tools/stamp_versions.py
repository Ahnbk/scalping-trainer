"""Stamp each css/js link in index.html with its own content number (?v=NNNNNNNN).

Only files whose content changed get a new number, so phones re-download just those
files on an update instead of the whole app. Numbers are decimal so older service
workers (regex \\?v=\\d+) keep working. Run before tests and release:
    python tools/stamp_versions.py
"""
import hashlib, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
page = root / 'index.html'
html = page.read_text(encoding='utf-8')
changed = 0

def stamp(m):
    global changed
    attr, path, old = m.group(1), m.group(2), m.group(3)
    f = root / path
    if not f.exists():
        sys.exit('missing file: ' + path)
    num = str(int(hashlib.md5(f.read_bytes()).hexdigest()[:8], 16) % 10**8).zfill(8)
    if num != old:
        changed += 1
    return '%s="%s?v=%s"' % (attr, path, num)

new = re.sub(r'(src|href)="([^"#?]+\.(?:js|css))\?v=(\d+)"', stamp, html)
if new != html:
    page.write_text(new, encoding='utf-8', newline='')
print('stamped: %d changed file(s)' % changed)
