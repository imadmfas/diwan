import { esc, num, nVerses, nPoems, stripMarks, count } from './lib/arabic.mjs';
import icons from './lib/icons.json' with { type: 'json' };
import { LETTER } from './client/letters.mjs';
import wm from './lib/wordmark.json' with { type: 'json' };
import { BABS } from './lib/babs.mjs';
export const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
export const mark = `<svg class="mark" viewBox="30 60 420 350" aria-hidden="true"><path fill="currentColor" d="${wm.ra}"/><path class="nuqta" d="${wm.dot}"/></svg>`;
export const wordmark = (cls, label) => `<svg class="${cls}" viewBox="0 -205 ${wm.w} 300" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path fill="currentColor" d="${wm.d}"/></svg>`;
export const MOODS = { longing: 'أشتاق', love: 'أحب', reflect: 'أتأمل', sad: 'أحزن', hope: 'أبحث عن الأمل', wisdom: 'أبحث عن الحكمة', past: 'أستذكر الماضي' };
const plain = p => stripMarks(p.title);
/** لوحة فنية بمقاسين، تُحمَّل عند الحاجة إلا إذا كانت أول ما يُرى */
export const art = (C, n, sizes = '100vw', eager) => `<img src="${C.B}art/${n}-800.webp" srcset="${C.B}art/${n}-800.webp 800w, ${C.B}art/${n}-1600.webp 1600w, ${C.B}art/${n}-2400.webp 2400w" sizes="${sizes}" width="1600" height="1000" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
export const acc = n => `--acc-l:${BABS[n].light};--acc-d:${BABS[n].dark}`;
export const rawiText = p => `روي ${LETTER[p.rawi.letter] || p.rawi.letter} ${p.rawi.mode}`;

export function page(C, { path, title, desc, body, page = '', head = '', cls = '', ogImage, ld, noindex, csp, bab }) {
  const { B, url } = C, full = title ? `${title} | ديوان رحلة روح` : 'رحلة روح، ديوان شعر للبروفيسور عماد محمد فرحان الدليمي';
  const cur = p => path === p ? ' aria-current="page"' : '';
  const nav = [['', 'الرئيسية', 'home'], ['diwan/', 'الديوان', 'diwan'], ['iktashif/', 'اكتشف', 'compass'], ['isal/', 'اسأل الديوان', 'ask'], ['mukhtabar/', 'المختبر', 'lab'], ['dhakira/', 'الذاكرة', 'memory'], ['shair/', 'الشاعر', 'poet'], ['bahth/', 'البحث', 'search'], ['arqam/', 'الديوان بالأرقام', 'stats'], ...(C.site.studies?.length ? [['dirasat/', 'الدراسات النقدية', 'study']] : []), ...(C.P.some(p => p.audio) ? [['asma/', 'اسمعها من شاعرها', 'mic']] : [])];
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-base="${B}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp || "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' https:; connect-src 'self' https://nkiuoebaiodtarlrawik.supabase.co; object-src 'none'; base-uri 'none'; form-action 'self'"}">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}${path}">`}
<meta property="og:type" content="${ogImage ? 'article' : 'website'}"><meta property="og:locale" content="ar_IQ"><meta property="og:site_name" content="رحلة روح">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}${path}">
<meta property="og:image" content="${url}${ogImage || 'og/default.jpg'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<meta name="theme-color" content="#102622">
<link rel="manifest" href="${B}manifest.webmanifest"><link rel="icon" href="${B}brand/icon.svg" type="image/svg+xml"><link rel="icon" href="${B}icons/32.png" sizes="32x32"><meta name="apple-mobile-web-app-title" content="رحلة روح"><link rel="apple-touch-icon" href="${B}icons/180.png">
<link rel="preload" href="${B}fonts/amiri-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${B}fonts/aref-ruqaa-arabic-700-normal.woff2" as="font" type="font/woff2" crossorigin>
${['home', 'poem', 'bab'].includes(page) ? '' : `<link rel="preload" href="${B}fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>`}<script src="${B}theme.js"></script><link rel="stylesheet" href="${B}${C.css}">
<script type="module" src="${B}${C.js}"></script>${head}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${cls}" data-page="${page}"${bab ? ` style="${acc(bab)}"` : ''}>
<a class="skip" href="#main">إلى المحتوى</a>
<header class="top"><a class="brand" href="${B}" aria-label="رحلة روح، الصفحة الرئيسية">${mark}${wordmark('wm')}</a>
<nav class="main" aria-label="أقسام المنصة">${nav.slice(1, 7).map(([p, t]) => `<a href="${B}${p}"${cur(p)}>${t}</a>`).join('')}</nav>
<div class="tools"><a class="ib" href="${B}bahth/" aria-label="البحث">${icon('search')}</a><a class="ib" href="${B}maktabati/" aria-label="مكتبتي">${icon('heart')}</a><button class="ib" data-act="theme" aria-label="تبديل الوضع الليلي">${icon('moon', 'on-day')}${icon('sun', 'on-night')}</button><button class="ib rd-more" data-act="more" aria-haspopup="dialog" aria-label="المزيد">${icon('more')}</button></div></header>
<main id="main">${body}</main>
<footer><div class="foot"><div>${wordmark('wm')}<p>ديوان شعر<br>${C.d.poet}</p></div>
<nav aria-label="روابط الموقع">${C.pages.map(p => `<a href="${B}${p.id}/">${p.title}</a>`).join('')}<a href="${B}ittisal/">الاتصال بالمؤلف</a><a href="${B}arqam/">الديوان بالأرقام</a>${C.site.studies?.length ? `<a href="${B}dirasat/">الدراسات النقدية</a>` : ''}${C.P.some(p => p.audio) ? `<a href="${B}asma/">اسمعها من شاعرها</a>` : ''}</nav></div>
${page === 'admin' ? '' : `<button class="inb" data-act="install" hidden>${icon('phone')}ضع الديوان على شاشتك</button><p class="guests" id="guests">${icon('cup')}<span>ضيوف الديوان: <b></b></span></p>`}
<p class="copy">النصوص محفوظة الحقوق للشاعر.${C.install}</p></footer>
<nav class="dock" aria-label="التنقل السريع">${[nav[0], nav[1], nav[2], ['maktabati/', 'المفضلة', 'heart']].map(([p, t, i]) => `<a href="${B}${p}"${cur(p)}>${icon(i)}<span>${t}</span></a>`).join('')}<button data-act="more" aria-haspopup="dialog">${icon('more')}<span>المزيد</span></button></nav>
<dialog class="sheet" id="more" aria-label="المزيد"><div class="links">${[...(cls.includes('reading') ? [nav[0], nav[1], nav[2]] : []), ...nav.slice(3)].map(([p, t, i]) => `<a href="${B}${p}">${icon(i)}${t}</a>`).join('')}<button data-act="theme">${icon('moon')}تبديل الوضع الليلي</button><button data-act="install" hidden>${icon('phone')}تثبيت على الشاشة الرئيسية</button></div><button class="close" data-act="close">إغلاق</button></dialog>
<div id="toast" role="status" aria-live="polite"></div>
</body></html>`;
}

/** شطر مع كلمات الحواشي. النص لا يُمس، وتُلف الكلمة السابقة لموضع الحاشية فقط */
export function hemi(p, vi, h) {
  const t = p.verses[vi][h ? 'a' : 's'], ns = p.notes.filter(n => n.v === vi && n.h === h).sort((a, b) => a.at - b.at);
  let out = '', pos = 0;
  for (const n of ns) {
    const st = Math.max(t.lastIndexOf(' ', n.at - 1) + 1, pos), k = p.notes.indexOf(n) + 1;
    out += esc(t.slice(pos, st)) + `<button class="fn" data-n="${k}" aria-label="${esc(stripMarks(t.slice(st, n.at)))}، حاشية ${num(k)}">${esc(t.slice(st, n.at))}</button>`; pos = n.at;
  }
  return out + esc(t.slice(pos));
}
export const verseHTML = v => `<span>${esc(v.s)}</span><span>${esc(v.a)}</span>`;

export function poemPage(C, p, prev, next) {
  const { B, url } = C, bab = C.d.babs[p.bab - 1], n = p.verses.length;
  const first = `${stripMarks(p.verses[0].s)} … ${stripMarks(p.verses[0].a)}`;
  const studies = (C.site.studies || []).filter(x => x.poem === p.id);
  const body = `<header class="banner qh">${art(C, 'bab-' + p.bab, '100vw', true)}<div><a class="bab" href="${B}bab/${BABS[p.bab].slug}/">${icon('bab-' + p.bab)}${bab.title}</a><h1>${esc(p.title)}</h1>
