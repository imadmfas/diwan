import { $, $$, db, pUrl } from './core.mjs'; import { answer } from '../lib/ask.mjs'; import { esc, num, nVerses, nPoems } from '../lib/arabic.mjs';
export default async function () {
  const d = await db(), f = $('#af'), q = $('#aq'), A = $('#aa'), R = $('#ar');
  function run() {
    const t = q.value.trim(); if (!t) { A.innerHTML = R.innerHTML = ''; return; } history.replaceState(null, '', '?q=' + encodeURIComponent(t)); const r = answer(d, t); let h = '';
    if (r.note === 'count') { A.innerHTML = `<p>في الديوان ${r.kind === 'verses' ? nVerses(r.n) : nPoems(r.n)}.</p>`; R.innerHTML = ''; return; }
    if (r.note === 'compose') h += '<p>لا تنظم هذه الصفحة شعرًا ولا تنسب إلى الشاعر ما لم يقله. هذه أقرب أبياته إلى ما طلبت.</p>';
    if (r.glossary.length) h += `<dl>${r.glossary.map(({ p, x }) => `<dt>${esc(x.word)}</dt><dd>${esc(x.text)} <a class="more" href="${pUrl(p.id, x.v)}">موضعها في «${esc(p.plain)}»</a></dd>`).join('')}</dl><p class="src">من حواشي الديوان.</p>`;
    if (r.poems.length) h += `<p>قصائد توافق سؤالك: ${r.poems.map(p => `<a class="more" href="${pUrl(p.id)}">${esc(p.plain)}</a>`).join('، ')}.</p>`;
    if (r.verses.length) h += `<p>${r.total === r.verses.length ? `عدد الأبيات الموافقة: ${num(r.total)}.` : `أقرب ${num(r.verses.length)} بيتًا من ${num(r.total)}.`}${r.field ? ` شمل البحث ألفاظًا قريبة من «${r.field}».` : ''}</p>`;
    A.innerHTML = h || '<p>لا يوجد في الديوان ما يوافق هذا السؤال. اسأل بكلمة واحدة، مثل «الصبر» أو «العراق».</p>';
    R.innerHTML = r.verses.map(({ p, i }) => `<li><a href="${pUrl(p.id, i)}"><p class="v"><span>${esc(p.verses[i].s)}</span><span>${esc(p.verses[i].a)}</span></p><small>${esc(p.plain)}، البيت ${num(i + 1)}</small></a></li>`).join('');
  }
  f.onsubmit = e => { e.preventDefault(); run(); q.blur(); }; $$('.sugg button').forEach(b => b.onclick = () => { q.value = b.textContent; run(); }); const u = new URLSearchParams(location.search).get('q'); if (u) { q.value = u; run(); }
}
