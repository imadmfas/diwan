#!/usr/bin/env python3
"""اختبار المتصفح الفعلي. يحتاج: npm run build، ثم python3 tests/e2e.py [مسار كروم]"""
import sys, json, base64, subprocess, time, os, struct, wave, re
from playwright.sync_api import sync_playwright
U = 'http://localhost:4199/'; R = []; E = []
def ok(n, c, x=''):
    R.append((n, bool(c))); print('✔' if c else '✖', n, '' if c else x, flush=True)
srv = subprocess.Popen(['node', 'tools/serve.mjs'], env={**os.environ, 'PORT': '4199'}, stdout=subprocess.DEVNULL); time.sleep(1)
AXE = open('node_modules/axe-core/axe.min.js').read()
ids = [json.load(open('content/poems/' + f))['id'] for f in os.listdir('content/poems')]
PAGES = ['', 'diwan/', 'iktashif/?hal=hope', 'bahth/?q=النور', 'mukhtabar/', 'arqam/', 'shair/', 'maktabati/', 'bitaqa/', 'isal/?q=ماذا قال عن الصبر؟', 'dhakira/', 'dirasat/', 'asma/', 'bab/marafi-alwajd/', 'huquq/', 'ittisal/', 'admin/', 'qasida/sifr-algharib/']
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv) > 1 else None, args=['--no-sandbox', '--no-proxy-server'])
    N = [1233]; ADD = []
    def visit(r):
        ADD.append(json.loads(r.request.post_data or '{}').get('add')); N[0] += 1; r.fulfill(json=N[0], headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'})
    def ctx(w=1280, h=850, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, locale='ar-IQ', **k); c.set_default_timeout(8000); c.route('https://*.supabase.co/**', visit)
        c.on('page', lambda g: (g.on('pageerror', lambda e: E.append(f'{g.url} {e}')), g.on('console', lambda m: E.append(f'{g.url} {m.text}') if m.type == 'error' and '404' not in m.text and g.url != 'about:blank' else None)))
        return c
    # الروابط والعرض على كل المقاسات
    c = ctx(service_workers='block'); g = c.new_page(); links = set()
    for u in PAGES + [f'qasida/{i}/' for i in ids]:
        r = g.goto(U + u); links |= set(g.eval_on_selector_all('a[href]', 'a=>a.map(x=>x.href.split("#")[0].split("?")[0]).filter(h=>h.startsWith(location.origin))')); assert r.status == 200, u
    ok(f'الروابط الداخلية ({len(links)}) سليمة', all(c.request.get(l).status == 200 for l in links))
    anchors = g.goto(U + 'diwan/#bab-4') and g.locator('#bab-4').count(); ok('صفحة خطأ مصممة', c.request.get(U + 'la-shay/').status == 404 and anchors); c.close()
    over, tiny, broad = [], [], []
    for w in (320, 375, 390, 430, 768, 1024, 1440, 1920, 2560):
        c = ctx(w, 844 if w < 1920 else w * 9 // 16, service_workers='block'); g = c.new_page()
        for u in PAGES + [f'qasida/{i}/' for i in ids]:
            g.goto(U + u); g.wait_for_timeout(60)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1'): over.append((w, u))
            if w >= 1920:
                g.wait_for_timeout(250); x = g.evaluate("(()=>{let l=1e9,r=0;const W=document.createTreeWalker(document.body,4),R=document.createRange();while(W.nextNode()){const n=W.currentNode;if(!n.data.trim()||n.parentElement.closest('dialog,.skip,#toast,script,noscript')||getComputedStyle(n.parentElement).visibility=='hidden')continue;R.selectNodeContents(n);for(const b of R.getClientRects())if(b.width){l=Math.min(l,b.left);r=Math.max(r,b.right)}}return[r-l,(l+r)/2-innerWidth/2]})()")
                if x[0] > 1300 or abs(x[1]) > 130: broad.append((w, u, x))
            if u.startswith('qasida'):
                g.evaluate('document.fonts.ready')
                if g.evaluate('[...document.querySelectorAll(".sh")].some(s=>{const r=s.getBoundingClientRect(),q=s.closest(".bayt").getBoundingClientRect();return s.scrollWidth>s.clientWidth+2&&getComputedStyle(s).display!="inline"||r.left<q.left-1||r.right>q.right+1})'): tiny.append((w, u))
        c.close()
    ok('المحتوى محدود العرض ومتوسط على 1920 و2560 في كل الصفحات', not broad, broad[:6]); ok('لا تمرير أفقي على ٩ مقاسات لكل الصفحات', not over, over[:6]); ok('الأشطر كلها داخل حدود البيت', not tiny, tiny[:6])
    # إمكانية الوصول
    bad = []
    for th in ('day', 'white', 'sepia', 'night', 'emerald'):
        c = ctx(390, 844, service_workers='block', reduced_motion='reduce'); c.add_init_script(f"try{{localStorage.setItem('rihlat-rooh','{{\"set\":{{\"theme\":\"{th}\"}}}}')}}catch(e){{}}"); g = c.new_page()
        for u in PAGES:
            g.goto(U + u); g.wait_for_timeout(350); g.evaluate(AXE)
            for v in g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' ; ')))"): bad.append((th, u, v))
        c.close()
    ok('معايير WCAG 2.2 AA الآلية في الأوضاع الخمسة', not bad, '\n   '.join(map(str, bad[:12])))
    # القراءة
    c = ctx(390, 844, permissions=['clipboard-read', 'clipboard-write'], service_workers='block', accept_downloads=True); g = c.new_page(); g.goto(U + 'qasida/mukabadat-alqarid/'); g.wait_for_timeout(500)
    up = lambda: (g.mouse.move(195, 400), g.mouse.wheel(0, 900), g.wait_for_timeout(250), g.mouse.wheel(0, -500), g.wait_for_timeout(600))  # الصعود يعيد الأشرطة
    clip = lambda: g.evaluate('navigator.clipboard.readText()')
    g.click('[data-act=fav]'); g.click('.vn >> nth=0'); g.click('.vn >> nth=1'); g.click('[data-act=v-copy]'); g.wait_for_timeout(200); t = clip()
    ok('نسخ بيتين مع العزو', t.count('…') == 2 and 'عماد محمد فرحان' in t and 'نسجتُ من نبضِ وجداني حكاياتي' in t, t)
    g.click('.vn >> nth=2'); g.click('[data-act=v-save]'); g.click('.vn >> nth=3'); g.click('[data-act=v-note]'); g.fill('#note textarea', 'ملاحظة <b>اختبار</b>'); g.click('#note .btn')
    g.click('.fn >> nth=0'); ok('الحاشية تفتح نصها', 'القَريض' in g.inner_text('#note')); g.click('#note .close')
    up(); g.click('.bar [data-act=settings]'); g.click('#settings [data-v=off]'); g.click('#settings [data-v=night]'); g.click('#settings [data-v=naskh]'); g.click('#settings .close >> nth=0')
    hid = g.inner_text('#b1 .sh >> nth=0'); g.click('.vn >> nth=0'); g.click('[data-act=v-copy]'); g.wait_for_timeout(200)
    ok('إخفاء التشكيل بصري والنسخ يحفظ الأصل', hid == 'نسجت من نبض وجداني حكاياتي' and 'نسجتُ' in clip(), hid)
    g.reload(); g.wait_for_timeout(400); ok('الإعدادات تبقى بعد إعادة الفتح', g.evaluate('document.documentElement.dataset.theme') == 'night' and g.inner_text('#b1 .sh >> nth=0') == hid)
    up(); g.click('.bar [data-act=scan]'); g.wait_for_selector('.ft'); ok('التقطيع يظهر تحت كل شطر', g.locator('.ft').count() == 108 and g.locator('.ft.no').count() == 0)
    up(); g.click('.bar [data-act=immerse]'); g.wait_for_selector('.stage .one'); a = g.inner_text('.stage .one'); g.keyboard.press('ArrowLeft'); g.wait_for_timeout(200); z = g.inner_text('.stage .one'); g.click('[data-k=mode]'); g.wait_for_selector('.stage .all p.near'); n = g.locator('.stage .all p').count(); g.click('[data-k=mode]'); o = g.inner_text('.stage output'); g.keyboard.press('Escape'); g.wait_for_timeout(200)
    ok('القراءة الغامرة: بيتًا بيتًا والقصيدة كاملة والعودة', a != z and n == 54 and '٥٤' in o and g.locator('.stage').count() == 0 and g.is_visible('#b1'), [a, z, n, o])
    up(); g.click('.bar [data-act=share]'); g.click('[data-s=col]'); g.fill('#share input', 'للأمسية'); g.click('#share .btn')
    g.evaluate('document.querySelector("#b20").scrollIntoView({block:"center"})'); g.wait_for_timeout(700)
    g.goto(U + 'maktabati/'); g.wait_for_selector('#me h2'); t = g.inner_text('#me'); ok('مكتبتي تعرض المحفوظ كله', all(x in t for x in ['القصائد المفضلة', 'للأمسية', 'ملاحظة <b>اختبار</b>', 'سجل القراءة', 'وقفت عند البيت']), t[:300])
    with g.expect_download() as dl: g.click('[data-x=out]')
    f = dl.value.path(); g.click('[data-x=wipe]'); g.click('[data-x=wipe]'); w = 'اضغط «المفضلة»' in g.inner_text('#me'); g.set_input_files('#me input[type=file]', {'name': 'x.json', 'mimeType': 'application/json', 'buffer': open(f, 'rb').read()}); g.wait_for_timeout(200); ok('تصدير المكتبة ومسحها واستيرادها', w and 'للأمسية' in g.inner_text('#me'))
    # الأشرطة لا تحجب الأبيات أثناء النزول، وآخر بيت يُقرأ كاملًا
    cov = []
    for w, h in ((320, 640), (390, 844), (768, 1024), (844, 390), (1024, 768), (1440, 900)):
        c2 = ctx(w, h, service_workers='block'); q = c2.new_page(); q.goto(U + 'qasida/bad-alhuzn-fajr/'); q.wait_for_timeout(400)
        HIT = "()=>{const B=[...document.querySelectorAll('.bar,.dock,.top')].map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>getComputedStyle(e).display!='none'&&r.height&&r.top<innerHeight&&r.bottom>0);return [...document.querySelectorAll('.sh')].filter(s=>{const q=s.getBoundingClientRect();return B.some(([e,b])=>q.top<b.bottom-1&&q.bottom>b.top+1&&q.left<b.right&&q.right>b.left)}).length}"
        for _ in range(6):
            q.mouse.move(w / 2, h / 2); q.mouse.wheel(0, h * .6); q.wait_for_timeout(480); n = q.evaluate(HIT)
            if n: cov.append((w, n))
        c2.close()
    ok('الأشرطة لا تحجب أي شطر أثناء القراءة على ٦ مقاسات', not cov, cov)
    # عند السكون: لا شريط فوق النص في أول الصفحة، ولا بعد الصعود والتوقف
    rest = []
    for w, h in ((320, 640), (375, 667), (390, 844), (430, 932), (768, 1024)):
        c2 = ctx(w, h, service_workers='block'); q = c2.new_page(); q.goto(U + 'qasida/bad-alhuzn-fajr/'); q.wait_for_timeout(500); a = q.evaluate(HIT); bn = q.evaluate("document.querySelector('.banner').offsetHeight/innerHeight"); first = q.evaluate("document.querySelector('#b1').getBoundingClientRect().bottom<innerHeight")
        q.mouse.move(w / 2, h / 2); q.mouse.wheel(0, 1500); q.wait_for_timeout(400); q.mouse.wheel(0, -400); q.wait_for_timeout(400); up1 = q.locator('.rail.float').count(); q.wait_for_timeout(5300); z = q.evaluate(HIT.replace("'.bar,.dock,.top'", "'.bar,.dock'"))
        if a or z or not up1 or bn > (.56 if h < 700 else .42 if w < 760 else .48) or not first: rest.append((w, a, z, up1, round(bn, 2), first))
        c2.close()
    ok('الهاتف: صورة الافتتاح قصيرة والبيت الأول ظاهر والشريط لا يحجب شطرًا عند السكون', not rest, rest)
    # الشطران: الزيادة بين الكلمات محدودة، والحافتان مستقيمتان، والنص المعروض هو نص القاعدة حرفًا بحرف
    c2 = ctx(1440, 900, service_workers='block'); q = c2.new_page(); gap = []; txt = []
    for i in ids:
        q.goto(U + f'qasida/{i}/'); q.wait_for_timeout(220); m = q.evaluate("(()=>{const P=document.querySelector('#poem'),fs=parseFloat(getComputedStyle(P).fontSize),L=P.getBoundingClientRect().left,R=document.createRange();let g=0,e=0;for(const s of P.querySelectorAll('.sh')){g=Math.max(g,parseFloat(s.style.wordSpacing)||0);if(!P.classList.contains('stack')&&s.classList.contains('aj')){R.selectNodeContents(s);e=Math.max(e,Math.abs(R.getBoundingClientRect().left-s.getBoundingClientRect().left))}}return[g/fs,e,[...P.querySelectorAll('.txt')].map(t=>[...t.querySelectorAll('.sh')].map(x=>x.textContent))]})()")
        if m[0] > .126 or m[1] > 1.5: gap.append((i, m[:2]))
        if m[2] != [[v['s'], v['a']] for v in json.load(open(f'content/poems/{i}.json'))['verses']]: txt.append(i)
    ok('المسافة المضافة بين الكلمات لا تجاوز ثُمن حجم الخط وحافة العجز مستقيمة', not gap, gap[:5]); ok('النص المعروض في المتصفح يطابق القاعدة في ٣٣ قصيدة', not txt, txt)
    # المشهد الافتتاحي: ظاهر من أول رسم، متماسك، وزر القصيدة العشوائية باسمه
    q.route('**/js/**', lambda r: r.abort()); q.goto(U, wait_until='commit'); q.wait_for_selector('.cta .btn'); h = q.evaluate("[...document.querySelectorAll('.hc *')].every(e=>+getComputedStyle(e).opacity==1&&!e.getAnimations().length)"); E[:] = [e for e in E if '/js/' not in e and 'ERR_FAILED' not in e]; q.unroute('**/js/**')
    q.goto(U); r = q.evaluate("(()=>{const a=['.title','.en','.poet','.hv','.cta'].map(s=>document.querySelector(s).getBoundingClientRect());return[Math.max(...a.map(x=>x.right))-Math.min(...a.map(x=>x.right)),Math.max(...a.slice(1).map((x,i)=>x.top-a[i].bottom))]})()"); q.click('text=فاجئني بقصيدة'); q.wait_for_url('**/qasida/**'); ok('الافتتاح ظاهر فورًا ومجموعته متماسكة وزر «فاجئني بقصيدة» يعمل', h and r[0] < 24 and r[1] < 40, [h, r]); c2.close()
    # المختبر البصري: المجاميع متسقة والمصطلحات تُشرح
    c2 = ctx(1280, 900, service_workers='block'); q = c2.new_page(); lb = []
    for i in ids:
        q.goto(U + f'mukhtabar/?p={i}'); q.wait_for_selector('.map i'); m = q.evaluate("(()=>{const n=s=>+s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\\D/g,''),B=[...document.querySelectorAll('.lc section')].map(s=>[...s.querySelectorAll('.bars b')].reduce((a,b)=>a+n(b.textContent),0)),c=[...document.querySelectorAll('.cards .sub')].map(x=>n(x.textContent.split('من').at(-1)));return[B[0],B[1],document.querySelectorAll('.map i:not(.no)').length,document.querySelectorAll('.map .ch').length,c[4]]})()")
        if not (m[0] == m[2] == m[4] and m[1] == m[3]): lb.append((i, m))
    ok('المختبر: مجموع الرسوم يطابق عدد التفعيلات في ٣٣ قصيدة', not lb, lb[:4]); q.goto(U + 'mukhtabar/?p=ala-atlal-layla'); q.wait_for_selector('.scs .tm'); q.click('.bars .tm >> nth=0'); t = q.inner_text('#term'); q.click('#term .close'); ok('المختبر: شرح المصطلح ومصدره', 'الساكن' in t and 'ص' in t and not q.is_visible('#term'), t)
    q.goto(U + 'isal/?q=ما معنى القريض؟'); q.wait_for_selector('.gl a'); l = q.get_attribute('.gl a', 'href'); q.goto(U + 'isal/?q=أبيات عن القريض'); q.wait_for_selector('#ar li'); n1 = q.locator('.fnl').count(); q.click('.gl a >> nth=0') if q.locator('.gl a').count() else q.goto('http://localhost:4199' + l); q.wait_for_timeout(400); ok('اسأل الديوان: الحاشية ورابط موضع البيت', '#b' in l and n1 > 0 and q.locator('.bayt:target').count() == 1, [l, n1]); c2.close()
    # التثبيت: آيفون وأندرويد وداخل التطبيقات والحاسوب، والتأجيل، ووضع التطبيق
    IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'; AN = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36'; res = {}
    for n, ua, w in (('ios', IP, 320), ('fb', IP + ' [FBAN/FBIOS;FBAV/500]', 390), ('android', AN, 390)):
        c2 = ctx(w, 780, service_workers='block', user_agent=ua, has_touch=True, is_mobile=True); q = c2.new_page(); q.goto(U + 'qasida/udi/'); q.wait_for_timeout(4600); poem = q.locator('#inst').count(); q.goto(U); q.wait_for_selector('#inst'); q.wait_for_timeout(400)
        fit = q.evaluate("(()=>{const r=document.querySelector('#inst').getBoundingClientRect(),d=document.querySelector('.dock').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=d.top+1&&document.documentElement.scrollWidth<=innerWidth})()")
        if n == 'android':
            q.evaluate("(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>window.__p=1;e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)})()"); q.click('#inst .btn'); q.wait_for_timeout(300); res[n] = poem == 0 and fit and q.evaluate('window.__p') == 1 and not q.locator('.inb').is_visible(); q.evaluate('sessionStorage.clear()'); q.goto(U); q.wait_for_timeout(4600); res[n] = res[n] and not q.locator('#inst').count()
        else:
            q.click('#inst .btn'); t = q.inner_text('#ins'); res[n] = poem == 0 and fit and ('إضافة إلى الشاشة الرئيسية' in t if n == 'ios' else 'Safari' in t and 'نسخ الرابط' in t); q.click('#ins .close'); q.evaluate('sessionStorage.clear()'); q.goto(U); q.wait_for_selector('#inst'); q.click('#inst .close'); q.evaluate('sessionStorage.clear()'); q.goto(U + 'diwan/'); q.wait_for_timeout(4600); res[n] = res[n] and not q.locator('#inst').count() and q.locator('footer .inb').is_visible()
        c2.close()
    c2 = ctx(390, 780, service_workers='block', user_agent=IP); c2.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})"); q = c2.new_page(); q.goto(U); q.wait_for_timeout(4600); res['app'] = not q.locator('#inst').count() and not q.locator('.inb').is_visible(); c2.close()
    c2 = ctx(1280, 800, service_workers='block'); q = c2.new_page(); q.goto(U); q.wait_for_timeout(4600); res['pc'] = not q.locator('#inst').count() and not q.locator('.inb').is_visible(); c2.close()
    ok('التثبيت: آيفون وأندرويد وداخل التطبيقات والتأجيل ووضع التطبيق', all(res.values()), res)
    # العداد: في كل الصفحات، يزيد مع كل فتح، ولا يحسب زيارات الاختبار، ويختفي عند تعذر الاتصال
    c2 = ctx(390, 844, service_workers='block'); q = c2.new_page(); gs = []; v = []
    for u in PAGES + ['qasida/udi/', 'khususiya/']:
        q.goto(U + u); q.wait_for_selector('#guests.on', state='attached') if u != 'admin/' else None
        if u != 'admin/': gs.append(q.inner_text('#guests').strip())
    q.goto(U); q.wait_for_selector('#guests.on'); a = q.inner_text('#guests b'); q.reload(); q.wait_for_selector('#guests.on'); z = q.inner_text('#guests b')
    q.route('https://*.supabase.co/**', lambda r: r.abort()); q.goto(U); q.wait_for_timeout(500); hid = not q.is_visible('#guests'); E[:] = [e for e in E if 'ERR_FAILED' not in e]
    ok('عداد الضيوف في كل الصفحات ويزيد مع التكرار ويختفي دون خادم', all('ضيوف الديوان:' in x for x in gs) and a != z and hid and not any(ADD), [gs[:2], a, z, hid]); c2.close()
    # الصفحة الرئيسية: لا تكرار بين الافتتاح وقصيدة اليوم والمختارات في ٤٠ يومًا متتاليًا
    c2 = ctx(390, 844, service_workers='block'); q = c2.new_page(); dup = []
    for k in range(0, 40):
        q.clock.set_fixed_time(1798200000000 + k * 86400000); q.goto(U); q.wait_for_selector('#today h3'); t = q.eval_on_selector_all('.hv,#today .v,.feat .v,.poetq .v', 'a=>a.map(x=>x.textContent.trim())'); L = q.eval_on_selector_all('#today a[href*=qasida],.feat a', 'a=>a.map(x=>x.pathname)')
        if len(set(t)) != len(t) or len(set(L)) != len(L): dup.append(k)
    ok('لا يتكرر بيت ولا قصيدة في الرئيسية خلال ٤٠ يومًا', not dup, dup); c2.close()
    # اسأل الديوان: كل بيت معروض موجود حرفيًا في القاعدة
    DB = {(v['s'], v['a']) for f in ids for v in json.load(open(f'content/poems/{f}.json'))['verses']}; bad = []
    for t in ('ماذا قال عن الصبر؟', 'أبيات عن العراق', 'الحب', 'اكتب لي بيتًا جديدًا عن البحر', 'قصيدة في رمضان'):
        g.goto(U + 'isal/'); g.fill('#aq', t); g.keyboard.press('Enter'); g.wait_for_timeout(250); V = g.eval_on_selector_all('#ar .v', 'a=>a.map(x=>[...x.children].map(y=>y.textContent))'); bad += [x for x in V if tuple(x) not in DB]; bad += [] if V else [t]
    g.fill('#aq', 'الديناصورات'); g.keyboard.press('Enter'); g.wait_for_timeout(200); a = 'لا يوجد في الديوان' in g.inner_text('#aa'); g.fill('#aq', 'اكتب لي بيتًا عن الليل'); g.keyboard.press('Enter'); g.wait_for_timeout(200); a = a and 'لا تنظم هذه الصفحة شعرًا' in g.inner_text('#aa'); g.fill('#aq', 'ما معنى القريض؟'); g.keyboard.press('Enter'); g.wait_for_timeout(200); z = 'الشِّعر' in g.inner_text('#aa'); g.fill('#aq', 'كم بيتًا في الديوان؟'); g.keyboard.press('Enter'); g.wait_for_timeout(200)
    ok('اسأل الديوان لا يعرض إلا نصوص القاعدة', not bad and a and z and '٦٥٢' in g.inner_text('#aa'), [bad[:2], a, z])
    # الإحصاءات محسوبة من القاعدة: إعادة حساب مستقلة
    P = [json.load(open(f'content/poems/{f}.json')) for f in ids]; ar = lambda n: str(n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')); wd = sum(len(re.sub(r'[^\u0621-\u064A\s]', ' ', re.sub('[\u064B-\u0652\u0670]', '', v[h])).split()) for p in P for v in p['verses'] for h in 'sa'); mt = {}
    for p in P: mt[p['meter']] = mt.get(p['meter'], 0) + 1
    g.goto(U + 'arqam/'); t = g.inner_text('.big3'); B = {x[0]: x[1] for x in g.eval_on_selector_all('.charts section:first-child li', 'a=>a.map(x=>[x.children[0].textContent,x.querySelector("b").textContent])')}
    ok('الإحصاءات تطابق حسابًا مستقلًا من القاعدة', all(ar(n) in t for n in (33, 652, wd, 52)) and B == {k: ar(v) for k, v in mt.items()}, [t, wd, B])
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
    g.goto(U + 'bitaqa/?p=samir-alshir&v=1,2'); g.wait_for_timeout(900); sz = []; tp = []
    for s in ('sq', 'port', 'story', 'land'):
        g.click(f'[data-v={s}]'); g.wait_for_timeout(250)
        with g.expect_download() as dl: g.click('[data-x=save]')
        sz.append(Image.open(dl.value.path()).size)
    g.click('[data-v=sq]')
    for t in g.eval_on_selector_all('[data-k=tpl]', 'a=>a.map(x=>x.dataset.v)'): g.click(f'[data-v={t}]'); g.wait_for_timeout(260); tp.append(g.evaluate("(()=>{const c=document.querySelector('#cv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=4001)h=(h*31+d[i])|0;return h})()"))
    g.check('[name=hd]'); g.wait_for_timeout(500)
    with g.expect_download() as dl: g.click('[data-x=save]')
    ok('١٢ قالبًا متمايزًا ودقة مضاعفة', len(set(tp)) == 12 and Image.open(dl.value.path()).size == (2160, 2160), tp)
    ok('تصدير البطاقات بمقاساتها الأربعة', sz == [(1080, 1080), (1080, 1350), (1080, 1920), (1920, 1080)], sz); c.close()
    # دون اتصال
    c = ctx(390, 844); g = c.new_page(); g.goto(U); g.evaluate('navigator.serviceWorker.ready'); g.wait_for_timeout(2500); inst = c.new_cdp_session(g).send('Page.getInstallabilityErrors')['installabilityErrors']; ok('قابلية التثبيت بلا موانع', not [x for x in inst if x['errorId'] != 'in-incognito'], inst); srv.terminate(); srv.wait(); c.set_offline(True)
    g.goto(U + 'qasida/rayyanuna/'); a = g.locator('.bayt').count(); g.goto(U + "bahth/?q=رمضان"); g.wait_for_timeout(500); rs = g.locator("#res li").count(); m = g.goto(U + 'mukhtabar/?p=udi') and g.wait_for_selector('.map i') and g.locator('.map i').count(); ok('القراءة والبحث والمختبر دون اتصال', a == 18 and m > 20 and rs >= 2); c.close()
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
    g.click('[data-go=sections]'); f = g.locator('form[data-l=studies]'); f.locator('[data-add]').click(); f.locator('[name=title]').fill('دراسة اختبار'); f.locator('[name=author]').fill('باحث'); f.locator('[name=poem]').select_option('udi'); f.locator('.btn').click(); g.wait_for_timeout(400); f = g.locator('form[data-l=memory]'); f.locator('[data-add]').click(); f.locator('[name=title]').fill('ذكرى'); f.locator('[name=text]').fill('نص'); f.locator('[name=verses]').fill('1، 2'); f.locator('.btn').click(); g.wait_for_timeout(400); g.click('[data-go=list]'); g.click('[data-e=udi]'); g.fill('[name=story]', 'قصة اختبار'); g.click('.btn >> text=احفظ في المنصة'); g.wait_for_selector('[data-new]')
    s = json.loads(FS['content/site.json']); u = json.loads(FS['content/poems/udi.json']); ok('إدارة الدراسات والذاكرة والقصة من اللوحة', s['studies'][0]['poem'] == 'udi' and s['memory'][0]['verses'] == [1, 2] and u['story'] == 'قصة اختبار' and s['bio'] == 'سيرة')
    # بناء نسخة فيها محتوى الأقسام للتحقق من ظهورها، ثم حذفها
    import shutil, tempfile; T = tempfile.mkdtemp(); shutil.copytree('.', T + '/d', ignore=shutil.ignore_patterns('node_modules', 'dist', '.git')); os.symlink(os.path.abspath('node_modules'), T + '/d/node_modules'); u['audio'] = {'file': 't.wav'}; open(T + '/d/content/poems/udi.json', 'w').write(json.dumps(u)); open(T + '/d/content/site.json', 'w').write(json.dumps(s)); subprocess.run(['node', 'build.mjs'], cwd=T + '/d', check=True, stdout=subprocess.DEVNULL); X = lambda f: open(f'{T}/d/dist/{f}').read()
    ok('الأقسام الجديدة تظهر وتُربط عند إضافة محتواها', 'قصة اختبار' in X('qasida/udi/index.html') and 'دراسة اختبار' in X('qasida/udi/index.html') and 'اسمعها من شاعرها' in X('index.html') and 'دراسة اختبار' in X('dirasat/index.html') and 'ذكرى' in X('dhakira/index.html') and 'udi' in X('asma/index.html') and 'dirasat/' in X('sitemap.xml')); shutil.rmtree(T)
    c.close(); b.close(); ok('لا أخطاء في وحدة تحكم المتصفح', not [e for e in E if '401' not in e and 'about:blank' not in e], E[:5])
finally: srv.terminate()
f = [n for n, c in R if not c]; print(f'\n{len(R) - len(f)} من {len(R)} ناجح'); sys.exit(bool(f))