${p.dedication ? `<p class="ded">${esc(p.dedication)}</p>` : ''}
<p class="facts"><a href="${B}diwan/?meter=${encodeURIComponent(p.meter)}">${p.meter}</a><a href="${B}diwan/?rawi=${encodeURIComponent(p.rawi.letter)}">${rawiText(p)}</a><span>${nVerses(n)}</span>${p.date ? `<span>${esc(p.date)}</span>` : ''}</p>
<p class="by">${C.d.poet}</p></div></header>
<article class="qasida" data-id="${p.id}" aria-label="${esc(plain(p))}"><div class="thread" aria-hidden="true"><i></i></div>
<div class="rail"><div class="bar" role="toolbar" aria-label="أدوات القراءة">
<button data-act="settings">${icon('type')}<span>الخط</span></button>
<button data-act="fav" aria-pressed="false">${icon('heart')}<span>المفضلة</span></button>
${p.audio ? `<button data-act="listen">${icon('listen')}<span>استماع</span></button>` : ''}
<button data-act="share">${icon('share')}<span>مشاركة</span></button>
<button data-act="scan" aria-pressed="false">${icon('lab')}<span>التقطيع</span></button>
<button data-act="immerse">${icon('full')}<span>غامرة</span></button></div></div>
${p.audio ? `<button class="play" data-act="listen">${icon('mic')}اسمعها من شاعرها</button>` : ''}<div class="poem-wrap"><div class="poem" id="poem">${p.verses.map((v, i) => `${v.break ? '<div class="fasl" aria-hidden="true"></div>' : ''}<div class="bayt" id="b${i + 1}" data-v="${i}"><button class="vn" aria-pressed="false" aria-label="اختيار البيت ${num(i + 1)}">${num(i + 1)}</button><p class="txt"><span class="sh">${hemi(p, i, 0)}</span><!--/sh--> <span class="sh aj">${hemi(p, i, 1)}</span><!--/sh--></p></div>`).join('\n')}</div></div>
<div class="selbar" role="toolbar" aria-label="أدوات الأبيات المختارة" hidden><b></b><button data-act="v-copy">${icon('copy')}<span>نسخ</span></button><button data-act="v-save">${icon('bookmark')}<span>حفظ</span></button><button data-act="v-card">${icon('image')}<span>بطاقة</span></button><button data-act="v-link">${icon('link')}<span>رابط</span></button><button data-act="v-note">${icon('note')}<span>ملاحظة</span></button><button data-act="v-clear" aria-label="إلغاء الاختيار">${icon('x')}</button></div>
</article>
<section class="after">
${p.story ? `<div class="wide" id="qissa"><h2>${icon('story')}القصة وراء القصيدة</h2>${esc(p.story).split(/\n+/).map(x => `<p>${x}</p>`).join('')}</div>` : ''}${p.notes.length ? `<div><h2>معاني الألفاظ</h2><dl class="notes">${p.notes.map((x, i) => `<div id="n${i + 1}"><dt>${esc(x.word)}</dt><dd>${esc(x.text)}</dd></div>`).join('')}</dl><p class="src">الحواشي من الديوان نفسه.</p></div>` : ''}
<div><h2>قراءة في القصيدة</h2>
<p class="auto">${p.analysis?.approved ? 'تصنيف اعتمده الشاعر.' : 'تصنيف تحليلي لم يعتمده الشاعر بعد.'}</p>
<dl class="facts2"><div><dt>الموضوع</dt><dd>${(p.analysis?.themes || []).map(t => `<a href="${B}diwan/?theme=${encodeURIComponent(t)}">${t}</a>`).join('، ')}</dd></div>
<div><dt>الحال</dt><dd>${(p.analysis?.moods || []).map(m => `<a href="${B}iktashif/?hal=${m}">${MOODS[m]}</a>`).join('، ')}</dd></div>
<div><dt>كلمات مفتاحية</dt><dd>${(p.analysis?.keywords || []).map(k => `<a href="${B}bahth/?q=${encodeURIComponent(k)}">${esc(k)}</a>`).join('، ')}</dd></div>
<div><dt>البحر</dt><dd>${p.meter}، مثبت في الديوان. ${p.scan.ok === p.scan.total ? 'وافقه التقطيع الآلي في الأشطر كلها.' : `وافقه التقطيع الآلي في ${num(p.scan.ok)} من ${num(p.scan.total)} شطرًا.`}</dd></div><div><dt>القافية</dt><dd>${rawiText(p)}، ${p.rhyme}${p.qafiya ? `، ولقبها ${p.qafiya}` : ''}</dd></div></dl>
${p.explain ? `<h3>شرح القصيدة</h3><p>${esc(p.explain).replace(/\n+/g, '</p><p>')}</p>` : ''}
<p><a class="more" href="${B}mukhtabar/?p=${p.id}">افتح القصيدة في مختبر الشعر</a></p></div>${studies.length ? `<div class="wide"><h2>${icon('study')}دراسات عن القصيدة</h2>${studies.map(x => `<p><a class="more" href="${B}dirasat/">${esc(x.title)}</a><br>${esc(x.author)}</p>`).join('')}</div>` : ''}</section>
<nav class="pn" aria-label="القصائد المجاورة">${prev ? `<a rel="prev" href="${B}qasida/${prev.id}/">${art(C, 'bab-' + prev.bab, '50vw')}<small>السابقة</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a rel="next" href="${B}qasida/${next.id}/">${art(C, 'bab-' + next.bab, '50vw')}<small>التالية</small>${esc(next.title)}</a>` : '<span></span>'}</nav>
<dialog class="sheet" id="settings" aria-label="إعدادات القراءة"></dialog><dialog class="sheet" id="share" aria-label="مشاركة القصيدة"></dialog><dialog class="sheet" id="note" aria-label="حاشية"></dialog>`;
  return page(C, { path: `qasida/${p.id}/`, title: plain(p), desc: `قصيدة «${plain(p)}» للشاعر ${C.d.poet}، من ديوان رحلة روح. ${p.meter}، ${nVerses(n)}. ${first}`.slice(0, 230), page: 'poem', cls: 'reading art', bab: p.bab, ogImage: p.og, body,
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [['رحلة روح', ''], [stripMarks(bab.title), `bab/${BABS[p.bab].slug}/`], [plain(p), `qasida/${p.id}/`]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url + u })) }, { '@type': 'CreativeWork', genre: 'شعر عربي', name: plain(p), inLanguage: 'ar', url: `${url}qasida/${p.id}/`, position: p.order, author: { '@type': 'Person', name: C.d.poet, url: C.site.official }, isPartOf: { '@type': 'Book', name: 'رحلة روح', url }, keywords: (p.analysis?.keywords || []).join('، '), image: `${url}${p.og || 'og/default.jpg'}`, text: p.verses.map(v => `${v.s} … ${v.a}`).join('\n') }] } });
}

const S = { // أقسام الصفحة الرئيسة؛ ترتيبها في content/site.json ويُعدَّل من لوحة التحكم
  today: C => `<section class="today" id="today" data-fixed="${C.site.poemOfDay || ''}" data-hero="${C.site.heroVerse.poem}"><h2>قصيدة اليوم</h2><div class="slot"><noscript><a class="more" href="${C.B}diwan/">افتح فهرس الديوان</a></noscript></div></section>`,
  journey: C => `<section class="theatre"><h2>ستة أبواب في رحلة واحدة</h2><ol>${C.d.babs.map(b => `<li class="bb${b.n === 1 ? ' on' : ''}" style="--bab:${BABS[b.n].dark}">${art(C, 'bab-' + b.n)}<div class="cap"><h3><a href="${C.B}bab/${BABS[b.n].slug}/">${icon('bab-' + b.n)}${esc(b.title)}</a></h3><div class="det"><p class="about">${esc(b.about)}</p><ul>${C.P.filter(p => p.bab === b.n).map(p => `<li><a href="${C.B}qasida/${p.id}/">${esc(p.title)}</a></li>`).join('')}</ul></div></div></li>`).join('')}</ol></section>`,
  moods: C => `<section class="moods"><h2>أيّ حال تقرأ بها اليوم؟</h2><p>${Object.entries(MOODS).map(([k, t]) => `<a href="${C.B}iktashif/?hal=${k}">${t}</a>`).join('<i></i>')}</p></section>`,
  featured: C => `<section class="feat"><h2>${C.site.featuredByPoet ? 'مختارات الشاعر' : 'من الديوان'}</h2>${C.site.featured.map(id => C.P.find(p => p.id === id)).filter(Boolean).map(p => `<a href="${C.B}qasida/${p.id}/" data-id="${p.id}" style="${acc(p.bab)}">${art(C, 'bab-' + p.bab, '14rem')}<h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[p.excerpt || 0])}</p></a>`).join('')}</section>`,
  numbers: C => `<section class="nums"><p>${nPoems(C.P.length)}، و${nVerses(C.st.verses)}، على ${count(C.st.meters.length, ['بحر واحد','بحرين','أوزان','وزنًا','وزن'])}، و${count(C.st.rawis.length, ['روي واحد','رويّين','حروف رويّ','حرف رويّ','حرف رويّ'])}.</p><a class="more" href="${C.B}arqam/">الديوان بالأرقام</a></section>`,
  latest: C => { const L = C.P.filter(p => p.publishAt).sort((a, b) => b.publishAt.localeCompare(a.publishAt)).slice(0, 3); return L.length ? `<section class="feat"><h2>أحدث القصائد</h2>${L.map(p => `<a href="${C.B}qasida/${p.id}/" style="${acc(p.bab)}">${art(C, 'bab-' + p.bab, '14rem')}<h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[p.excerpt || 0])}</p></a>`).join('')}</section>` : ''; },
  videos: C => C.site.videos.length ? `<section class="vids"><h2>أمسيات ولقاءات</h2><ul>${C.site.videos.map(v => `<li><a href="${esc(v.url)}" rel="noopener">${icon('play')}${esc(v.title)}</a></li>`).join('')}</ul></section>` : '',
  gallery: C => C.site.gallery.length ? `<section class="gal"><h2>معرض الصور</h2><div>${C.site.gallery.map(g => `<figure><img loading="lazy" src="${C.B}media/${esc(g.file)}" alt="${esc(g.alt)}"><figcaption>${esc(g.alt)}</figcaption></figure>`).join('')}</div></section>` : '',
  poet: C => { const p = C.P.find(p => p.id === 'sifr-algharib'); return p ? `<section class="poetq"><blockquote class="v">${verseHTML(p.verses[1])}</blockquote><a class="more" href="${C.B}shair/">رحلة الشاعر كما رواها شعره</a></section>` : ''; },
};
export function home(C) {
  const hp = C.P.find(p => p.id === C.site.heroVerse.poem) || C.P[0], hv = hp.verses[C.site.heroVerse.v] || hp.verses[0];
  const rec = C.P.find(p => p.audio);
  return page(C, { path: '', desc: `ديوان «رحلة روح» كاملًا: ${nPoems(C.P.length)} في ستة أبواب، مع بحث في الأبيات وتقطيع عروضي وبطاقات للمشاركة وقراءة دون اتصال.`, page: 'home', cls: 'home art',
    head: `<link rel="preload" as="image" href="${C.B}art/hero-tall.webp" media="(max-width:759px)"><link rel="preload" as="image" href="${C.B}art/hero-1600.webp" media="(min-width:760px) and (max-width:1700px)"><link rel="preload" as="image" href="${C.B}art/hero-2400.webp" media="(min-width:1701px)">`,
    body: `<section class="hero"><picture><source media="(max-width:759px)" srcset="${C.B}art/hero-tall.webp"><source media="(min-width:1701px)" srcset="${C.B}art/hero-2400.webp"><img src="${C.B}art/hero-1600.webp" width="1600" height="1000" alt="" fetchpriority="high"></picture><div class="mist" aria-hidden="true"></div><div class="hc"><h1>${wordmark('title', 'رحلة روح')}</h1><p class="en" lang="en">Journey of a Soul</p><p class="poet">${mark}<a href="${C.B}shair/">${C.d.poet}</a></p>
