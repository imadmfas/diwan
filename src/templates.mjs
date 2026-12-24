import { esc, num, nVerses, nPoems, stripMarks, count } from './lib/arabic.mjs';
import icons from './lib/icons.json' with { type: 'json' };
import { LETTER } from './client/letters.mjs';
import wm from './lib/wordmark.json' with { type: 'json' };
export const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
export const mark = `<svg class="mark" viewBox="30 60 420 350" aria-hidden="true"><path fill="currentColor" d="${wm.ra}"/><path class="nuqta" d="${wm.dot}"/></svg>`;
export const wordmark = (cls, label) => `<svg class="${cls}" viewBox="0 -205 ${wm.w} 300" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path fill="currentColor" d="${wm.d}"/></svg>`;
export const MOODS = { longing: 'أشتاق', love: 'أحب', reflect: 'أتأمل', sad: 'أحزن', hope: 'أبحث عن الأمل', wisdom: 'أبحث عن الحكمة', past: 'أستذكر الماضي' };
const plain = p => stripMarks(p.title);
export const rawiText = p => `روي ${LETTER[p.rawi.letter] || p.rawi.letter} ${p.rawi.mode}`;

export function page(C, { path, title, desc, body, page = '', head = '', cls = '', ogImage, ld, noindex, csp }) {
  const { B, url } = C, full = title ? `${title} | ديوان رحلة روح` : 'رحلة روح، ديوان شعر للبروفيسور عماد محمد فرحان الدليمي';
  const cur = p => path === p ? ' aria-current="page"' : '';
  const nav = [['', 'الرئيسية', 'home'], ['diwan/', 'الديوان', 'diwan'], ['iktashif/', 'اكتشف', 'compass'], ['bahth/', 'البحث', 'search'], ['mukhtabar/', 'مختبر الشعر', 'lab'], ['arqam/', 'الديوان بالأرقام', 'stats'], ['shair/', 'الشاعر', 'poet'], ['maktabati/', 'مكتبتي', 'heart']];
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-base="${B}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp || "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' https:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'"}">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}${path}">`}
<meta property="og:type" content="${ogImage ? 'article' : 'website'}"><meta property="og:locale" content="ar_IQ"><meta property="og:site_name" content="رحلة روح">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}${path}">
<meta property="og:image" content="${url}${ogImage || 'og/default.jpg'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#102B29">
<link rel="manifest" href="${B}manifest.webmanifest"><link rel="icon" href="${B}brand/icon.svg" type="image/svg+xml"><link rel="icon" href="${B}icons/32.png" sizes="32x32"><link rel="apple-touch-icon" href="${B}icons/180.png">
<link rel="preload" href="${B}fonts/amiri-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${B}fonts/aref-ruqaa-arabic-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<script src="${B}theme.js"></script><link rel="stylesheet" href="${B}${C.css}">
<script type="module" src="${B}${C.js}"></script>${head}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${cls}" data-page="${page}">
<a class="skip" href="#main">إلى المحتوى</a>
<header class="top"><a class="brand" href="${B}" aria-label="رحلة روح، الصفحة الرئيسية">${mark}${wordmark('wm')}</a>
<nav class="main" aria-label="أقسام المنصة">${nav.slice(1, 7).map(([p, t]) => `<a href="${B}${p}"${cur(p)}>${t}</a>`).join('')}</nav>
<div class="tools"><a class="ib" href="${B}maktabati/" aria-label="مكتبتي">${icon('heart')}</a><button class="ib" data-act="theme" aria-label="تبديل الوضع الليلي">${icon('moon', 'on-day')}${icon('sun', 'on-night')}</button></div></header>
<main id="main">${body}</main>
<footer><div class="foot"><div>${wordmark('wm')}<p>ديوان شعر<br>${C.d.poet}</p></div>
<nav aria-label="روابط الموقع">${C.pages.map(p => `<a href="${B}${p.id}/">${p.title}</a>`).join('')}<a href="${B}ittisal/">الاتصال بالمؤلف</a></nav></div>
<p class="copy">النصوص محفوظة الحقوق للشاعر.${C.install}</p></footer>
<nav class="dock" aria-label="التنقل السريع">${[nav[0], nav[1], nav[2], ['maktabati/', 'المفضلة', 'heart']].map(([p, t, i]) => `<a href="${B}${p}"${cur(p)}>${icon(i)}<span>${t}</span></a>`).join('')}<button data-act="more" aria-haspopup="dialog">${icon('more')}<span>المزيد</span></button></nav>
<dialog class="sheet" id="more" aria-label="المزيد"><div class="links">${[nav[3], nav[4], nav[5], nav[6]].map(([p, t, i]) => `<a href="${B}${p}">${icon(i)}${t}</a>`).join('')}<button data-act="theme">${icon('moon')}تبديل الوضع الليلي</button><button data-act="install" hidden>${icon('download')}تثبيت التطبيق</button></div><button class="close" data-act="close">إغلاق</button></dialog>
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
  const body = `<article class="qasida" data-id="${p.id}">
<div class="thread" aria-hidden="true"><i></i></div>
<header class="qh"><a class="bab" href="${B}diwan/#bab-${bab.n}">${bab.title}</a><h1>${esc(p.title)}</h1>
${p.dedication ? `<p class="ded">${esc(p.dedication)}</p>` : ''}
<p class="facts"><a href="${B}diwan/?meter=${encodeURIComponent(p.meter)}">${p.meter}</a><a href="${B}diwan/?rawi=${encodeURIComponent(p.rawi.letter)}">${rawiText(p)}</a><span>${nVerses(n)}</span>${p.date ? `<span>${esc(p.date)}</span>` : ''}</p>
<p class="by">${C.d.poet}</p></header>
<div class="poem-wrap"><div class="poem" id="poem">${p.verses.map((v, i) => `${v.break ? '<div class="fasl" aria-hidden="true"></div>' : ''}<div class="bayt" id="b${i + 1}" data-v="${i}"><button class="vn" aria-pressed="false" aria-label="اختيار البيت ${num(i + 1)}">${num(i + 1)}</button><p class="txt"><span class="sh">${hemi(p, i, 0)}</span><!--/sh--> <span class="sh aj">${hemi(p, i, 1)}</span><!--/sh--></p></div>`).join('\n')}</div></div>
<div class="bar" role="toolbar" aria-label="أدوات القراءة">
<button data-act="settings">${icon('type')}<span>الخط</span></button>
<button data-act="fav" aria-pressed="false">${icon('heart')}<span>المفضلة</span></button>
${p.audio ? `<button data-act="listen">${icon('listen')}<span>استماع</span></button>` : ''}
<button data-act="share">${icon('share')}<span>مشاركة</span></button>
<button data-act="scan" aria-pressed="false">${icon('lab')}<span>التقطيع</span></button>
<button data-act="immerse">${icon('full')}<span>قراءة هادئة</span></button></div>
<div class="selbar" role="toolbar" aria-label="أدوات الأبيات المختارة" hidden><b></b><button data-act="v-copy">${icon('copy')}<span>نسخ</span></button><button data-act="v-save">${icon('bookmark')}<span>حفظ</span></button><button data-act="v-card">${icon('image')}<span>بطاقة</span></button><button data-act="v-link">${icon('link')}<span>رابط</span></button><button data-act="v-note">${icon('note')}<span>ملاحظة</span></button><button data-act="v-clear" aria-label="إلغاء الاختيار">${icon('x')}</button></div>
</article>
<section class="after">
${p.notes.length ? `<div><h2>معاني الألفاظ</h2><dl class="notes">${p.notes.map((x, i) => `<div id="n${i + 1}"><dt>${esc(x.word)}</dt><dd>${esc(x.text)}</dd></div>`).join('')}</dl><p class="src">الحواشي من الديوان نفسه.</p></div>` : ''}
<div><h2>قراءة في القصيدة</h2>
<p class="auto">${p.analysis?.approved ? 'تصنيف اعتمده الشاعر.' : 'تصنيف تحليلي لم يعتمده الشاعر بعد.'}</p>
<dl class="facts2"><div><dt>الموضوع</dt><dd>${(p.analysis?.themes || []).map(t => `<a href="${B}diwan/?theme=${encodeURIComponent(t)}">${t}</a>`).join('، ')}</dd></div>
<div><dt>الحال</dt><dd>${(p.analysis?.moods || []).map(m => `<a href="${B}iktashif/?hal=${m}">${MOODS[m]}</a>`).join('، ')}</dd></div>
<div><dt>كلمات مفتاحية</dt><dd>${(p.analysis?.keywords || []).map(k => `<a href="${B}bahth/?q=${encodeURIComponent(k)}">${esc(k)}</a>`).join('، ')}</dd></div>
<div><dt>البحر</dt><dd>${p.meter}، مثبت في الديوان. ${p.scan.ok === p.scan.total ? 'وافقه التقطيع الآلي في الأشطر كلها.' : `وافقه التقطيع الآلي في ${num(p.scan.ok)} من ${num(p.scan.total)} شطرًا.`}</dd></div></dl>
${p.explain ? `<h3>شرح القصيدة</h3><p>${esc(p.explain).replace(/\n+/g, '</p><p>')}</p>` : ''}
<p><a class="more" href="${B}mukhtabar/?p=${p.id}">افتح القصيدة في مختبر الشعر</a></p></div></section>
<nav class="pn" aria-label="القصائد المجاورة">${prev ? `<a rel="prev" href="${B}qasida/${prev.id}/"><small>السابقة</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a rel="next" href="${B}qasida/${next.id}/"><small>التالية</small>${esc(next.title)}</a>` : '<span></span>'}</nav>
<dialog class="sheet" id="settings" aria-label="إعدادات القراءة"></dialog><dialog class="sheet" id="share" aria-label="مشاركة القصيدة"></dialog><dialog class="sheet" id="note" aria-label="حاشية"></dialog>`;
  return page(C, { path: `qasida/${p.id}/`, title: plain(p), desc: `قصيدة «${plain(p)}» للشاعر ${C.d.poet}، من ديوان رحلة روح. ${p.meter}، ${nVerses(n)}. ${first}`.slice(0, 230), page: 'poem', cls: 'reading', ogImage: p.og, body,
    ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', genre: 'شعر عربي', name: plain(p), inLanguage: 'ar', url: `${url}qasida/${p.id}/`, position: p.order, author: { '@type': 'Person', name: C.d.poet, url: C.site.official }, isPartOf: { '@type': 'Book', name: 'رحلة روح', url }, keywords: (p.analysis?.keywords || []).join('، '), text: p.verses.map(v => `${v.s} … ${v.a}`).join('\n') } });
}

const S = { // أقسام الصفحة الرئيسة؛ ترتيبها في content/site.json ويُعدَّل من لوحة التحكم
  today: C => `<section class="today" id="today" data-fixed="${C.site.poemOfDay || ''}"><h2>قصيدة اليوم</h2><div class="slot"><a href="${C.B}qasida/${C.P[0].id}/"><h3>${esc(C.P[0].title)}</h3><p class="v">${verseHTML(C.P[0].verses[C.P[0].excerpt || 0])}</p></a></div></section>`,
  journey: C => `<section class="journey"><h2>ستة أبواب في رحلة واحدة</h2><svg class="path" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true"><path d="${C.ribbon}"/></svg><ol>${C.d.babs.map(b => `<li><a class="st" href="${C.B}diwan/#bab-${b.n}"><h3>${esc(b.title)}</h3></a><p>${esc(b.about)}</p><ul>${C.P.filter(p => p.bab === b.n).map(p => `<li><a href="${C.B}qasida/${p.id}/">${esc(p.title)}</a></li>`).join('')}</ul></li>`).join('')}</ol></section>`,
  moods: C => `<section class="moods"><h2>أيّ حال تقرأ بها اليوم؟</h2><p>${Object.entries(MOODS).map(([k, t]) => `<a href="${C.B}iktashif/?hal=${k}">${t}</a>`).join('<i></i>')}<i></i><a href="${C.B}iktashif/?hal=any">فاجئني بقصيدة</a></p></section>`,
  featured: C => `<section class="feat"><h2>${C.site.featuredByPoet ? 'مختارات الشاعر' : 'من الديوان'}</h2>${C.site.featured.map(id => C.P.find(p => p.id === id)).filter(Boolean).map(p => `<a href="${C.B}qasida/${p.id}/"><h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[p.excerpt || 0])}</p></a>`).join('')}</section>`,
  numbers: C => `<section class="nums"><p>${nPoems(C.P.length)}، و${nVerses(C.st.verses)}، على ${count(C.st.meters.length, ['بحر واحد','بحرين','أوزان','وزنًا','وزن'])}، و${count(C.st.rawis.length, ['روي واحد','رويّين','حروف رويّ','حرف رويّ','حرف رويّ'])}.</p><a class="more" href="${C.B}arqam/">الديوان بالأرقام</a></section>`,
  latest: C => { const L = C.P.filter(p => p.publishAt).sort((a, b) => b.publishAt.localeCompare(a.publishAt)).slice(0, 3); return L.length ? `<section class="feat"><h2>أحدث القصائد</h2>${L.map(p => `<a href="${C.B}qasida/${p.id}/"><h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[p.excerpt || 0])}</p></a>`).join('')}</section>` : ''; },
  videos: C => C.site.videos.length ? `<section class="vids"><h2>أمسيات ولقاءات</h2><ul>${C.site.videos.map(v => `<li><a href="${esc(v.url)}" rel="noopener">${icon('play')}${esc(v.title)}</a></li>`).join('')}</ul></section>` : '',
  gallery: C => C.site.gallery.length ? `<section class="gal"><h2>معرض الصور</h2><div>${C.site.gallery.map(g => `<figure><img loading="lazy" src="${C.B}media/${esc(g.file)}" alt="${esc(g.alt)}"><figcaption>${esc(g.alt)}</figcaption></figure>`).join('')}</div></section>` : '',
  poet: C => { const p = C.P.find(p => p.id === 'sifr-algharib'); return p ? `<section class="poetq"><blockquote class="v">${verseHTML(p.verses[1])}</blockquote><a class="more" href="${C.B}shair/">رحلة الشاعر كما رواها شعره</a></section>` : ''; },
};
export function home(C) {
  const hp = C.P.find(p => p.id === C.site.heroVerse.poem) || C.P[0], hv = hp.verses[C.site.heroVerse.v] || hp.verses[0];
  const rec = C.P.find(p => p.audio);
  return page(C, { path: '', desc: `ديوان «رحلة روح» كاملًا: ${nPoems(C.P.length)} في ستة أبواب، مع بحث في الأبيات وتقطيع عروضي وبطاقات للمشاركة وقراءة دون اتصال.`, page: 'home', cls: 'home',
    body: `<section class="hero"><canvas id="ink" aria-hidden="true"></canvas><div class="hc"><h1>${wordmark('title', 'رحلة روح')}</h1><p class="en" lang="en">Journey of a Soul</p><p class="poet">${C.d.poet}</p>
<a class="hv v" href="${C.B}qasida/${hp.id}/">${verseHTML(hv)}</a>
<div class="cta"><a class="btn" href="${C.B}diwan/">تصفّح الديوان</a><button class="btn ghost" data-act="random">${icon('shuffle')}افتح قصيدة</button>${rec ? `<a class="btn ghost" href="${C.B}qasida/${rec.id}/?listen=1">${icon('listen')}استمع</a>` : ''}</div></div></section>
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
<p id="cnt" role="status"></p><div id="lib" class="lib">${C.d.babs.map(b => `<section id="bab-${b.n}" class="bs"><header><h2>${esc(b.title)}</h2><p>${esc(b.about)}</p></header><ol>${C.P.filter(p => p.bab === b.n).map(p => `<li data-id="${p.id}"><a href="${C.B}qasida/${p.id}/"><h3>${esc(p.title)}</h3><p class="v">${verseHTML(p.verses[0])}</p><small>${p.meter}، ${nVerses(p.verses.length)}</small></a></li>`).join('')}</ol></section>`).join('')}</div><p id="none" hidden>لا قصيدة تجمع هذه الشروط. <button class="lk" data-act="reset">امسح التصفية</button></p>` });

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
  body: `<header class="ph"><h1>مختبر الشعر العربي</h1><p>التقطيع هنا آلي. يبحث المحرك عن قراءة توافق البحر، وما تعذّر عليه يُعرض موسومًا بالحاجة إلى مراجعة.</p></header>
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
export const studio = C => page(C, { path: 'bitaqa/', title: 'بطاقة شعرية', page: 'studio', noindex: true, desc: 'حوّل أبياتًا من الديوان إلى بطاقة للمشاركة.', body: `<header class="ph"><h1>بطاقة شعرية</h1></header><div class="studio"><div class="pv"><canvas id="cv" role="img" aria-label="معاينة البطاقة"></canvas></div><form id="st" class="stf"></form></div>` });
export const legal = (C, p) => page(C, { path: `${p.id}/`, title: p.title, desc: p.desc, body: `<header class="ph"><h1>${p.title}</h1><p>${p.desc}</p></header><div class="prose">${p.body.map(([h, t]) => `<h2>${h}</h2><p>${esc(t)}</p>`).join('')}</div>` });
export const contact = C => page(C, { path: 'ittisal/', title: 'الاتصال بالمؤلف', desc: 'التواصل مع الشاعر بشأن الديوان والإذن بالنشر.', body: `<header class="ph"><h1>الاتصال بالمؤلف</h1></header><div class="prose"><p>لطلب الإذن بالنشر أو التلحين أو الترجمة، أو للتنبيه على خطأ في نص منشور، راسل الشاعر من صفحة التواصل في موقعه الرسمي.</p><p><a class="btn" href="${C.site.official}">الموقع الرسمي للشاعر</a></p></div>` });
export const e404 = C => page(C, { path: '404.html', title: 'الصفحة غير موجودة', noindex: true, desc: 'الصفحة غير موجودة', body: `<div class="ph e4"><h1>هذا الدرب لا يصل إلى قصيدة</h1><p>الرابط غير صحيح أو نُقلت الصفحة.</p><a class="btn" href="${C.B}diwan/">فهرس الديوان</a></div>` });
export const admin = C => page(C, { path: 'admin/', title: 'لوحة تحكم الشاعر', page: 'admin', cls: 'adm', noindex: true, desc: 'لوحة التحكم', csp: "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'none'", body: `<div id="adm"></div>` });
