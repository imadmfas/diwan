#!/usr/bin/env python3
"""مطابقة مستقلة: تقرأ نص Word الخام وتقارنه حرفًا بحرف بقاعدة البيانات ثم بالصفحات المبنية.
الاستعمال: python3 -I tools/verify.py ديوان.docx [dist] > docs/تقرير-المطابقة.md"""
import sys, re, json, glob, zipfile, html, os
raw = zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode()
raw = re.sub(r'<w:br ?/>', '\n', re.sub(r'</w:p>', '\n\x03\n', raw))
raw = re.sub(r'\(((?:<(?!w:t[ >])[^>]*>)*<w:footnoteReference[^>]*>(?:<[^>]*>)*)\)', '', raw)  # رقم الحاشية بين قوسين
txt = html.unescape(re.sub(r'<[^>]+>', '', raw))
txt = re.sub(r'[ \t]+\n', '\n', txt)
P = sorted((json.load(open(f)) for f in glob.glob('content/poems/*.json')), key=lambda p: p['order'])
body = txt
flat = lambda s: re.sub(r'\s+', '', s)
rows, bad, pos = [], 0, 0
for k, p in enumerate(P):
    a = body.index('\x03\n' + p['title'] + '\n\x03', pos); a = body.index(p['meter'], a) + len(p['meter']) + 1
    b = body.index('\x03', next(m.start() for m in re.finditer(r'[\u0621-\u064A]', body[a:])) + a)
    src = re.sub(r'\*', '', body[a:b]).replace('\x03', ''); pos = b
    db = ''.join(v['s'] + v['a'] for v in p['verses'])
    ok = flat(src) == flat(db); web = '—'
    if len(sys.argv) > 2:
        pg = open(f"{sys.argv[2]}/qasida/{p['id']}/index.html").read()
        w = [flat(html.unescape(re.sub(r'<[^>]+>', '', x))) for x in re.findall(r'<span class="sh[^"]*">(.*?)</span><!--/sh-->', pg, re.S)]
        web = w == [flat(v[h]) for v in p['verses'] for h in 'sa']; ok = ok and web; web = 'مطابق' if web else 'مختلف'
    bad += not ok
    rows.append((p['order'], p['title'], len(p['verses']), len(flat(db)), 'مطابق' if flat(src) == flat(db) else 'مختلف', web))
V, C = sum(r[2] for r in rows), sum(r[3] for r in rows)
print('# تقرير مطابقة النصوص مع ملف الديوان\n')
print(f'القصائد: {len(rows)}، الأبيات: {V}، الحروف والحركات وعلامات الترقيم المقارَنة: {C}، الاختلافات: {bad}.\n')
print('المقارنة حرفية تشمل التشكيل والترقيم، ويُستثنى منها رقم الحاشية بين قوسيه وفواصل المقاطع (* * *) لأنهما محفوظان في حقلين مستقلين.\n')
print('| ت | القصيدة | الأبيات | الحروف | قاعدة البيانات | الصفحة المنشورة |\n|---|---|---|---|---|---|')
for r in rows: print('| ' + ' | '.join(map(str, r)) + ' |')
sys.exit(bool(bad))
