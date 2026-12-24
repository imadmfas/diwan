import { $, $$, S, save, db } from './core.mjs'; import { norm, nPoems } from '../lib/arabic.mjs';
export default async function () {
  const f = $('#filters'), lib = $('#lib'), q = new URLSearchParams(location.search), home = $$('.bs', lib).map(b => [b, $('ol', b), $$('li', b)]);
  for (const [k, v] of q) if (f.elements[k]) f.elements[k].type === 'checkbox' ? f.elements[k].checked = true : f.elements[k].value = v;
  const view = v => { lib.classList.toggle('grid', v === 'grid'); $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v)); S.set.view = v; save(); };
  $$('[data-view]').forEach(b => b.onclick = () => view(b.dataset.view)); if (S.set.view) view(S.set.view);
  const d = await db(), li = Object.fromEntries($$('li[data-id]', lib).map(x => [x.dataset.id, x]));
  function run() {
    const o = Object.fromEntries(new FormData(f)), t = norm(o.q || ''); let n = 0;
    for (const p of d.poems) {
      const ok = (!t || norm(p.title + ' ' + p.verses.map(v => v.s + ' ' + v.a).join(' ')).includes(t)) && (!o.theme || p.analysis?.themes.includes(o.theme)) && (!o.mood || p.analysis?.moods.includes(o.mood)) && (!o.meter || p.meter === o.meter) && (!o.rawi || p.rawi.letter === o.rawi) && (!o.mode || p.rawi.mode === o.mode) && (!o.fav || S.fav.includes(p.id));
      li[p.id].hidden = !ok; n += ok;
    }
    const cmp = { title: (a, b) => a.plain.localeCompare(b.plain, 'ar'), long: (a, b) => b.verses.length - a.verses.length, short: (a, b) => a.verses.length - b.verses.length, read: (a, b) => rk(a) - rk(b) }[o.sort], rk = p => { const i = S.hist.findIndex(h => h.p === p.id); return i < 0 ? 999 : i; };
    let flat = $('#flat'); if (cmp) { if (!flat) { flat = document.createElement('section'); flat.id = 'flat'; flat.className = 'bs'; flat.innerHTML = '<header><h2>كل القصائد</h2></header><ol></ol>'; lib.prepend(flat); } flat.hidden = false; $('ol', flat).append(...[...d.poems].sort(cmp).map(p => li[p.id])); }
    else { if (flat) flat.hidden = true; home.forEach(([, ol, ls]) => ol.append(...ls)); }
    home.forEach(([b, ol]) => b.hidden = !!cmp || ![...ol.children].some(x => !x.hidden));
    $('#none').hidden = n > 0; $('#cnt').textContent = n === d.poems.length ? '' : nPoems(n || 0).replace('٠ قصيدة', '');
    const u = new URLSearchParams([...new FormData(f)].filter(([, v]) => v)); history.replaceState(null, '', (String(u) ? '?' + u : location.pathname) + location.hash);
  }
  f.oninput = run; f.onsubmit = e => { e.preventDefault(); run(); }; $('[data-act=reset]').onclick = () => { f.reset(); for (const e of f.elements) if (e.type !== 'checkbox' && 'value' in e) e.value = ''; run(); };
  if ([...q].length) run();
}
