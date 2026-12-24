#!/usr/bin/env python3
"""يولّد ملفات الهوية البصرية: الشعار والرمز والأيقونات. يحتاج uharfbuzz و fonttools.
الفكرة: حرف الراء، وهو أول «رحلة» وأول «روح»، مرسوم بجرّة قلم قصب واحدة تنتهي بنقطة القلم."""
import math, os, io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
G, E, I, K = '#C9AA73', '#102622', '#F1E7D2', '#171919'
OUT = 'static/brand'; os.makedirs(OUT, exist_ok=True)

def nib(pts, w, ang=24):
    """شريط بعرض سنّ القلم: يسمك ويرقّ بحسب اتجاه الحركة كما في القصبة الحقيقية"""
    a = math.radians(ang); dx, dy = math.cos(a)*w/2, math.sin(a)*w/2
    f = lambda q: ' '.join(f'{x:.1f},{y:.1f}' for x, y in q)
    L = [(x+dx, y+dy) for x, y in pts]; R = [(x-dx, y-dy) for x, y in pts]
    return 'M' + f(L) + ' L' + f(R[::-1]) + 'Z'
def bez(p0, p1, p2, p3, n=40):
    return [tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i/n for i in range(n+1))]
def dot(x, y, r, rot=8):
    q = [(x+r*math.cos(math.radians(rot+90*i)), y+r*math.sin(math.radians(rot+90*i))) for i in range(4)]
    return 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in q) + 'Z'
# لوحة 512: رأس الراء أعلى اليمين، وعراقتها تمتد يسارًا، ثم نقطة القلم
RA = nib(bez((352, 96), (420, 190), (410, 300), (322, 352)) + bez((322, 352), (262, 388), (200, 396), (150, 366))[1:], 74)
DOT = dot(76, 318, 36)
def mark(c, d): return f'<path fill="{c}" d="{RA}"/><path fill="{d}" d="{DOT}"/>'
def word(text, font, size):
    f = TTFont(font); f.flavor = None; b = io.BytesIO(); f.save(b)
    face = hb.Face(b.getvalue()); fo = hb.Font(face); buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(fo, buf)
    k = size/face.upem; x = 0; out = []
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        pen = hb.DrawFuncs(); seg = []
        T = lambda X, Y: f'{(x+p.x_offset+X)*k:.1f},{-(p.y_offset+Y)*k:.1f}'
        pen.set_move_to_func(lambda X, Y, c: seg.append('M'+T(X, Y))); pen.set_line_to_func(lambda X, Y, c: seg.append('L'+T(X, Y)))
        pen.set_quadratic_to_func(lambda a, b_, X, Y, c: seg.append('Q'+T(a, b_)+' '+T(X, Y)))
        pen.set_cubic_to_func(lambda a, b_, c1, d, X, Y, c: seg.append('C'+T(a, b_)+' '+T(c1, d)+' '+T(X, Y)))
        pen.set_close_path_func(lambda c: seg.append('Z')); fo.draw_glyph(i.codepoint, pen, None)
        out += seg; x += p.x_advance
    return ''.join(out), x*k
def save(n, vb, inner, title='رحلة روح'):
    open(f'{OUT}/{n}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}">{inner}</svg>')
save('mark', '40 60 400 380', mark(E, G)); save('mark-light', '40 60 400 380', mark(I, G))
save('mark-black', '40 60 400 380', mark('#000', '#000')); save('mark-white', '40 60 400 380', mark('#fff', '#fff'))
save('mark-currentcolor', '40 60 400 380', mark('currentColor', G))
save('icon', '0 0 512 512', f'<rect width="512" height="512" rx="112" fill="{E}"/><g transform="translate(24 10)">{mark(I, G)}</g>')
save('icon-maskable', '0 0 512 512', f'<rect width="512" height="512" fill="{E}"/><g transform="translate(76 70) scale(.72)">{mark(I, G)}</g>')
d, w = word('رحلة روح', 'static/fonts/aref-ruqaa-arabic-700-normal.woff2', 200)
def full(c, g): return f'<path fill="{c}" transform="translate(20 220)" d="{d}"/><g transform="translate({w+40:.0f} 40) scale(.62)">{mark(c, g)}</g>'
vb = f'0 0 {w+330:.0f} 330'
for n, c, g in [('logo', E, G), ('logo-light', I, G), ('logo-black', '#000', '#000'), ('logo-white', '#fff', '#fff')]: save(n, vb, full(c, g))
open('src/lib/wordmark.json', 'w').write(__import__('json').dumps({'d': d, 'w': round(w), 'ra': RA, 'dot': DOT}))
