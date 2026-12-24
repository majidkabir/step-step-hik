"""Makes every app icon and launch picture for iOS, Android and Google Play from one PNG.

    python3 tools/store-icon.py [picture.png] [--paper paper.png] [--bg '#ffd23c'] [--sheet out.png]

The picture (default: store/icon-source.png) is square, at least 1536 px, with a see-through background.
Its middle two thirds are the iPhone icon; the band around it is bleed that Android shows when icons move.
Keep face and hat inside the middle circle of 61 % (all masks show that part). No mug: the icon is seen by everybody.
What is behind him is one colour (--bg), or a second square picture without see-through parts
(default: store/icon-paper.png, if it exists).
Until the art module has drawn it, a placeholder is made from docs/reference/hik.svg.
"""
import argparse, io, math, random, re, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'store/icon-source.png'
PAPER = ROOT / 'store/icon-paper.png'
RES = ROOT / 'android/app/src/main/res'
XC = ROOT / 'ios/App/App/Assets.xcassets'
DENSITY = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
INK = (29, 26, 43)


def placeholder() -> Image.Image:
    from playwright.sync_api import sync_playwright
    svg = (ROOT / 'docs/reference/hik.svg').read_text()
    out = [r'<rect width="1000"[^>]*/>', r'<circle cx="150" cy="560".*?</circle>', r'<path d="M-20,1092.*?</path>\s*<path d="M-20,1092.*?</path>\s*<path d="M60,1190.*?</path>\s*<ellipse.*?</ellipse>',
           r'<g transform="translate\(236 -128\).*?</g>', r'<g stroke="#1d1a2b" stroke-width="5"><path d="M190,-232.*?</g>',
           r'<path d="M-124,-5.*?</path><path d="M-124,-5.*?</path>', r'<path d="M-236,-120.*?</path>',  # the waving arm would be cut off at the edge
           r'<path d="M132,2.*?</path><path d="M130,1.*?</path>\s*<path d="M194,-124.*?</path>',
           r'<g fill="none" stroke="#1d1a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">.*?</g>']
    for pattern in out:
        svg, n = re.subn(pattern, '', svg, count=1, flags=re.S)
        if not n: sys.exit(f'docs/reference/hik.svg has changed; nothing matches {pattern[:40]}')
    svg = re.sub(r'<svg [^>]*>', '<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1536" viewBox="2 -44 1020 1020">', svg)
    with sync_playwright() as p:
        b = p.chromium.launch(); page = b.new_page(viewport={'width': 1536, 'height': 1536})
        page.set_content(f'<style>body{{margin:0;background:transparent}}</style>{svg}')
        png = page.screenshot(omit_background=True); b.close()
    return Image.open(io.BytesIO(png)).convert('RGBA')


def load(path: Path) -> Image.Image:
    im = Image.open(path).convert('RGBA')
    if im.width != im.height or im.width < 1536: sys.exit(f'{path}: must be square and at least 1536 px, is {im.size}')
    if im.getpixel((0, 0))[3] or im.getpixel((im.width - 1, 0))[3]: sys.exit(f'{path}: the background must be see-through')
    return im.resize((1536, 1536), Image.LANCZOS) if im.width != 1536 else im


def line_art(im: Image.Image) -> Image.Image:
    """Android's one-colour icon uses only transparency: ink stays solid, colours become a light wash, white disappears."""
    grey = im.convert('RGB').convert('L')
    tone = grey.point(lambda v: 255 if v < 70 else 255 - round((v - 70) * 185 / 60) if v < 130 else max(0, round(70 - (v - 130) * 70 / 110)))
    solid = Image.new('RGBA', im.size, (0, 0, 0, 0)); solid.putalpha(ImageChops.multiply(tone, im.getchannel('A')))
    return solid


def badge(full: Image.Image, size: int, share: float) -> Image.Image:
    """A round sticker, cut out by somebody in a hurry. For the launch screen."""
    S = 1536; r = S * share / 2; rnd = random.Random(7)
    waves = [(k, rnd.uniform(-1, 1) * 0.012 / k ** 0.5, rnd.uniform(0, 6.3)) for k in range(2, 8)]
    ring = [(S / 2 + math.cos(a) * r * q, S / 2 + math.sin(a) * r * q) for a in (i * math.tau / 360 for i in range(360)) for q in [1 + sum(h * math.sin(k * a + f) for k, h, f in waves)]]
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).polygon(ring, fill=255)
    figure = full.resize((round(S * share * 1.42),) * 2, Image.LANCZOS)
    card = Image.new('RGBA', (S, S)); o = (S - figure.width) // 2; card.alpha_composite(figure, (max(0, o), max(0, o)), (max(0, -o), max(0, -o)))
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0)); out.paste(card, (0, 0), mask)
    ImageDraw.Draw(out).line(ring + ring[:2], fill=INK + (255,), width=20, joint='curve')
    return out.resize((size, size), Image.LANCZOS)


