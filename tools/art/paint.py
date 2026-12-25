#!/usr/bin/env python3
"""يرسم لوحة الافتتاح ولوحات الأبواب الستة ويصدّرها WebP.  python3 tools/art/paint.py [معاينة]
يحتاج gcc و numpy و opencv-python-headless و cairocffi. الأعمال أصلية مولّدة بالشفرة، بلا صور خارجية."""
import subprocess, sys, os, math, random, numpy as np, cv2, cairocffi as C
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '../../static/art'); os.makedirs(OUT, exist_ok=True)
PV = len(sys.argv) > 1; W, H = (640, 400) if PV else (2400, 1500); K = W/2000
subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', D+'/scenes.c', '-o', '/tmp/scenes', '-lm'], check=True)
def scene(n, w=W, h=H):
    a = np.frombuffer(subprocess.run(['/tmp/scenes', str(n), str(w), str(h)], capture_output=True).stdout, np.float32).reshape(h, w, 3)
    return a.copy() if n == 1 else np.clip(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14), 0, 1)
def layer(fn, w=W, h=H):
    s = C.ImageSurface(C.FORMAT_ARGB32, w, h); c = C.Context(s); c.scale(w/2000, w/2000); fn(c); s.flush()
    b = np.frombuffer(s.get_data(), np.uint8).reshape(h, w, 4).astype(np.float32)/255
    return b[:, :, 2::-1], b[:, :, 3:]
def over(img, fn, blur=0, lin=2.2):
    rgb, a = layer(fn, img.shape[1], img.shape[0])
    if blur: rgb, a = (cv2.GaussianBlur(x, (0, 0), blur*K) for x in (rgb, a)); a = a.reshape(*a.shape[:2], 1)
    return img*(1-a) + np.power(np.clip(rgb/np.maximum(a, 1e-4), 0, 1), lin)*a
