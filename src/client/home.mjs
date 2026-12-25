import { $, $$, B, db, pUrl, today, S } from './core.mjs'; import { esc } from '../lib/arabic.mjs'; import icons from '../lib/icons.json'; import { BABS } from '../lib/babs.mjs';
/** قصيدة اليوم: دورة على القصائد كلها عدا قصيدة الافتتاح، فلا يتكرر بيتها في الصفحة */
export const pickToday = (poems, day, hero, fixed) => { const L = poems.filter(p => p.id !== hero); return poems.find(p => p.id === fixed) || L[day % L.length]; };
export default async function () {
  // مسرح الأبواب: المرور أو التركيز يبدّل اللوحة
  const bb = $$('.bb'), on = x => bb.forEach(y => y.classList.toggle('on', y === x)); bb.forEach(x => { x.addEventListener('pointerenter', e => e.pointerType === 'mouse' && e.target === x && on(x)); $('h3', x).addEventListener('pointerenter', () => on(x)); x.addEventListener('focusin', () => on(x)); });
  const t = $('#today'); if (!t) return;
  const d = await db(), hero = t.dataset.hero, p = pickToday(d.poems, today(), hero, t.dataset.fixed), n = p.excerpt || 0, v = p.verses[p.id === hero ? Math.min(n + 1, p.verses.length - 1) : n], b = d.babs[p.bab - 1], A = BABS[p.bab];
  t.style.cssText = `--acc-l:${A.light};--acc-d:${A.dark}`;
  $('.slot', t).innerHTML = `<a href="${pUrl(p.id)}"><img src="${B}art/bab-${p.bab}-800.webp" srcset="${B}art/bab-${p.bab}-800.webp 800w, ${B}art/bab-${p.bab}-1600.webp 1600w" sizes="(min-width:900px) min(55vw,42rem), 100vw" width="1600" height="1000" alt="" loading="lazy"><div><small><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icons['bab-' + p.bab]}</svg>${esc(b.title)}</small><h3>${esc(p.title)}</h3><p class="v"><span>${esc(v.s)}</span><span>${esc(v.a)}</span></p></div></a>`;
  $(`.feat [data-id="${p.id}"]`)?.remove(); // لا تتكرر قصيدة اليوم في المختارات
  const last = S.hist[0]; if (last && d.by[last.p] && S.pos[last.p] > 2) { const a = document.createElement('a'); a.className = 'more'; a.href = pUrl(last.p, S.pos[last.p]); a.textContent = `تابع قراءة «${d.by[last.p].plain}»`; t.append(a); }
}
