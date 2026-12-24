# python3 tools/look.py out.png "gallery.html?moves=RR" [width height]
import sys, time
from playwright.sync_api import sync_playwright
out, url = sys.argv[1], sys.argv[2]; w, h = (int(a) for a in (sys.argv[3:5] or (930, 1330)))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-gpu']); g = b.new_page(viewport={'width': w, 'height': h}); g.on('console', lambda m: print(m.text)); g.on('pageerror', lambda e: print('ERROR', e))
    g.goto('http://localhost:5199/' + url); g.wait_for_function("document.title==='ready'", timeout=60000); g.screenshot(path=out); b.close()