<a class="hv v" href="${C.B}qasida/${hp.id}/">${verseHTML(hv)}</a>
<div class="cta"><a class="btn" href="${C.B}diwan/">تصفّح الديوان</a><button class="btn ghost" data-act="random">${icon('shuffle')}فاجئني بقصيدة</button>${rec ? `<a class="btn ghost" href="${C.B}qasida/${rec.id}/?listen=1">${icon('listen')}استمع</a>` : ''}</div></div></section>
${C.site.home.map(k => S[k]?.(C) || '').join('\n')}`,
    ld: { '@context': 'https://schema.org', '@type': 'Book', name: 'رحلة روح', alternateName: 'Journey of a Soul', genre: 'شعر عربي', inLanguage: 'ar', url: C.url, author: { '@type': 'Person', name: C.d.poet, url: C.site.official } } });
}
export const HOME_SECTIONS = { today: 'قصيدة اليوم', journey: 'أبواب الديوان', moods: 'الأحوال', featured: 'المختارات', numbers: 'الأرقام', latest: 'أحدث القصائد', videos: 'الأمسيات واللقاءات', gallery: 'معرض الصور', poet: 'الشاعر' };

const opts = (a, f = x => x) => a.map(x => `<option value="${esc(x)}">${esc(f(x))}</option>`).join('');
export const library = C => page(C, { path: 'diwan/', title: 'الديوان', page: 'library', desc: `فهرس قصائد ديوان رحلة روح: ${nPoems(C.P.length)} مرتبة على الأبواب، مع التصفية بالبحر والروي والموضوع والحال.`,
  body: `<header class="ph"><h1>الديوان</h1><p>${nPoems(C.P.length)} في ستة أبواب، بترتيب الديوان.</p></header>
