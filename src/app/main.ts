// The page the game lives in: canvas, clock, fingers and keys.
import '../hik/art/pen';
import { learn, script } from '../hik/art/lettering';
import { createSound } from '../audio/index';
import type { Dir } from '../core/rules';
import { type Lang, UI, say } from '../content/story';
import { type Buzz, Game } from './game';
import { alsoTo, load, store } from './saves';

const frame = document.getElementById('frame')!, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { alpha: false })!, live = document.createElement('p'); live.className = 'unseen'; live.setAttribute('aria-live', 'polite'); canvas.tabIndex = 0; canvas.setAttribute('role', 'application'); frame.append(canvas, live);
const quiet: Buzz = { tick() {}, firm() {}, thump() {} }, shake = (ms: number): void => { if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(ms); };
let motor: Buzz = { tick: () => shake(7), firm: () => shake(16), thump: () => shake(26) }, away: (() => void) | undefined;

async function main(): Promise<void> {
  const native = (window as unknown as { Capacitor?: { isNativePlatform?(): boolean } }).Capacitor?.isNativePlatform?.() ?? false; let phone: typeof import('./phone') | undefined;
  if (native) { phone = await import('./phone'); motor = phone.haptics; await phone.restoreSave(); alsoTo((t) => void phone!.copySave(t)); }
  const save = load(), wanted = (navigator.languages ?? [navigator.language]).map((l) => l.toLowerCase().slice(0, 2)).find((l) => l === 'da' || l === 'fa') as Lang | undefined, asked = new URLSearchParams(location.search).get('lang') as Lang | null, lang = asked ?? save.lang ?? wanted ?? 'en';
  await learn('fa'); await learn(lang === 'da' || lang === 'fa' ? lang : 'en'); document.documentElement.lang = script.lang; document.documentElement.dir = script.lang === 'fa' ? 'rtl' : 'ltr'; document.title = say(UI.title, script.lang); canvas.setAttribute('aria-label', say(UI.a11y, script.lang));
  const sound = createSound(), reduced = matchMedia('(prefers-reduced-motion: reduce)'); sound.on(save.sound, save.music); const game = new Game(save, sound, () => (save.vibration ? motor : quiet), () => reduced.matches);
  let sharp = 3, zoom = 1; const fit = (): void => { const W = innerWidth, H = innerHeight, w = W / H <= 0.76 ? W : Math.round(H * 0.5625), dpr = Math.min(devicePixelRatio || 1, sharp), css = getComputedStyle(frame); frame.style.width = `${w}px`; frame.style.height = `${H}px`; canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr); zoom = Math.max(1, Math.min(w / 440, H / 700)); ctx.setTransform((canvas.width / w) * zoom, 0, 0, (canvas.height / H) * zoom, 0, 0); game.resize({ w: w / zoom, h: H / zoom, dpr: dpr * zoom, top: Math.max(8, (parseFloat(css.paddingTop) || 0) / zoom), bottom: Math.max(6, (parseFloat(css.paddingBottom) || 0) / zoom) }); }; addEventListener('resize', fit); fit(); // zoom: on a tablet everything is larger, not further apart

  // fingers: a stroke in a direction is a move, and it counts as soon as it is one; the finger need not be lifted for the next
  let at: { id: number; x: number; y: number; sx: number; sy: number; moved: boolean } | undefined; const pos = (e: PointerEvent): [number, number] => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
  canvas.addEventListener('pointerdown', (e) => { const [x, y] = pos(e); at = { id: e.pointerId, x, y, sx: x, sy: y, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* gone already */ } const h = game.hits.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); game.pressed = h ? h.name : ''; e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { if (!at || e.pointerId !== at.id) return; const [x, y] = pos(e), dx = x - at.x, dy = y - at.y, far = Math.max(Math.abs(dx), Math.abs(dy)); if (far < (at.moved ? 58 : 22) || Math.min(Math.abs(dx), Math.abs(dy)) > far * 0.75) return; const d: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; at.moved = true; at.x = x; at.y = y; game.pressed = ''; sound.unlock(); if (game.screen.k === 'pages') { if (d === 1 || d === 3) { const s = game.screen.chapter + (d === (script.lang === 'fa' ? 1 : 3) ? 1 : -1); if (s >= 0 && s <= game.reach()[0]) game.toPages(s); at = undefined; } return; } game.go(d); });
  const up = (e: PointerEvent, ok: boolean): void => { if (!at || e.pointerId !== at.id) return; const [x, y] = pos(e), q = at; at = undefined; game.pressed = ''; if (ok && !q.moved && Math.hypot(x - q.sx, y - q.sy) < 22) game.tap(x, y); }; canvas.addEventListener('pointerup', (e) => up(e, true)); canvas.addEventListener('pointercancel', (e) => up(e, false)); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const d = ({ ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 } as Record<string, Dir>)[e.key]; sound.unlock(); if (d !== undefined && game.screen.k === 'play') { game.go(d); e.preventDefault(); return; } switch (e.key) { case 'z': case 'Backspace': case 'u': game.undo(); break; case 'r': game.again(); break; case 'h': case '?': game.hat(); break; case 'Escape': game.back(); break; case 'Enter': case ' ': if (game.screen.k === 'slip') game.next(); else game.tap(-1, -1); e.preventDefault(); break; default: } });
  const leave = (): void => { sound.suspend(); store(save); }; document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else sound.resume(); }); addEventListener('pagehide', leave); away = leave; phone?.listen({ away: leave, back: () => game.back() });

  // the pictures that hardly move are drawn half as often. A phone that cannot keep up gets a less sharp picture, once or twice
  let last = performance.now(), said = '', drawn = 0, long = 0, seen = 0; const loop = (now: number): void => {
    requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const gap = now - last; last = now; game.tick(Math.min(0.05, gap / 1000));
    if (now - drawn > (game.busy ? 0 : 30)) { drawn = now; game.draw(ctx); }
    if (++seen > 12 && gap < 400) { long = long * 0.92 + gap * 0.08; if (long > 27 && sharp > 1.3) { sharp = sharp > 2 ? 2 : sharp > 1.5 ? 1.5 : 1.25; long = 0; seen = 0; fit(); } }
    if (game.says !== said) { said = game.says; live.textContent = said; }
  };
  if (new URLSearchParams(location.search).has('test')) Object.assign(window, { game, step: (dt: number) => { game.tick(dt); game.draw(ctx); } }); else requestAnimationFrame(loop); // a test holds the clock itself
  document.documentElement.dataset['ready'] = '1';
}
void away; void main();
