import { $, db, pUrl } from './core.mjs'; import { norm, findRange, esc, words, stripMarks, num } from '../lib/arabic.mjs'; import { rawi } from '../lib/arud.mjs';
const hl = (t, r) => r ? esc(t.slice(0, r[0])) + '<mark>' + esc(t.slice(...r)) + '</mark>' + esc(t.slice(r[1])) : esc(t);
export default async function () {
  const f = $('#sf'), q0 = new URLSearchParams(location.search); for (const [k, v] of q0) if (f.elements[k]) f.elements[k].type === 'checkbox' ? f.elements[k].checked = true : f.elements[k].value = v;
  const d = await db(), voc = {}; for (const p of d.poems) for (const v of p.verses) for (const w of stripMarks(v.s + ' ' + v.a).replace(/[^\u0621-\u064A\s]/g, ' ').split(/\s+/)) if (w.length > 2) voc[w] = (voc[w] || 0) + 1;
  const V = Object.entries(voc).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  function run() {
    const o = Object.fromEntries(new FormData(f)), raw = o.q.trim(), q = norm(raw), ex = !!o.exact, res = []; const n = words(raw).at(-1) || '';
    $('#sug').innerHTML = n.length > 1 ? [...d.poems.filter(p => norm(p.title).includes(q)).map(p => p.plain), ...V.filter(w => norm(w).startsWith(n)).map(w => raw.slice(0, raw.lastIndexOf(' ') + 1) + w)].slice(0, 8).map(w => `<option value="${esc(w)}">`).join('') : '';
    history.replaceState(null, '', raw || o.rawi ? '?' + new URLSearchParams([...new FormData(f)].filter(([, v]) => v)) : location.pathname);
    if (!q && !o.rawi) { $('#res').innerHTML = ''; $('#cnt').textContent = ''; return; }
    const parts = q.split(' ');
    for (const p of d.poems) {
      if (q && (!o.in || o.in === 't') && !o.rawi) { const r = findRange(p.title, raw, ex); if (r) res.push([0, `<li><a href="${pUrl(p.id)}"><h3>${hl(p.title, r)}</h3><small>عنوان قصيدة، ${p.meter}</small></a></li>`]); }
      if (o.in === 't') continue;
      p.verses.forEach((v, i) => {
        if (o.rawi && rawi([v.a]).letter !== o.rawi) return;
        let rs = null, ra = null, rank = 1;
        if (q) {
          if (o.in !== 'a') rs = findRange(v.s, raw, ex); if (o.in !== 's') ra = findRange(v.a, raw, ex);
          if (!rs && !ra && !ex && !o.in) { // بيت كامل، أو كلمات متفرقة في البيت الواحد
            const whole = norm(v.s + ' ' + v.a); if (whole.includes(q)) { rs = [0, v.s.length]; ra = [0, v.a.length]; }
            else if (parts.length > 1 && parts.every(w => whole.includes(w))) { rank = 2; rs = findRange(v.s, parts.find(w => norm(v.s).includes(w)) || ''); ra = findRange(v.a, parts.find(w => norm(v.a).includes(w)) || ''); }
          }
          if (!rs && !ra) return;
        }
        res.push([rank, `<li><a href="${pUrl(p.id, i)}"><p class="v"><span>${hl(v.s, rs)}</span><span>${hl(v.a, ra)}</span></p><small>${esc(p.plain)}، البيت ${num(i + 1)}</small></a></li>`]);
      });
    }
    res.sort((a, b) => a[0] - b[0]); $('#cnt').textContent = res.length ? `عدد النتائج: ${num(res.length)}${res.length > 150 ? '، المعروض أول ١٥٠' : ''}` : 'لا نتيجة. جرّب كلمة أقصر، أو ألغِ مطابقة التشكيل.'; $('#res').innerHTML = res.slice(0, 150).map(x => x[1]).join('');
  }
  let t; f.oninput = () => { clearTimeout(t); t = setTimeout(run, 120); }; f.onsubmit = e => { e.preventDefault(); run(); }; run(); if (!q0.size) $('#q').focus();
}