<form class="filters" id="filters" aria-label="تصفية القصائد"><input type="search" name="q" placeholder="عنوان أو كلمة" aria-label="عنوان أو كلمة">
<select name="theme" aria-label="الموضوع"><option value="">كل الموضوعات</option>${opts(C.st.themes.map(x => x[0]))}</select>
<select name="mood" aria-label="الحال"><option value="">كل الأحوال</option>${Object.entries(MOODS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
<select name="meter" aria-label="البحر"><option value="">كل البحور</option>${opts(C.st.meters.map(x => x[0]))}</select>
<select name="rawi" aria-label="حرف الروي"><option value="">كل حروف الروي</option>${opts(C.st.rawis.map(x => x[0]), x => LETTER[x])}</select>
<select name="mode" aria-label="حركة القافية"><option value="">كل القوافي</option>${opts([...new Set(C.P.map(p => p.rawi.mode))], x => 'قافية ' + x)}</select>
<select name="sort" aria-label="الترتيب"><option value="">ترتيب الديوان</option><option value="title">العنوان</option><option value="long">الأطول أولًا</option><option value="short">الأقصر أولًا</option><option value="read">الأكثر قراءة عندك</option></select>
<label class="ck"><input type="checkbox" name="fav" value="1">المفضلة فقط</label>
<span class="vw" role="group" aria-label="طريقة العرض"><button type="button" class="ib" data-view="list" aria-pressed="true" aria-label="عرض قائمة">${icon('list')}</button><button type="button" class="ib" data-view="grid" aria-pressed="false" aria-label="عرض شبكة">${icon('grid')}</button></span></form>
<p id="cnt" role="status"></p><div id="lib" class="lib">${C.d.babs.map(b => `<section id="bab-${b.n}" class="bs" style="${acc(b.n)}"><header><a href="${C.B}bab/${BABS[b.n].slug}/">${art(C, 'bab-' + b.n, '(min-width:900px) 17rem, 100vw')}<h2>${icon('bab-' + b.n)}${esc(b.title)}</h2></a><p>${esc(b.about)}</p></header><ol>${C.P.filter(p => p.bab === b.n).map(p => `<li data-id="${p.id}"><a href="${C.B}qasida/${p.id}/"><h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[0])}</p><small>${p.meter}، ${nVerses(p.verses.length)}</small></a></li>`).join('')}</ol></section>`).join('')}</div><p id="none" hidden>لا قصيدة تجمع هذه الشروط. <button class="lk" data-act="reset">امسح التصفية</button></p>` });

export const discover = C => page(C, { path: 'iktashif/', title: 'اكتشف قصيدة', page: 'discover', desc: 'اختر حالك الشعورية ليقترح عليك الديوان قصائد تناسبها.',
  body: `<header class="ph"><h1>اكتشف قصيدة</h1></header><section class="moods big"><p id="moods">${Object.entries(MOODS).map(([k, t]) => `<a href="?hal=${k}" data-m="${k}">${t}</a>`).join('<i></i>')}<i></i><a href="?hal=any" data-m="any">فاجئني بقصيدة</a></p>