def col(c, h, a=1): c.set_source_rgba((h >> 16 & 255)/255, (h >> 8 & 255)/255, (h & 255)/255, a)
def finish(img, name, sat=.86, vig=.42, grain=.016, tint=None):
    h, w = img.shape[:2]; x = np.clip(img, 0, 1)**(1/2.2)
    g = x.mean(2, keepdims=True); x = g + (x-g)*sat
    if name != 'bab-1': hot = np.clip((x.min(2)-.72)/.28, 0, 1); x[..., 2] -= .17*hot; x[..., 1] -= .075*hot  # بياض الشمس والقمر دافئ
    if tint: t = np.array(tint, np.float32); x = x*(1-.12) + x*t*.12*1.6
    bl = cv2.GaussianBlur(np.maximum(cv2.resize(x, (w//4, h//4), interpolation=cv2.INTER_AREA)-.62, 0), (0, 0), w/110); x = x + cv2.resize(bl, (w, h))*.55
    yy, xx = np.mgrid[0:h, 0:w]; r = ((xx/w-.5)**2*1.1+(yy/h-.5)**2*1.2); x *= (1-vig*np.clip(r*2.2-.08, 0, 1))[..., None]
    rng = np.random.default_rng(7); n = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), .7); x = np.clip(x + n[..., None]*grain, 0, 1)
    u = (x[:, :, ::-1]*255).astype('uint8')
    if PV: return u
    for sz, q in ((2400, 66), (1600, 74), (800, 70)): cv2.imwrite(f'{OUT}/{name}-{sz}.webp', cv2.resize(u, (sz, sz*h//w), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
    if name == 'hero': 
        p = u[:, int(w*.05):int(w*.05)+int(h*.62)]; cv2.imwrite(f'{OUT}/hero-tall.webp', cv2.resize(p, (820, int(820*p.shape[0]/p.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 70])
    return u
def palm(c, x, y, h, lean, seed, colr=0x17130c):
    R = random.Random(seed); col(c, colr); tx, ty = x+lean*h, y-h; bw = h*.036
    c.move_to(x-bw, y); c.curve_to(x-bw*.6+lean*h*.1, y-h*.4, tx-lean*h*.3-bw*.5, ty+h*.3, tx-bw*.45, ty); c.line_to(tx+bw*.45, ty); c.curve_to(tx-lean*h*.3+bw*.5, ty+h*.3, x+bw*.8+lean*h*.1, y-h*.4, x+bw*1.1, y); c.fill()
    n = 25
    for i in range(n):
        a = math.pi*(-.12 + 1.24*i/(n-1)) + R.uniform(-.07, .07); L = h*R.uniform(.36, .47); ex, ey = math.cos(a)*L, -math.sin(a)*L*.72; dr = L*(.34+.34*abs(math.cos(a)))
        P = lambda t: (tx+ex*t, ty+ey*t+dr*t*t*t+(-L*.1*math.sin(t*math.pi)))
        c.set_line_width(h*.006); c.move_to(tx, ty); [c.line_to(*P(t/14)) for t in range(1, 15)]; c.stroke()
        for k in range(3, 46):
            t = k/46; (px, py), (qx, qy) = P(t), P(min(1, t+.02)); th = math.atan2(qy-py, qx-px); ll = L*.2*math.sin(math.pi*min(1, t*.86+.13))**.8
            c.set_line_width(h*.0045)
            for sg in (-1, 1): b = th+sg*(.75+R.uniform(-.12, .12)); c.move_to(px, py); c.line_to(px+math.cos(b)*ll, py+math.sin(b)*ll+ll*.35); c.stroke()
    for s in (-1, 1): # عذوق التمر
        for k in range(16): c.arc(tx+s*h*.05+R.gauss(0, h*.012), ty+h*.05+R.uniform(0, h*.08), h*.008, 0, 7); c.fill()
def boat(c):
    x, y, s = 1230, 768, 1.0; col(c, 0x10070c)
    c.move_to(x-235*s, y-64*s); c.curve_to(x-190*s, y+4*s, x-120*s, y+16*s, x, y+16*s); c.curve_to(x+130*s, y+16*s, x+200*s, y+2*s, x+250*s, y-74*s); c.curve_to(x+205*s, y-22*s, x+120*s, y-8*s, x, y-8*s); c.curve_to(x-110*s, y-8*s, x-190*s, y-16*s, x-235*s, y-64*s); c.fill()
    bx = x-112*s # المجدّف
    c.arc(bx+3, y-132*s, 10.5*s, 0, 7); c.fill(); c.move_to(bx-13*s, y-6*s); c.curve_to(bx-19*s, y-60*s, bx-17*s, y-110*s, bx-3*s, y-122*s); c.curve_to(bx+12*s, y-120*s, bx+19*s, y-86*s, bx+18*s, y-6*s); c.fill()
    c.set_line_width(6*s); c.move_to(bx+6*s, y-108*s); c.line_to(bx+38*s, y-96*s); c.stroke(); c.set_line_width(4*s); c.move_to(bx+62*s, y-214*s); c.line_to(bx+16*s, y+52*s); c.stroke()
    for k in range(9): # انعكاس متكسر
        yy = y+26+k*11; ww = 200*(1-k/10); c.set_line_width(4.5); col(c, 0x10070c, .55*(1-k/9)); c.move_to(x-ww+(k*37 % 40), yy); c.line_to(x+ww-(k*53 % 46), yy); c.stroke()
def wires(c):
    col(c, 0x1b150c); P = [(1960, 1010, 700), (1500, 838, 330), (1200, 832, 200), (1040, 830, 125)]
    for x, y, h in P:
        w = h*.02; c.rectangle(x-w/2, y-h, w, h); c.fill()
        for q, L in ((.06, .19), (.15, .15)): c.rectangle(x-h*L, y-h*(1-q), h*L*2, h*.012); c.fill()
    c.set_line_width(2.2)
    P2 = [(2500, 1200, 1300)]+P
    for (x1, y1, h1), (x2, y2, h2) in zip(P2, P2[1:]):
        for o in (-.18, -.09, .09, .18):
            for q in (.055,): a, b = (x1+o*h1, y1-h1*(1-q)), (x2+o*h2, y2-h2*(1-q)); sag = (h1+h2)*.09; c.set_line_width(max(1, h1*.0035)); c.move_to(*a); c.curve_to(a[0]*.67+b[0]*.33, a[1]*.67+b[1]*.33+sag, a[0]*.33+b[0]*.67, a[1]*.33+b[1]*.67+sag, *b); c.stroke()
def bank(c):
    R = random.Random(4); col(c, 0x2a2112); c.move_to(0, 830)
    for x in range(0, 2100, 20): c.line_to(x, 822-10*math.sin(x*.004)-R.uniform(0, 7))
    c.line_to(2100, 850); c.line_to(0, 850); c.fill()
def near(c):
    col(c, 0x120f09); c.move_to(0, 1250); c.line_to(0, 1040); c.curve_to(260, 1000, 480, 1090, 760, 1180); c.curve_to(900, 1225, 1000, 1240, 1080, 1250); c.fill(); c.move_to(2000, 1250); c.line_to(2000, 985); c.curve_to(1850, 1000, 1700, 1120, 1480, 1250); c.fill()
def star(c, x, y, r, sx=1):
    for i in range(16): a = math.pi*i/8; q = r if i % 2 == 0 else r*.6; (c.move_to if i == 0 else c.line_to)(x+math.cos(a)*q*sx, y+math.sin(a)*q)
    c.close_path()
def lantern(c, x, y, s, part):
    # جسم مضلّع، قبة، سلسلة؛ part: 'body' أو 'light'
    B = [(-.5, -.62), (-.72, 0), (-.5, .62)]
    if part == 'body':
        col(c, 0x2b2013); c.set_line_width(.035*s); c.move_to(x, -50); c.line_to(x, y-1.42*s); c.stroke()
        c.move_to(x, y-1.42*s); c.curve_to(x+.1*s, y-1.1*s, x+.5*s, y-1.05*s, x+.54*s, y-.66*s); c.line_to(x-.54*s, y-.66*s); c.curve_to(x-.5*s, y-1.05*s, x-.1*s, y-1.1*s, x, y-1.42*s); c.fill()
        c.arc(x, y-1.46*s, .06*s, 0, 7); c.fill(); col(c, 0x3a2a14)
        c.move_to(x+B[0][0]*s, y+B[0][1]*s); [c.line_to(x+a*s, y+b*s) for a, b in B[1:]]; [c.line_to(x-a*s, y+b*s) for a, b in B[::-1]]; c.close_path(); c.fill()
        c.move_to(x-.5*s, y+.62*s); c.line_to(x+.5*s, y+.62*s); c.line_to(x+.2*s, y+.86*s); c.line_to(x-.2*s, y+.86*s); c.fill(); c.arc(x, y+.95*s, .07*s, 0, 7); c.fill()
    else:
        for k, sx in ((0, 1), (-.42, .55), (.42, .55)):
            col(c, 0xffdf9a if k == 0 else 0xf2bd6a); star(c, x+k*s, y, .3*s if k == 0 else .24*s, sx); c.fill()
            for yy in (-.44, .44): star(c, x+k*s*.92, y+yy*s, .12*s, sx); c.fill()
        col(c, 0xe0a552); c.set_line_width(.018*s)
        for q in (-.2, .2): c.move_to(x+q*s*1.1, y-.6*s); c.line_to(x+q*s*1.45, y); c.line_to(x+q*s*1.1, y+.6*s); c.stroke()
def lanterns():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u, w = xx/W, yy/H
    hexl = lambda h: np.array([(h >> 16 & 255), (h >> 8 & 255), h & 255], np.float32)**1
    lin = lambda h: (hexl(h)/255)**2.2
    img = lin(0x10201e)*(1-w[..., None]) + lin(0x221509)*w[..., None]
    for gx in np.linspace(-.05, 1.05, 9): # جدار محرابيّ خافت خلف القناديل
        r = np.abs(u-gx)/.052; arch = np.clip(1-np.abs(np.sqrt(np.clip(r, 0, 2)**2+np.clip((.42-w)/.16, 0, 3)**2)-1)*14, 0, 1)*(w > .2); img += arch[..., None]*lin(0x4a3a1f)*.35
    Ls = [(260, 330, 60, 9), (560, 240, 48, 12), (1730, 300, 56, 10), (880, 380, 74, 6), (1290, 250, 60, 9), (1860, 640, 120, 7), (120, 700, 130, 8), (1480, 560, 148, 0), (640, 610, 112, 2.2)]
    for x, y, s, b in Ls:
        d2 = ((xx-x*K)**2+(yy-y*K)**2)/(K*K); e = (s/110)**1.5
        img += (np.exp(-d2/(2*(s*2.1)**2))*.075 + np.exp(-d2/(2*(s*6)**2))*.0055*e)[..., None]*lin(0xffb75a)
        fl = np.exp(-((xx/K-x)**2/(2*(s*3.4)**2)+((yy/K-1180)**2)/(2*60**2)))[..., None]; img += fl*lin(0xffb75a)*.05*e
        img = over(img, lambda c: lantern(c, x, y, s, 'body'), b); rgb, a = layer(lambda c: lantern(c, x, y, s, 'light'))
        if b: rgb = cv2.GaussianBlur(rgb, (0, 0), b*K)
        img += rgb**2.2*(1.5 if b < 3 else 1.9) + cv2.GaussianBlur(rgb**2.2, (0, 0), s*.22*K)*1.1
    return np.clip(img*1.1, 0, 1)
A = {}
A['hero'] = finish(scene(0), 'hero', sat=.74, vig=.5)
A['bab-1'] = finish(scene(1), 'bab-1', sat=1, vig=.35, grain=.012)  # حبر عاجي وذهبي في ماء زمردي
A['bab-2'] = finish(over(scene(2), boat), 'bab-2', sat=.72)
A['bab-3'] = finish(scene(3), 'bab-3', sat=.66, vig=.5)
s4 = over(scene(4), bank, 1); s4 = over(s4, wires, .8)
for a in ((620, 826, 150, .05, 3), (700, 828, 190, -.04, 5), (790, 826, 130, .08, 9), (1700, 832, 210, -.05, 6), (1620, 830, 150, .06, 8)): s4 = over(s4, lambda c: palm(c, *a, 0x3b2e18), 1.2)
s4 = over(s4, near); 
for a in ((250, 1060, 720, .07, 1), (70, 1045, 520, -.05, 2), (470, 1105, 430, .12, 12)): s4 = over(s4, lambda c: palm(c, *a))
A['bab-4'] = finish(s4, 'bab-4', sat=.7)
A['bab-5'] = finish(lanterns(), 'bab-5', sat=.92, vig=.35)
A['bab-6'] = finish(scene(6), 'bab-6', sat=.95, vig=.4)
if PV: L = [cv2.resize(x, (640, 400)) for x in A.values()]; L += [np.zeros_like(L[0])]*(9-len(L)); cv2.imwrite('/tmp/pv.png', np.vstack([np.hstack(L[i:i+3]) for i in (0, 3, 6)]))
