import { $, $$, db, pUrl } from './core.mjs'; import { answer } from '../lib/ask.mjs'; import { esc, num, nVerses, nPoems, findRange } from '../lib/arabic.mjs';
const hl = (t, k) => { const r = k && findRange(t, k); return r ? esc(t.slice(0, r[0])) + '<mark>' + esc(t.slice(...r)) + '</mark>' + esc(t.slice(r[1])) : esc(t); };
export default async function () {
  const d = await db(), f = $('#af'), q = $('#aq'), A = $('#aa'), R = $('#ar');
  function run() {
    const t = q.value.trim(); if (!t) { A.innerHTML = R.innerHTML = ''; return; } history.replaceState(null, '', '?q=' + encodeURIComponent(t)); const r = answer(d, t); let h = '';
    if (r.note === 'count') { A.innerHTML = `<p class="say">في الديوان ${r.kind === 'verses' ? nVerses(r.n) : nPoems(r.n)}.</p>`; R.innerHTML = ''; return; }
    if (r.note === 'compose') h += '<p class="say">لا تنظم هذه الصفحة شعرًا ولا تنسب إلى الشاعر ما لم يقله. هذه أقرب أبياته إلى ما طلبت.</p>';
    if (r.glossary.length) h += `<section><h2>من حواشي الديوان</h2><dl class="gl">${r.glossary.map(({ p, x }) => `<div><dt>${esc(x.word)}</dt><dd>${esc(x.text)}</dd><dd class="at"><p class="v"><span>${hl(p.verses[x.v].s, x.h ? '' : x.word)}</span><span>${hl(p.verses[x.v].a, x.h ? x.word : '')}</span></p><a class="more" href="${pUrl(p.id, x.v)}">«${esc(p.plain)}»، البيت ${num(x.v + 1)}</a></dd></div>`).join('')}</dl></section>`;
    if (r.poems.length) h += `<section><h2>قصائد توافق سؤالك</h2><ul class="pl">${r.poems.map(p => `<li><a href="${pUrl(p.id)}"><b>${esc(p.plain)}</b><small>${p.meter}، ${nVerses(p.verses.length)}</small></a></li>`).join('')}</ul></section>`;
    if (r.verses.length) h += `<h2>أبيات من الديوان</h2><p class="src">${r.total === r.verses.length ? `عدد الأبيات الموافقة: ${num(r.total)}.` : `أقرب ${num(r.verses.length)} بيتًا من ${num(r.total)}.`}${r.field ? ` شمل البحث ألفاظًا قريبة من «${r.field}».` : ''}</p>`;
    A.innerHTML = h || '<p class="say">لا يوجد في الديوان ما يوافق هذا السؤال. اسأل بكلمة واحدة، مثل «الصبر» أو «العراق».</p>';
    R.innerHTML = r.verses.map(({ p, i, hit }) => { const N = p.notes.filter(n => n.v === i); return `<li><a href="${pUrl(p.id, i)}"><p class="v"><span>${hl(p.verses[i].s, hit)}</span><span>${hl(p.verses[i].a, hit)}</span></p><small>«${esc(p.plain)}»، البيت ${num(i + 1)}</small></a>${N.length ? `<dl class="fnl">${N.map(n => `<div><dt>${esc(n.word)}</dt><dd>${esc(n.text)}</dd></div>`).join('')}</dl>` : ''}</li>`; }).join('');
  }
  f.onsubmit = e => { e.preventDefault(); run(); q.blur(); }; $$('.sugg button').forEach(b => b.onclick = () => { q.value = b.textContent; run(); }); const u = new URLSearchParams(location.search).get('q'); if (u) { q.value = u; run(); }
}
