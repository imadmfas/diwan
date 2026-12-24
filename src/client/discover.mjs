import { $, $$, db, pUrl, today } from './core.mjs'; import { esc } from '../lib/arabic.mjs';
const card = (p, v) => `<a href="${pUrl(p.id, v)}"><h3>${esc(p.title)}</h3><p class="v"><span>${esc(p.verses[v].s)}</span><span>${esc(p.verses[v].a)}</span></p></a>`;
export default async function () {
  const d = await db(), ck = $('#prec input'); let m = new URLSearchParams(location.search).get('hal');
  const day = d.poems.flatMap(p => (p.analysis?.moods || []).some(x => ['hope', 'wisdom'].includes(x)) ? [p] : [])[today() % d.poems.filter(p => (p.analysis?.moods || []).some(x => ['hope', 'wisdom'].includes(x))).length] || d.poems[0], dv = day.excerpt || 0;
  $('#dayverse .slot').innerHTML = `<a href="${pUrl(day.id, dv)}"><p class="v"><span>${esc(day.verses[dv].s)}</span><span>${esc(day.verses[dv].a)}</span></p><small>${esc(day.plain)}</small></a>`;
  function run() {
    $$('#moods a').forEach(a => a.toggleAttribute('aria-current', a.dataset.m === m)); $('#prec').hidden = m === 'any'; if (!m) return;
    if (m === 'any') { const p = d.poems[Math.floor(Math.random() * d.poems.length)]; $('#out').innerHTML = card(p, p.excerpt || 0); return; }
    const L = d.poems.map(p => [p, (p.analysis?.moods || []).indexOf(m)]).filter(([, i]) => ck.checked ? i === 0 : i >= 0).sort((a, b) => a[1] - b[1]);
    $('#out').innerHTML = L.length ? L.map(([p]) => card(p, p.excerpt || 0)).join('') : '<p>لا قصيدة يغلب عليها هذا الحال وحده. أزل علامة الاقتصار لتظهر القصائد التي يحضر فيها.</p>';
  }
  $('#moods').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); m = a.dataset.m; history.replaceState(null, '', '?hal=' + m); run(); $('#out').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); };
  ck.onchange = run; run();
}
