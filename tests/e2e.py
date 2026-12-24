#!/usr/bin/env python3
"""اختبار المتصفح الفعلي. يحتاج: npm run build، ثم python3 tests/e2e.py [مسار كروم]"""
import sys, json, base64, subprocess, time, os, struct, wave, re
from playwright.sync_api import sync_playwright
U = 'http://localhost:4199/diwan/'; R = []; E = []
def ok(n, c, x=''):
    R.append((n, bool(c))); print('✔' if c else '✖', n, '' if c else x, flush=True)
srv = subprocess.Popen(['node', 'tools/serve.mjs'], env={**os.environ, 'PORT': '4199'}, stdout=subprocess.DEVNULL); time.sleep(1)
AXE = open('node_modules/axe-core/axe.min.js').read()
ids = [json.load(open('content/poems/' + f))['id'] for f in os.listdir('content/poems')]
PAGES = ['', 'diwan/', 'iktashif/?hal=hope', 'bahth/?q=النور', 'mukhtabar/', 'arqam/', 'shair/', 'maktabati/', 'bitaqa/', 'huquq/', 'ittisal/', 'admin/', 'qasida/sifr-algharib/']
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv) > 1 else None, args=['--no-sandbox', '--no-proxy-server'])
    def ctx(w=1280, h=850, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, locale='ar-IQ', **k); c.set_default_timeout(8000)
        c.on('page', lambda g: (g.on('pageerror', lambda e: E.append(f'{g.url} {e}')), g.on('console', lambda m: E.append(f'{g.url} {m.text}') if m.type == 'error' and '404' not in m.text and g.url != 'about:blank' else None)))
        return c
    # الروابط والعرض على كل المقاسات
    c = ctx(service_workers='block'); g = c.new_page(); links = set()
    for u in PAGES + [f'qasida/{i}/' for i in ids]:
        r = g.goto(U + u); links |= set(g.eval_on_selector_all('a[href]', 'a=>a.map(x=>x.href.split("#")[0].split("?")[0]).filter(h=>h.startsWith(location.origin))')); assert r.status == 200, u
    ok(f'الروابط الداخلية ({len(links)}) سليمة', all(c.request.get(l).status == 200 for l in links))
    anchors = g.goto(U + 'diwan/#bab-4') and g.locator('#bab-4').count(); ok('صفحة خطأ مصممة', c.request.get(U + 'la-shay/').status == 404 and anchors); c.close()
    over, tiny, wrap = [], [], []
    for w in (320, 375, 390, 430, 768, 1024, 1440):
        c = ctx(w, 844, service_workers='block'); g = c.new_page()
        for u in PAGES + [f'qasida/{i}/' for i in ids]:
            g.goto(U + u); g.wait_for_timeout(60)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1'): over.append((w, u))
            if u.startswith('qasida'):
                g.evaluate('document.fonts.ready')
                if g.evaluate('[...document.querySelectorAll(".sh")].some(s=>{const r=s.getBoundingClientRect(),q=s.closest(".bayt").getBoundingClientRect();return s.scrollWidth>s.clientWidth+2&&getComputedStyle(s).display!="inline"||r.left<q.left-1||r.right>q.right+1})'): tiny.append((w, u))
        c.close()
    ok('لا تمرير أفقي على ٧ مقاسات لكل الصفحات', not over, over[:6]); ok('الأشطر كلها داخل حدود البيت', not tiny, tiny[:6])
    # إمكانية الوصول
    bad = []
    for th in ('day', 'night', 'sepia'):
        c = ctx(390, 844, service_workers='block', reduced_motion='reduce'); c.add_init_script(f"localStorage.setItem('rihlat-rooh','{{\"set\":{{\"theme\":\"{th}\"}}}}')"); g = c.new_page()
        for u in PAGES:
            g.goto(U + u); g.wait_for_timeout(350); g.evaluate(AXE)
            for v in g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' ; ')))"): bad.append((th, u, v))
        c.close()
    ok('معايير WCAG 2.2 AA الآلية في الأوضاع الثلاثة', not bad, '\n   '.join(map(str, bad[:12])))
    # القراءة
    c = ctx(390, 844, permissions=['clipboard-read', 'clipboard-write'], service_workers='block', accept_downloads=True); g = c.new_page(); g.goto(U + 'qasida/mukabadat-alqarid/'); g.wait_for_timeout(500)
    clip = lambda: g.evaluate('navigator.clipboard.readText()')
    g.click('[data-act=fav]'); g.click('.vn >> nth=0'); g.click('.vn >> nth=1'); g.click('[data-act=v-copy]'); g.wait_for_timeout(200); t = clip()
    ok('نسخ بيتين مع العزو', t.count('…') == 2 and 'عماد محمد فرحان' in t and 'نسجتُ من نبضِ وجداني حكاياتي' in t, t)
    g.click('.vn >> nth=2'); g.click('[data-act=v-save]'); g.click('.vn >> nth=3'); g.click('[data-act=v-note]'); g.fill('#note textarea', 'ملاحظة <b>اختبار</b>'); g.click('#note .btn')
    g.click('.fn >> nth=0'); ok('الحاشية تفتح نصها', 'القَريض' in g.inner_text('#note')); g.click('#note .close')
    g.click('.bar [data-act=settings]'); g.click('#settings [data-v=off]'); g.click('#settings [data-v=night]'); g.click('#settings [data-v=naskh]'); g.click('#settings .close >> nth=0')
    hid = g.inner_text('#b1 .sh >> nth=0'); g.click('.vn >> nth=0'); g.click('[data-act=v-copy]'); g.wait_for_timeout(200)
    ok('إخفاء التشكيل بصري والنسخ يحفظ الأصل', hid == 'نسجت من نبض وجداني حكاياتي' and 'نسجتُ' in clip(), hid)
    g.reload(); g.wait_for_timeout(400); ok('الإعدادات تبقى بعد إعادة الفتح', g.evaluate('document.documentElement.dataset.theme') == 'night' and g.inner_text('#b1 .sh >> nth=0') == hid)
    g.click('.bar [data-act=scan]'); g.wait_for_selector('.ft'); ok('التقطيع يظهر تحت كل شطر', g.locator('.ft').count() == 108 and g.locator('.ft.no').count() == 0)
    g.click('.bar [data-act=immerse]'); g.wait_for_timeout(300); a = g.is_hidden('.top'); g.click('.exit'); ok('القراءة الهادئة تخفي الواجهة وتعيدها', a and g.is_visible('.top'))
    g.click('.bar [data-act=share]'); g.click('[data-s=col]'); g.fill('#share input', 'للأمسية'); g.click('#share .btn')
    g.evaluate('document.querySelector("#b20").scrollIntoView({block:"center"})'); g.wait_for_timeout(700)
    g.goto(U + 'maktabati/'); g.wait_for_selector('#me h2'); t = g.inner_text('#me'); ok('مكتبتي تعرض المحفوظ كله', all(x in t for x in ['القصائد المفضلة', 'للأمسية', 'ملاحظة <b>اختبار</b>', 'سجل القراءة', 'وقفت عند البيت']), t[:300])
    with g.expect_download() as dl: g.click('[data-x=out]')
    f = dl.value.path(); g.click('[data-x=wipe]'); g.click('[data-x=wipe]'); w = 'اضغط «المفضلة»' in g.inner_text('#me'); g.set_input_files('#me input[type=file]', {'name': 'x.json', 'mimeType': 'application/json', 'buffer': open(f, 'rb').read()}); g.wait_for_timeout(200); ok('تصدير المكتبة ومسحها واستيرادها', w and 'للأمسية' in g.inner_text('#me'))
    # البحث
    def find(q, **k):
        g.goto(U + 'bahth/'); g.fill('#q', q); [g.select_option(f'[name={x}]', y) for x, y in k.items()]; g.wait_for_timeout(300); return g.locator('#res li').count(), g.inner_text('#res')
    n1 = find('الأفق'); n2 = find('الافق'); n3 = find('فوق السحاب والقمر'); n4 = find('بِالحُرُوفِ'); n5 = find('أمضي وحيدا فلا خل يسامرني ولا أرى'); n6 = find('حرف', **{'in': 'a'}); n7 = find('', rawi='س')
    ok('البحث: همزات، تشكيل، بيت ممتد، نطاق، روي', n1[0] == n2[0] == 3 and n3[0] == 0 and n5[0] == 1 and 0 < n6[0] and n7[0] == 29, [n1[0], n2[0], n3[0], n5[0], n6[0], n7[0]])
    find('النور'); ok('إبراز المطابقة', g.locator('mark').count() > 10)
    # المكتبة
    g.goto(U + 'diwan/'); g.wait_for_timeout(300); g.select_option('[name=meter]', 'الخفيف'); g.wait_for_timeout(150); a = g.locator('.lib li:visible').count(); g.select_option('[name=rawi]', 'ب'); g.wait_for_timeout(150); z = g.is_visible('#none'); g.click('[data-act=reset]'); g.select_option('[name=sort]', 'long'); g.wait_for_timeout(150)
    ok('تصفية المكتبة وفرزها', a == 1 and z and 'مكابدة' in re.sub('[\u064b-\u0652]', '', g.inner_text('.lib li:visible >> nth=0')) and g.locator('.lib li:visible').count() == 33)
    g.goto(U + 'iktashif/'); g.click('[data-m=longing]'); a = g.locator('#out a').count(); g.click('#prec input'); ok('الاكتشاف ودقة الترشيح', 0 < a < g.locator('#out a').count())
    g.goto(U + 'mukhtabar/'); g.click('#t3'); g.fill('#uv', 'سَلوا قَلبي غَداةَ سَلا وَثابا'); ok('تقطيع شطر حر', 'الوافر' in g.inner_text('#uo')); g.click('#t2'); ok('مقارنة قصيدتين', g.locator('.cmp tr').count() == 7)
    # الاستوديو
    from io import BytesIO; from PIL import Image
    g.goto(U + 'bitaqa/?p=samir-alshir&v=1,2'); g.wait_for_timeout(700); sz = []
    for s in ('sq', 'port', 'story', 'land'):
        g.click(f'[data-v={s}]'); g.wait_for_timeout(250)
        with g.expect_download() as dl: g.click('[data-x=save]')
        sz.append(Image.open(dl.value.path()).size)
    ok('تصدير البطاقات بمقاساتها الأربعة', sz == [(1080, 1080), (1080, 1350), (1080, 1920), (1920, 1080)], sz); c.close()
    # دون اتصال
    c = ctx(390, 844); g = c.new_page(); g.goto(U); g.evaluate('navigator.serviceWorker.ready'); g.wait_for_timeout(2500); srv.terminate(); srv.wait(); c.set_offline(True)
    g.goto(U + 'qasida/rayyanuna/'); a = g.locator('.bayt').count(); g.goto(U + 'bahth/?q=رمضان'); g.wait_for_timeout(500); ok('القراءة والبحث دون اتصال', a == 18 and g.locator('#res li').count() >= 2); c.close()
    srv = subprocess.Popen(['node', 'tools/serve.mjs'], env={**os.environ, 'PORT': '4199'}, stdout=subprocess.DEVNULL); time.sleep(1)
    # المشغل الصوتي بتسجيل اختباري لا يدخل المستودع
    wav = BytesIO(); w = wave.open(wav, 'wb'); w.setparams((1, 2, 8000, 0, 'NONE', '')); w.writeframes(struct.pack('<h', 0) * 8000 * 12); w.close()
    c = ctx(service_workers='block'); g = c.new_page()
    def data(r): d = json.load(open('dist/data/diwan.json')); [x.update(audio={'file': 't.wav', 'times': [0, 1, 2, 3]}) for x in d['poems'] if x['id'] == 'udi']; r.fulfill(json=d)
    g.route('**/data/diwan.json', data); g.route('**/media/t.wav', lambda r: r.fulfill(body=wav.getvalue(), content_type='audio/wav')); g.goto(U + 'qasida/udi/?listen=1'); g.wait_for_selector('.audio')
    g.evaluate('0'); g.wait_for_timeout(300)
    if g.get_attribute('.audio button', 'aria-label') == 'تشغيل': g.click('.audio button')
    g.wait_for_timeout(2600); ok('المشغل يعمل ويتتبع البيت الجاري', g.locator('.bayt.now').count() == 1 and g.locator('#b1.now').count() == 0); c.close()
    # لوحة التحكم على نسخة محاكاة من المستودع
    c = ctx(service_workers='block'); g = c.new_page(); FS = {}
    for f in [f'content/poems/{x}' for x in os.listdir('content/poems')] + ['content/site.json', 'content/diwan.json']: FS[f] = open(f, 'rb').read()
    sha = lambda f: str(abs(hash(FS[f]))); LOG = []
    def gh(r):
        q = r.request; a = q.headers.get('authorization'); path = q.url.split('/repos/imadmfas/diwan')[1].split('?')[0]; H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
        if q.method == 'OPTIONS': return r.fulfill(status=204, headers=H)
        J = lambda o, s=200: r.fulfill(status=s, json=o, headers=H)
        if a != 'Bearer good': return J({}, 401)
        if path == '': return J({'permissions': {'push': True}, 'private': False})
        if path.startswith('/commits'): return J([{'sha': 'old', 'commit': {'message': 'قديم', 'author': {'date': '2026-01-01T00:00:00Z'}}}])
        f = path[len('/contents/'):]
        if q.method == 'PUT':
            o = q.post_data_json
            if f in FS and o.get('sha') != sha(f): return J({}, 409)
            FS[f] = base64.b64decode(o['content']); LOG.append(o['message']); return J({'content': {'sha': sha(f)}})
        if q.method == 'DELETE': FS.pop(f); LOG.append('حذف'); return J({})
        if f == 'content/poems': return J([{'name': x.split('/')[-1], 'path': x} for x in FS if x.startswith(f)])
        return J({'content': base64.b64encode(FS[f]).decode(), 'sha': sha(f)}) if f in FS else J({}, 404)
    g.route('https://api.github.com/**', gh); g.goto(U + 'admin/'); g.fill('[name=k]', 'bad'); g.click('.btn'); g.wait_for_timeout(300); a = 'غير صحيح' in g.inner_text('#toast'); g.fill('[name=k]', 'good'); g.click('.btn'); g.wait_for_selector('[data-e=udi]')
    ok('الدخول يرفض المفتاح الخاطئ ولا يحفظ الصحيح', a and g.evaluate('!JSON.stringify([localStorage,sessionStorage]).includes("good")'))
    old = json.loads(FS['content/poems/mukabadat-alqarid.json']); g.click('[data-e=mukabadat-alqarid]'); g.wait_for_selector('#chk p'); g.fill('[name=date]', '٢٠٢٥'); g.click('.btn >> text=احفظ في المنصة'); g.wait_for_selector('[data-new]'); new = json.loads(FS['content/poems/mukabadat-alqarid.json'])
    ok('تعديل حقل لا يمس النص ولا الحواشي', new['date'] == '٢٠٢٥' and new['verses'] == old['verses'] and new['notes'] == old['notes'] and new['analysis']['moods'] == old['analysis']['moods'])
    g.click('[data-new]'); g.fill('[name=title]', 'اختبار'); g.fill('[name=id]', 'ikhtibar'); g.select_option('[name=meter]', 'الطويل'); g.fill('[name=text]', 'قِفا نَبكِ مِن ذِكرى حَبيبٍ وَمَنزِلِ\nبِسِقطِ اللِوى بَينَ الدَخولِ فَحَومَلِ[^1]'); g.fill('[name=notes]', '1 | حومل | موضع'); g.wait_for_timeout(500); a = 'كلها موافقة' in g.inner_text('#chk'); g.click('.btn >> text=احفظ في المنصة'); g.wait_for_selector('[data-e=ikhtibar]')
    n = json.loads(FS['content/poems/ikhtibar.json']); ok('إضافة قصيدة بحاشية وفحص عروضي', a and n['notes'][0]['word'] == 'حومل' and n['status'] == 'draft')
    g.click('[data-e=ikhtibar]'); g.click('[data-x=del]'); g.click('[data-x=del]'); g.wait_for_selector('[data-new]'); g.click('[data-go=review]'); g.click('[data-ok=udi]'); g.wait_for_timeout(400); g.click('[data-go=home]'); g.click('[data-u="1"]'); g.click('.btn'); g.wait_for_timeout(400); g.click('[data-go=poet]'); g.fill('[name=bio]', 'سيرة'); g.click('form .btn'); g.wait_for_timeout(400); s = json.loads(FS['content/site.json'])
    ok('الحذف والاعتماد وترتيب الأقسام والسيرة', 'content/poems/ikhtibar.json' not in FS and json.loads(FS['content/poems/udi.json'])['analysis']['approved'] and s['home'][0] == 'journey' and s['bio'] == 'سيرة' and s['repo'], [LOG, s['home']])
    c.close(); b.close(); ok('لا أخطاء في وحدة تحكم المتصفح', not [e for e in E if '401' not in e and 'about:blank' not in e], E[:5])
finally: srv.terminate()
f = [n for n, c in R if not c]; print(f'\n{len(R) - len(f)} من {len(R)} ناجح'); sys.exit(bool(f))