<label class="ck" id="prec"><input type="checkbox" checked>اقتصر على القصائد التي يغلب عليها هذا الحال</label></section><section id="out" aria-live="polite"></section>
<section class="day" id="dayverse"><h2>بيت يناسب يومك</h2><div class="slot"></div></section><p class="auto pad">الترشيح مبني على تصنيف تحليلي لقصائد الديوان، والأبيات كلها من نص الشاعر.</p>` });
export const search = C => page(C, { path: 'bahth/', title: 'البحث في الديوان', page: 'search', desc: 'ابحث في أبيات ديوان رحلة روح بكلمة أو شطر أو حرف روي، بالتشكيل أو دونه.',
  body: `<header class="ph"><h1>البحث في الديوان</h1></header><form id="sf" class="sf" role="search"><input id="q" name="q" type="search" autocomplete="off" placeholder="اكتب كلمة أو شطرًا أو عنوانًا" aria-label="نص البحث" list="sug"><datalist id="sug"></datalist>
<div class="row"><select name="in" aria-label="نطاق البحث"><option value="">في الأبيات والعناوين</option><option value="t">في العناوين</option><option value="s">في الصدور</option><option value="a">في الأعجاز</option></select>
<select name="rawi" aria-label="حرف الروي"><option value="">كل حروف الروي</option>${opts(C.st.rawis.map(x => x[0]), x => LETTER[x])}</select>
<label class="ck"><input type="checkbox" name="exact" value="1">طابق التشكيل</label></div></form><p id="cnt" role="status"></p><ol id="res" class="res"></ol>` });
export const lab = C => page(C, { path: 'mukhtabar/', title: 'مختبر الشعر العربي', page: 'lab', desc: 'تقطيع عروضي لقصائد الديوان، ومعجمها الشعري، ومقارنة بين قصيدتين، وأداة لتقطيع أي شطر تكتبه.',
  body: `<header class="ph"><h1>مختبر الشعر العربي</h1><p>التقطيع هنا آلي. يبحث المحرك عن قراءة توافق البحر، وحيث يغيب التشكيل يختار أرجح القراءات، فقد يخطئ في تسمية زحاف وإن صحّ الوزن. اضغط أي مصطلح لتقرأ شرحه ومصدره.</p></header>
