import { $, $$, db } from './core.mjs'; import { esc, num, words, nVerses } from '../lib/arabic.mjs'; import { scan, detect } from '../lib/arud.mjs'; import { feetHTML } from './feet.mjs'; import { LETTER } from './letters.mjs';
const zihaf = f => f.map(x => x.name);
export default async function () {
  const tabs = $$('[role=tab]'); const show = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => { t.onclick = () => show(t); t.onkeydown = e => { const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (k) { const n = tabs[(i + k + tabs.length) % tabs.length]; show(n); n.focus(); } }; });
  const uv = $('#uv'), test = () => { const t = uv.value.trim(); if (!t) return $('#uo').innerHTML = ''; const m = detect(t); $('#uo').innerHTML = m.length ? m.map(k => `<h3>${k}</h3>${feetHTML(scan(t, k))}`).join('') + (m.length > 1 ? '<p class="auto">يحتمل الشطر أكثر من بحر. أضف التشكيل أو قارن بشطر آخر من القصيدة.</p>' : '') : '<p>لم يوافق الشطر بحرًا مما يعرفه المحرك. راجع التشكيل، وتأكد أنه شطر واحد.</p>'; }; uv.oninput = test; test();
  const d = await db(), lp = $('#lp'), q = new URLSearchParams(location.search).get('p'); if (d.by[q]) lp.value = q;
  const one = () => {
    const p = d.by[lp.value], forms = {}; let html = '', miss = 0;
    p.verses.forEach((v, i) => { const a = scan(v.s, p.meter), b = scan(v.a, p.meter); for (const f of [a, b]) f ? zihaf(f).forEach(n => forms[n] = (forms[n] || 0) + 1) : miss++; html += `<div class="sc"><p>${esc(v.s)}</p>${feetHTML(a)}<p>${esc(v.a)}</p>${feetHTML(b)}</div>`; });
    $('#lo').innerHTML = `<dl class="facts2"><div><dt>البحر</dt><dd>${p.meter}، مثبت في الديوان</dd></div><div><dt>الروي</dt><dd>${LETTER[p.rawi.letter]} ${p.rawi.mode}، في ${num(p.rawi.agree)} من ${num(p.rawi.total)}</dd></div><div><dt>صور التفعيلات</dt><dd>${Object.entries(forms).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${num(n)})`).join('، ')}</dd></div><div><dt>نتيجة الآلة</dt><dd>${miss ? `${num(miss)} من الأشطر يحتاج إلى مراجعة` : 'الأشطر كلها موافقة للبحر'}</dd></div></dl>${html}`;
  }; lp.onchange = one; one();
  const cmp = () => {
    const A = d.by[$('#ca').value], C = d.by[$('#cb').value], voc = p => new Set(p.verses.flatMap(v => words(v.s + ' ' + v.a)).map(w => w.replace(/^(وال|فال|بال|كال|ال|لل)(?=..)/, '')).filter(w => w.length > 3)), a = voc(A), c = voc(C), both = [...a].filter(w => c.has(w));
    const nw = p => p.verses.reduce((n, v) => n + words(v.s + ' ' + v.a).length, 0), r = (h, f) => `<tr><th scope="row">${h}</th><td>${f(A)}</td><td>${f(C)}</td></tr>`;
    $('#co').innerHTML = `<table class="cmp"><thead><tr><td></td><th scope="col">${esc(A.plain)}</th><th scope="col">${esc(C.plain)}</th></tr></thead><tbody>${r('البحر', p => p.meter)}${r('الروي', p => `${LETTER[p.rawi.letter]} ${p.rawi.mode}`)}${r('الطول', p => nVerses(p.verses.length))}${r('الكلمات', p => num(nw(p)))}${r('الموضوع', p => (p.analysis?.themes || []).join('، '))}${r('مطلع القصيدة', p => esc(p.verses[0].s))}</tbody></table><p>المفردات المشتركة (${num(both.length)}): ${both.slice(0, 40).map(esc).join('، ') || 'لا يوجد'}</p>`;
  }; $('#ca').onchange = $('#cb').onchange = cmp; cmp();
}