def save(im: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True); im.save(path); print(path.relative_to(ROOT), im.size, im.mode)


def main():
    a = argparse.ArgumentParser(); a.add_argument('picture', nargs='?', type=Path); a.add_argument('--paper', type=Path); a.add_argument('--bg', default='#ffd23c'); a.add_argument('--sheet', type=Path)
    a = a.parse_args(); src = a.picture or SOURCE
    if a.picture or src.exists(): im = load(src)
    else: print('No store/icon-source.png yet: using the placeholder.'); im = placeholder()

    paper = a.paper or (PAPER if PAPER.exists() else None)
    back = Image.open(paper).convert('RGB').resize(im.size, Image.LANCZOS).convert('RGBA') if paper else Image.new('RGBA', im.size, a.bg)
    full = back.copy(); full.alpha_composite(im); middle = (256, 256, 1280, 1280)
    square = full.crop(middle).convert('RGB')  # RGB: Apple refuses icons with an alpha channel
    save(square, XC / 'AppIcon.appiconset/AppIcon.png')
    # iPhone's dark and tinted home screens. Tinted is grey; the phone adds the colour.
    dark = Image.new('RGBA', im.size, '#2b2746'); dark.alpha_composite(im); save(dark.crop(middle).convert('RGB'), XC / 'AppIcon.appiconset/AppIcon-dark.png')
    grey = Image.new('RGBA', im.size, '#1c1c1e'); grey.alpha_composite(im); grey = grey.crop(middle).convert('L').convert('RGB'); save(grey, XC / 'AppIcon.appiconset/AppIcon-tinted.png')
    save(square.resize((512, 512), Image.LANCZOS), ROOT / 'store/google-play/icon-512.png')
    mono = line_art(im)
    for name, k in DENSITY.items():
        px = round(108 * k)
        save(im.resize((px, px), Image.LANCZOS), RES / f'mipmap-{name}/ic_launcher_foreground.png')
        save(mono.resize((px, px), Image.LANCZOS), RES / f'mipmap-{name}/ic_launcher_monochrome.png')
        behind = RES / f'mipmap-{name}/ic_launcher_background.png'
        if paper: save(back.convert('RGB').resize((px, px), Image.LANCZOS), behind)
        else: behind.unlink(missing_ok=True)
    layer = '@mipmap/ic_launcher_background' if paper else '@color/ic_launcher_background'
    adaptive = RES / 'mipmap-anydpi-v26/ic_launcher.xml'
    adaptive.write_text(re.sub(r'(<background android:drawable=")[^"]*', lambda m: m[1] + layer, adaptive.read_text()))
    (RES / 'values/ic_launcher_background.xml').write_text(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{a.bg.upper()}</color>\n</resources>\n')
    # Android 12 and later show a 288 dp picture and cut away everything outside its middle 192 dp circle.
    save(badge(full, 864, 0.62), RES / 'drawable-xxhdpi/splash_hik.png')
    for k, tail in ((1, ''), (2, '@2x'), (3, '@3x')): save(badge(full, 200 * k, 0.94), XC / f'Splash.imageset/hik{tail}.png')

    if a.sheet:  # how the phones will show it
        sheet = Image.new('RGB', (1560, 560), '#fbf6e6'); x = 20
        def put(p, w):
            nonlocal x
            sheet.paste(p, (x, 20), p); x += w + 20
        def cut(p, shape):
            m = Image.new('L', p.size, 0); d = ImageDraw.Draw(m); box = (0, 0, p.width - 1, p.height - 1)
            d.ellipse(box, fill=255) if shape == 'o' else d.rounded_rectangle(box, p.width * 0.225, fill=255); p = p.convert('RGBA'); p.putalpha(m); return p
        put(cut(square.resize((360, 360), Image.LANCZOS), 'r'), 360); put(cut(square.resize((360, 360), Image.LANCZOS), 'o'), 360)
        themed = Image.new('RGBA', im.size, '#d6e3ff'); tint = Image.new('RGBA', im.size, '#1b3a6b'); tint.putalpha(mono.getchannel('A')); themed.alpha_composite(tint)
        put(cut(themed.crop(middle).resize((360, 360), Image.LANCZOS), 'o'), 360); put(badge(full, 360, 0.94), 360)
        x = 20
        for s in (120, 80, 58, 40):
            for base in (square, themed.crop(middle), dark.crop(middle), grey): p = cut(base.resize((s, s), Image.LANCZOS), 'r'); sheet.paste(p, (x, 410), p); x += s + 16
        sheet.save(a.sheet)


if __name__ == '__main__': main()