<div class="tabs" role="tablist"><button role="tab" id="t1" aria-controls="p1" aria-selected="true">تقطيع قصيدة</button><button role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1">قارن قصيدتين</button><button role="tab" id="t3" aria-controls="p3" aria-selected="false" tabindex="-1">قطّع شطرًا</button></div>
<section role="tabpanel" id="p1" aria-labelledby="t1"><select id="lp" aria-label="القصيدة">${C.P.map(p => `<option value="${p.id}">${esc(plain(p))}</option>`).join('')}</select><div id="lo"></div></section>
<section role="tabpanel" id="p2" aria-labelledby="t2" hidden><div class="row"><select id="ca" aria-label="القصيدة الأولى">${C.P.map(p => `<option value="${p.id}">${esc(plain(p))}</option>`).join('')}</select><select id="cb" aria-label="القصيدة الثانية">${C.P.map((p, i) => `<option value="${p.id}"${i === 1 ? ' selected' : ''}>${esc(plain(p))}</option>`).join('')}</select></div><div id="co"></div></section>
<section role="tabpanel" id="p3" aria-labelledby="t3" hidden><label for="uv">اكتب شطرًا واحدًا، وكلما زاد تشكيله كانت النتيجة أدق.</label><input id="uv" value="قِفا نَبكِ مِن ذِكرى حَبيبٍ وَمَنزِلِ"><div id="uo" aria-live="polite"></div></section>` });

const bars = (rows, C, link) => { const m = Math.max(...rows.map(r => r[1])); return `<ul class="bars">${rows.map(([k, n, label, sub]) => `<li>${link ? `<a href="${C.B}${link(k)}">${esc(label || k)}</a>` : `<span>${esc(label || k)}</span>`}<i style="--w:${(n / m * 100).toFixed(1)}%"></i><b>${num(n)}</b>${sub ? `<small>${sub}</small>` : ''}</li>`).join('')}</ul>`; };
export const stats = C => { const s = C.st, by = [...C.P].sort((a, b) => b.verses.length - a.verses.length), one = p => [p.id, p.verses.length, plain(p)];
  return page(C, { path: 'arqam/', title: 'الديوان بالأرقام', page: 'stats', desc: 'إحصاءات ديوان رحلة روح محسوبة من نصه: الأبيات والكلمات والبحور وحروف الروي والمفردات المتكررة.',
  body: `<header class="ph"><h1>الديوان بالأرقام</h1><p>كل رقم محسوب من نص القصائد المنشورة.</p></header>
<dl class="big3"><div><dt>قصيدة</dt><dd>${num(C.P.length)}</dd></div><div><dt>${s.verses % 100 >= 3 && s.verses % 100 <= 10 ? 'أبيات' : 'بيتًا'}</dt><dd>${num(s.verses)}</dd></div><div><dt>كلمة</dt><dd>${num(s.words)}</dd></div><div><dt>حاشية لغوية</dt><dd>${num(s.notes)}</dd></div></dl>
<div class="charts"><section><h2>البحور</h2>${bars(s.meters.map(([k, n, v]) => [k, n, null, nVerses(v)]), C, k => `diwan/?meter=${encodeURIComponent(k)}`)}<p class="src">عدد القصائد، ثم مجموع أبياتها.</p></section>
<section><h2>حروف الروي</h2>${bars(s.rawis.map(([k, n]) => [k, n, LETTER[k]]), C, k => `diwan/?rawi=${encodeURIComponent(k)}`)}</section>
<section><h2>الموضوعات</h2>${bars(s.themes, C, k => `diwan/?theme=${encodeURIComponent(k)}`)}<p class="src">تصنيف تحليلي، وقد تدخل القصيدة في موضوعين.</p></section>
<section><h2>الكلمات الأكثر حضورًا</h2>${bars(s.top, C, k => `bahth/?q=${encodeURIComponent(k)}`)}<p class="src">تُجمع صور الكلمة بعد نزع التعريف وحروف الجر والعطف المتصلة، وتُستبعد الأدوات.</p></section>
<section><h2>أطول القصائد</h2>${bars(by.slice(0, 6).map(one), C, k => `qasida/${k}/`)}</section><section><h2>أقصر القصائد</h2>${bars(by.slice(-6).reverse().map(one), C, k => `qasida/${k}/`)}</section></div>` }); };

const STATIONS = [ // محطات مستخرجة من القصائد نفسها: العنوان، القصيدة، أرقام الأبيات
  ['الشغف الأول بالكتاب', 'sifr-algharib', [1, 9]], ['غربة في الموطن', 'sifr-algharib', [11, 12]], ['من الفلوجة إلى عمّان', 'min-alfalluja-ila-amman', [1, 2]],
  ['اللغات والأديان', 'min-alfalluja-ila-amman', [5, 6]], ['الذكاء الصناعي وأمن المعلومات', 'min-alfalluja-ila-amman', [7, 8]], ['مكابدة الشعر', 'mukabadat-alqarid', [18, 19]], ['ما يبقى', 'min-alfalluja-ila-amman', [15, 16]]];
export const poet = C => page(C, { path: 'shair/', title: 'رحلة الشاعر', page: 'poet', desc: `رحلة الشاعر ${C.d.poet} كما رواها في ديوان رحلة روح.`,
  body: `<header class="ph"><h1>${esc(C.d.poet)}</h1><p>${C.site.bio ? '' : 'محطات من سيرته كما رواها في شعره.'}</p></header>${C.site.portrait ? `<img class="portrait" src="${C.B}media/${esc(C.site.portrait)}" alt="صورة الشاعر">` : ''}
