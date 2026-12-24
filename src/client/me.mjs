import { $, S, save, replaceStore, db, pUrl, toast, download, B } from './core.mjs'; import { esc, num } from '../lib/arabic.mjs'; import icons from '../lib/icons.json';
const x = (k, a, l) => `<button class="ib" data-rm="${k}" data-a="${esc(a)}" aria-label="${l}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icons.trash}</svg></button>`;
export default async function () {
  const d = await db(), box = $('#me');
  const pl = id => `<a href="${pUrl(id)}"><h3>${esc(d.by[id].title)}</h3></a>`, vl = (id, v) => `<a href="${pUrl(id, v)}"><p class="v"><span>${esc(d.by[id].verses[v].s)}</span><span>${esc(d.by[id].verses[v].a)}</span></p><small>${esc(d.by[id].plain)}</small></a>`;
  const sec = (h, rows, empty) => `<section><h2>${h}</h2>${rows.length ? `<ul>${rows.join('')}</ul>` : `<p>${empty}</p>`}</section>`;
  function paint() {
    const fav = S.fav.filter(i => d.by[i]), vs = S.verses.filter(v => d.by[v.p]?.verses[v.v]), nt = Object.entries(S.notes).map(([k, t]) => [k, ...k.split(':'), t]).filter(n => d.by[n[1]]?.verses[n[2]]), hs = S.hist.filter(h => d.by[h.p]).slice(0, 15);
    box.innerHTML = sec('القصائد المفضلة', fav.map(i => `<li>${pl(i)}${x('fav', i, 'إزالة من المفضلة')}</li>`), 'اضغط «المفضلة» أسفل أي قصيدة لتجدها هنا.') + sec('الأبيات المحفوظة', vs.map(v => `<li>${vl(v.p, v.v)}${x('v', v.p + ':' + v.v, 'حذف البيت')}</li>`), 'اختر بيتًا من قصيدة ثم اضغط «حفظ».')
      + (Object.keys(S.cols).length ? Object.entries(S.cols).map(([n, ids]) => sec('مجموعة: ' + esc(n), ids.filter(i => d.by[i]).map(i => `<li>${pl(i)}${x('col', n + '\u0000' + i, 'إزالة من المجموعة')}</li>`), '')).join('') : '') + (nt.length ? sec('ملاحظاتي', nt.map(n => `<li><div style="flex:1">${vl(n[1], +n[2])}<p>${esc(n[3])}</p></div>${x('note', n[0], 'حذف الملاحظة')}</li>`)) : '')
      + (hs.length ? sec('سجل القراءة', hs.map(h => `<li><a href="${pUrl(h.p, S.pos[h.p] || null)}"><h3>${esc(d.by[h.p].title)}</h3><small>${new Date(h.t).toLocaleDateString('ar-IQ', { day: 'numeric', month: 'long' })}${S.pos[h.p] ? `، وقفت عند البيت ${num(S.pos[h.p] + 1)} من ${num(d.by[h.p].verses.length)}` : ''}</small></a></li>`)) : '')
      + `<section><h2>بياناتك</h2><p>انقل مكتبتك إلى جهاز آخر بتصديرها هنا ثم استيرادها هناك.</p><div class="row"><button class="close" data-x="out">تصدير إلى ملف</button><label class="close" style="cursor:pointer;display:inline-grid;place-items:center">استيراد من ملف<input type="file" accept="application/json" hidden></label><button class="close" data-x="wipe">مسح كل بياناتي</button></div></section>`;
    $('input[type=file]', box).onchange = async e => { try { const o = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(o.fav) || !Array.isArray(o.verses)) throw 0; replaceStore({ ...S, ...o, fav: [...new Set([...S.fav, ...o.fav])] }); paint(); toast('استُوردت مكتبتك.'); } catch { toast('هذا الملف لا يحتوي على مكتبة صالحة.'); } };
  }
  box.onclick = e => {
    const b = e.target.closest('[data-rm]'), k = e.target.dataset.x;
    if (b) { const { rm, a } = b.dataset; if (rm === 'fav') S.fav = S.fav.filter(i => i !== a); if (rm === 'v') S.verses = S.verses.filter(v => v.p + ':' + v.v !== a); if (rm === 'note') delete S.notes[a]; if (rm === 'col') { const [n, i] = a.split('\u0000'); S.cols[n] = S.cols[n].filter(y => y !== i); if (!S.cols[n].length) delete S.cols[n]; } save(); paint(); }
    if (k === 'out') download(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), 'maktabati-rihlat-rooh.json');
    if (k === 'wipe') { if (e.target.dataset.sure) { replaceStore({}); paint(); toast('مُسحت بياناتك.'); } else { e.target.dataset.sure = 1; e.target.textContent = 'اضغط مرة أخرى للتأكيد'; } }
  };
  paint();
}
