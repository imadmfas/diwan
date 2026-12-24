#!/usr/bin/env python3
"""يولّد الأيقونات النقطية وصورة المشاركة لكل قصيدة. الاستعمال: python3 tools/images.py [مسار كروم]"""
import json, glob, os, sys, html
from playwright.sync_api import sync_playwright
R = os.getcwd(); os.makedirs('static/og', exist_ok=True); os.makedirs('static/icons', exist_ok=True)
wm = json.load(open('src/lib/wordmark.json')); poet = json.load(open('content/diwan.json'))['poet']
W = f'<svg viewBox="0 -205 {wm["w"]} 300" style="height:var(--h)"><path fill="currentColor" d="{wm["d"]}"/></svg>'
CSS = f'''@font-face{{font-family:R;src:url(file://{R}/static/fonts/aref-ruqaa-arabic-400-normal.woff2)}}@font-face{{font-family:A;src:url(file://{R}/static/fonts/amiri-arabic-400-normal.woff2)}}@font-face{{font-family:L;src:url(file://{R}/static/fonts/amiri-latin-400-normal.woff2)}}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#102622;color:#F1E7D2;font-family:A,L;padding:52px 84px 48px;display:flex;flex-direction:column;position:relative;overflow:hidden}}
h1{{font:400 104px/1.45 R}}.v{{font-size:41px;line-height:1.8;margin-top:auto}}.v span{{display:block}}.v span+span{{padding-right:60px}}footer{{display:flex;justify-content:space-between;align-items:end;margin-top:26px;padding-top:14px;border-top:2px solid #C9AA73;font-size:30px;--h:66px}}.bg{{position:absolute;inset:0;z-index:-1}}'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv) > 1 else None, args=['--no-sandbox', '--allow-file-access-from-files']); g = b.new_page(viewport={'width': 1200, 'height': 630})
    def shot(body, out, w=1200, h=630, jpg=True):
        open('/tmp/_og.html', 'w').write(f'<html dir="rtl"><meta charset="utf-8"><style>{CSS}</style>{body}'); g.set_viewport_size({'width': w, 'height': h}); g.goto('file:///tmp/_og.html'); g.evaluate('document.fonts.ready'); g.screenshot(path=out, omit_background=not jpg, **({'type': 'jpeg', 'quality': 82} if jpg else {}))
    pic = lambda n: f'<div class="bg" style="background:linear-gradient(270deg,#0b1412f0,#0b141299 55%,#0b141240),url(file://{R}/static/art/{n}-1600.webp) center/cover"></div>'
    ink = '<svg class="bg" viewBox="0 0 1200 630"><path fill="#1c423e" d="M1260 20C900-90 420 60 330 300S120 560-60 470l-60 -26C60 540 210 470 262 270S840-130 1200 -10Z"/></svg>'
    for f in glob.glob('content/poems/*.json'):
        q = json.load(open(f)); v = q['verses'][q.get('excerpt') or 0]
        shot(pic("bab-%d" % q["bab"]) + f'<h1>{html.escape(q["title"])}</h1><p class="v"><span>{html.escape(v["s"])}</span><span>{html.escape(v["a"])}</span></p><footer><span>{poet}</span>{W}</footer>', f'static/og/{q["id"]}.jpg')
    for k, x in enumerate(json.load(open('content/diwan.json'))['babs'], 1): shot(pic(f'bab-{k}') + f'<h1 style="margin-top:auto;font-size:130px">{html.escape(x["title"])}</h1><p class="v" style="margin:0">{x["about"]}</p><footer><span>{poet}</span>{W}</footer>', f'static/og/bab-{k}.jpg')
    shot(pic('hero') + f'<div style="--h:300px;margin:auto 0">{W}</div><footer><span>{poet}</span><span>ديوان شعر</span></footer>', 'static/og/default.jpg')
    for n, src in [(32, 'icon'), (180, 'icon-maskable'), (192, 'icon'), (512, 'icon'), ('m', 'icon-maskable')]:
        s = 512 if n == 'm' else n; shot(f'<style>body{{padding:0;width:{s}px;height:{s}px;background:none}}</style><img src="file://{R}/static/brand/{src}.svg" width="{s}" height="{s}">', 'static/icons/' + ('maskable-512' if n == 'm' else str(n)) + '.png', s, s, False)
    b.close()