${C.site.bio ? `<section class="bio">${C.site.bio.split(/\n+/).map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
${C.site.milestones.length ? `<ol class="miles">${C.site.milestones.map(m => `<li><b>${esc(m.when)}</b><p>${esc(m.what)}</p></li>`).join('')}</ol>` : ''}
<ol class="stations">${STATIONS.map(([t, id, vs]) => { const p = C.P.find(x => x.id === id); return p ? `<li><h2>${t}</h2>${vs.filter(v => p.verses[v - 1]).map(v => `<p class="v">${verseHTML(p.verses[v - 1])}</p>`).join('')}<a class="more" href="${C.B}qasida/${id}/#b${vs[0]}">من «${esc(plain(p))}»</a></li>` : ''; }).join('')}</ol>
<p class="pad">للسيرة الأكاديمية والمؤلفات والبحوث: <a href="${C.site.official}" rel="me">الموقع الرسمي للشاعر</a>.</p>`,
  ld: { '@context': 'https://schema.org', '@type': 'Person', name: C.d.poet, url: C.site.official } });
export const me = C => page(C, { path: 'maktabati/', title: 'مكتبتي', page: 'me', noindex: true, desc: 'قصائدك وأبياتك المحفوظة وملاحظاتك.', body: `<header class="ph"><h1>مكتبتي</h1><p>كل ما هنا محفوظ في متصفحك على هذا الجهاز.</p></header><div id="me"></div>` });
export const studio = C => page(C, { path: 'bitaqa/', title: 'بطاقة شعرية', page: 'studio', noindex: true, desc: 'حوّل أبياتًا من الديوان إلى بطاقة للمشاركة.', body: `<header class="ph"><h1>بطاقة شعرية</h1></header><div class="studio"><div class="pv"><canvas id="cv" width="1080" height="1350" role="img" aria-label="معاينة البطاقة"></canvas></div><form id="st" class="stf"></form></div>` });
export const legal = (C, p) => page(C, { path: `${p.id}/`, title: p.title, desc: p.desc, body: `<header class="ph"><h1>${p.title}</h1><p>${p.desc}</p></header><div class="prose">${p.body.map(([h, t]) => `<h2>${h}</h2><p>${esc(t)}</p>`).join('')}</div>` });
export const contact = C => page(C, { path: 'ittisal/', title: 'الاتصال بالمؤلف', desc: 'التواصل مع الشاعر بشأن الديوان والإذن بالنشر.', body: `<header class="ph"><h1>الاتصال بالمؤلف</h1></header><div class="prose"><p>لطلب الإذن بالنشر أو التلحين أو الترجمة، أو للتنبيه على خطأ في نص منشور، راسل الشاعر من صفحة التواصل في موقعه الرسمي.</p><p><a class="btn" href="${C.site.official}">الموقع الرسمي للشاعر</a></p></div>` });
export const e404 = C => page(C, { path: '404.html', title: 'الصفحة غير موجودة', noindex: true, desc: 'الصفحة غير موجودة', body: `<div class="ph e4"><h1>هذا الدرب لا يصل إلى قصيدة</h1><p>الرابط غير صحيح أو نُقلت الصفحة.</p><a class="btn" href="${C.B}diwan/">فهرس الديوان</a></div>` });
export const admin = C => page(C, { path: 'admin/', title: 'لوحة تحكم الشاعر', page: 'admin', cls: 'adm', noindex: true, desc: 'لوحة التحكم', csp: "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'none'", body: `<div id="adm"></div>` });

export const babPage = (C, b) => { const L = C.P.filter(p => p.bab === b.n), n = L.reduce((x, p) => x + p.verses.length, 0), prev = C.d.babs[b.n - 2], next = C.d.babs[b.n], go = (x, k, t) => x ? `<a rel="${k}" href="${C.B}bab/${BABS[x.n].slug}/">${art(C, 'bab-' + x.n, '50vw')}<small>${t}</small>${esc(x.title)}</a>` : '<span></span>';
  return page(C, { path: `bab/${BABS[b.n].slug}/`, title: stripMarks(b.title), page: 'bab', cls: 'art', bab: b.n, ogImage: `og/bab-${b.n}.jpg`, desc: `باب «${stripMarks(b.title)}» من ديوان رحلة روح، ${stripMarks(b.about)}: ${nPoems(L.length)}، ${nVerses(n)}.`,
  body: `<header class="banner">${art(C, 'bab-' + b.n, '100vw', true)}<div>${icon('bab-' + b.n, 'bi')}<h1>${esc(b.title)}</h1><p>${esc(b.about)}. ${nPoems(L.length)}، ${nVerses(n)}.</p></div></header><div class="lib"><section class="bs" style="grid-template-columns:1fr"><ol>${L.map(p => `<li><a href="${C.B}qasida/${p.id}/"><h2>${esc(p.title)}</h2><p class="v">${verseHTML(p.verses[p.excerpt || 0])}</p><small>${p.meter}، ${nVerses(p.verses.length)}</small></a></li>`).join('')}</ol></section></div><nav class="pn" aria-label="الأبواب المجاورة">${go(prev, 'prev', 'الباب السابق')}${go(next, 'next', 'الباب التالي')}</nav>`,
  ld: { '@context': 'https://schema.org', '@type': 'Collection', name: stripMarks(b.title), url: `${C.url}bab/${BABS[b.n].slug}/`, inLanguage: 'ar', isPartOf: { '@type': 'Book', name: 'رحلة روح', url: C.url }, hasPart: L.map(p => ({ '@type': 'CreativeWork', name: plain(p), url: `${C.url}qasida/${p.id}/` })) } }); };
