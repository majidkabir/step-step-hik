"""Icons and store pictures from the real game. Needs a dev server: npx vite --port 5199
   python3 tools/shots.py icon | store [en da fa]"""
import base64, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from play import run
ROOT = Path(__file__).resolve().parent.parent
def icon():
    def f(g):
        for name, fn in (('icon-source', 'iconFront'), ('icon-paper', 'iconBack')):
            d = g.js("(async()=>{const m=await import('/src/art/icon.ts'),c=document.createElement('canvas');c.width=c.height=1536;m.%s(c.getContext('2d'),1536);return c.toDataURL('image/png')})()" % fn)
            (ROOT / f'store/{name}.png').write_bytes(base64.b64decode(d.split(',')[1]))
    run(f); subprocess.run([sys.executable, str(ROOT / 'tools/icon.py'), '--sheet', '/tmp/icons.png'], check=True)
def store(langs):
    (ROOT / 'store/shots').mkdir(parents=True, exist_ok=True)
    for lang in langs:
        def f(g):
            def page(name, ch, i, moves, wait=1.3):
                g.js(f"game.save.seen=['prologue'];game.open({ch},{i})"); g.step(1.6)
                for m in moves: g.js(f"game.go({'URDL'.index(m)})"); g.step(1.0)
                g.step(wait); g.p.screenshot(path=str(ROOT / f'store/shots/{lang}-{name}.png'))
            g.step(0.5); g.p.screenshot(path=str(ROOT / f'store/shots/{lang}-1-title.png'))
            page('2-street', 0, 5, 'LU'); page('3-family', 2, 2, 'RR'); page('4-margin', 3, 6, 'LU'); page('5-tomorrow', 4, 3, 'RL')
        run(f, lang=lang, dpr=2)
if __name__ == '__main__':
    if 'store' in sys.argv: store([a for a in sys.argv[1:] if len(a) == 2] or ['en', 'da', 'fa'])
    else: icon()
