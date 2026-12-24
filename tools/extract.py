#!/usr/bin/env python3
"""يستخرج قصائد الديوان من ملف Word إلى content/poems/*.json دون أي تعديل في النص.
الاستعمال: python3 -I tools/extract.py ديوان.docx content/poems"""
import sys, json, re, os
import docx
from docx.oxml.ns import qn
from lxml import etree

SLUGS = """mukabadat-alqarid awdat-alqasid dau-alnur min-alfalluja-ila-amman sifr-algharib
bad-alhuzn-fajr bayna-narayn ala-alahd ala-atlal-layla kas-altamanni udi dam-algharib
wahidan-amdi tanat-alkhill albahr-la-yakhsha-alsahab samir-alshir
banu-alqayz risala-ila-alambir alkhayr-fi-matar alruwaytib madha-bad haris-alhisab
hiwar-fi-alaql alaql-alhurr lutf-allah-akbar
abd-bibabik marhaban-bialsawm khayr-jar khayr-min-alf-shahr rayyanuna zaqzaqat-alamani nasaim-alashr sirr-alinqiyad""".split()

def para(p):
    s = ''
    for e in p.iter():
        t = etree.QName(e).localname
        if t == 't': s += e.text or ''
        elif t == 'br': s += '\n'
        elif t == 'footnoteReference': s += '\x01%s\x02' % e.get(qn('w:id'))
    return s

def main(src, out):
    d = docx.Document(src)
    fpart = next(r.target_part for r in d.part.rels.values() if r.reltype.endswith('/footnotes'))
    fn = {}
    for f in etree.fromstring(fpart.blob):
        t = ''.join(x.text or '' for x in f.iter(qn('w:t'))).strip()
        fn[f.get(qn('w:id'))] = re.sub(r'^\(\)', '', t).strip()   # قوسا رقم الحاشية
    poems, babs, cur = [], [], None
    ps = d.paragraphs
    for i, p in enumerate(ps):
        st, t = p.style.name, para(p._p)
        if st == 'Heading 1':
            babs.append({'n': len(babs)+1, 'title': t.strip(), 'about': ''}); cur = None
        elif st == 'Heading 2':
            cur = {'title': t.strip(), 'bab': len(babs), 'dedication': None, 'meter': None, 'raw': ''}; poems.append(cur)
        elif cur is None:
            if babs and t.strip().startswith('في ') and not babs[-1]['about']: babs[-1]['about'] = t.strip()
        elif not t.strip() or re.match(r'^الباب ', t.strip()) or t.strip() == 'فهرس القصائد': continue
        elif cur['raw'] == '' and '\n' not in t:
            m = re.fullmatch(r'\((.+)\)', t.strip())
            if m: cur['meter'] = m[1]
            else: cur['dedication'] = t.strip()
        else: cur['raw'] += t
    assert len(poems) == len(SLUGS), len(poems)
    os.makedirs(out, exist_ok=True); used = []
    for k, (p, slug) in enumerate(zip(poems, SLUGS)):
        verses, notes, half, brk = [], [], None, False
        for line in p.pop('raw').split('\n'):
            if not line.strip(): continue
            if re.fullmatch(r'[\s*]+', line):
                assert half is None; brk = True; continue
            # الحاشية: تُحفظ بموضعها الحرفي، ويُزال قوسا الرقم فقط
            clean, pos = '', 0
            for m in re.finditer(r'\(\x01(\d+)\x02\)', line):
                clean += line[pos:m.start()]; pos = m.end(); used.append(m[1])
                head, _, body = fn[m[1]].partition(':')
                notes.append({'v': len(verses), 'h': 0 if half is None else 1, 'at': len(clean), 'word': head.strip(), 'text': body.strip()})
            clean += line[pos:]; assert '\x01' not in clean, line
            clean = clean.strip()
            if half is None: half = clean
            else:
                v = {'s': half, 'a': clean}
                if brk: v['break'] = True; brk = False
                verses.append(v); half = None
        assert half is None, p['title']
        rec = {'id': slug, 'order': k+1, 'status': 'published', **p, 'date': None, 'verses': verses, 'notes': notes, 'audio': None}
        json.dump(rec, open(f'{out}/{slug}.json', 'w'), ensure_ascii=False, indent=1)
    assert sorted(used, key=int) == [k for k in sorted(fn, key=int) if int(k) > 0], 'حواشٍ غير مستعملة'
    json.dump({'title':'رحلةُ روح','titlePlain':'رحلة روح','titleEn':'Journey of a Soul','kind':'ديوان شعر','poet':'أ.د. عماد محمد فرحان الدليمي','babs':babs},
              open(f'{out}/../diwan.json','w'), ensure_ascii=False, indent=1)
    print(len(poems), 'قصيدة', sum(len(json.load(open(f'{out}/{s}.json'))['verses']) for s in SLUGS), 'بيت', len(used), 'حاشية')
main(*sys.argv[1:3])
