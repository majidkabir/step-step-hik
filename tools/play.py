# Drives the real game with its clock held still. python3 tools/play.py script.py  (script gets g: a small helper)
import sys, json
from playwright.sync_api import sync_playwright
class Game:
    def __init__(s, page): s.p = page; s.n = 0
    def step(s, seconds, fps=30): s.p.evaluate("([n,d])=>{for(let i=0;i<n;i++)step(d)}", [max(1, round(seconds * fps)), 1 / fps])
    def js(s, code): return s.p.evaluate(code)
    def shot(s, name): s.p.screenshot(path=f'/tmp/play-{name}.png')
def run(f, w=390, h=844, lang='en', dpr=2, port=5199, extra=''):
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True); g = c.new_page()
        g.on('pageerror', lambda e: errors.append(str(e))); g.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None)
        g.goto(f'http://localhost:{port}/?test&lang={lang}{extra}'); g.wait_for_function("document.documentElement.dataset.ready==='1' && window.game", timeout=60000); r = f(Game(g)); b.close()
    if errors: print('ERRORS', errors[:5])
    return r