export const ask = C => page(C, { path: 'isal/', title: 'اسأل الديوان', page: 'ask', desc: 'اسأل عن معنى كلمة أو موضوع أو حال، ويجيبك الديوان بأبياته وحواشيه وحدها.',
  body: `<header class="ph"><h1>اسأل الديوان</h1><p>يجيبك من أبيات الشاعر وحواشي الديوان وحدها، مع موضع كل بيت. لا يؤلّف كلامًا ولا يفسّر نيابة عن الشاعر.</p></header><form id="af" class="askf"><div class="askb">${icon('ask')}<input id="aq" name="q" autocomplete="off" enterkeyhint="search" placeholder="ماذا قال عن الوطن؟" aria-label="سؤالك"><button class="btn">اسأل</button></div><div class="sugg" role="group" aria-label="أسئلة مقترحة">${['ماذا قال عن الصبر؟', 'ما معنى القريض؟', 'أبيات عن العراق', 'قصائد على الوافر', 'قصيدة في رمضان'].map(x => `<button type="button">${x}</button>`).join('')}</div></form><div class="ans" id="aa" aria-live="polite"></div><ol class="res" id="ar"></ol>` });
export const memory = C => { const own = C.site.memory || [], im = (n, a) => /^bab-\d$/.test(n) ? art(C, n, '(min-width:900px) 50vw, 100vw') : `<img loading="lazy" src="${C.B}media/${esc(n)}" alt="${esc(a)}">`;
  const li = m => { const p = C.P.find(x => x.id === m.poem); return `<li>${im(m.image || 'bab-' + (p?.bab || 1), m.title)}<div>${m.when ? `<time>${esc(m.when)}</time>` : ''}<h2>${esc(m.title)}</h2>${esc(m.text).split(/\n+/).map(x => `<p>${x}</p>`).join('')}${p ? (m.verses || []).filter(v => p.verses[v - 1]).map(v => `<p class="v">${verseHTML(p.verses[v - 1])}</p>`).join('') + `<a class="more" href="${C.B}qasida/${p.id}/${m.verses?.[0] ? '#b' + m.verses[0] : ''}">من «${esc(plain(p))}»</a>` : ''}</div></li>`; };
  return page(C, { path: 'dhakira/', title: 'الذاكرة الشعرية', page: 'memory', desc: 'لقاءات ووداع ومواسم حفظتها قصائد ديوان رحلة روح.', body: `<header class="ph"><h1>الذاكرة الشعرية</h1><p>لقاءات ووداع ومواسم حفظتها القصائد، بما ورد في نصها وإهداءاتها.</p></header><ol class="mem">${[...own, ...C.memory].map(li).join('')}</ol>` }); };
export const studiesPage = C => page(C, { path: 'dirasat/', title: 'الدراسات النقدية', noindex: !C.site.studies?.length, desc: 'دراسات وقراءات نقدية في ديوان رحلة روح.', body: `<header class="ph"><h1>الدراسات النقدية</h1><p>${C.site.studies?.length ? 'قراءات كتبها نقاد وباحثون في الديوان.' : 'لم تُنشر دراسة بعد.'}</p></header><ol class="studies">${(C.site.studies || []).map(x => { const p = C.P.find(q => q.id === x.poem); return `<li><h2>${esc(x.title)}</h2><p>${esc(x.author)}${x.source ? `، ${esc(x.source)}` : ''}</p>${esc(x.text || '').split(/\n+/).filter(Boolean).map(t => `<p>${t}</p>`).join('')}${p ? `<a class="more" href="${C.B}qasida/${p.id}/">عن «${esc(plain(p))}»</a> ` : ''}${x.url ? `<a class="more" href="${esc(x.url)}" rel="noopener">الدراسة كاملة</a>` : ''}</li>`; }).join('')}</ol>` });
export const listen = C => { const L = C.P.filter(p => p.audio); return page(C, { path: 'asma/', title: 'اسمعها من شاعرها', noindex: !L.length, desc: 'قصائد ديوان رحلة روح بصوت الشاعر.', body: `<header class="ph"><h1>اسمعها من شاعرها</h1><p>${L.length ? 'القصائد المسجلة بصوت الشاعر.' : 'لم يُرفع تسجيل بعد.'}</p></header><section class="feat">${L.map(p => `<a href="${C.B}qasida/${p.id}/?listen=1" style="${acc(p.bab)}">${art(C, 'bab-' + p.bab, '14rem')}<h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[0])}</p></a>`).join('')}</section>` }); };
