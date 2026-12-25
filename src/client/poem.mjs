import { $, $$, B, S, save, toast, db, open, copy, cite, pUrl, setTheme, toggleFav, taqti } from './core.mjs'; import { stripMarks, num, nVerses, esc } from '../lib/arabic.mjs';
const id = $('.qasida').dataset.id, poem = $('#poem'), root = document.documentElement; let d, p, sel = new Set();
const act = n => $(`.bar [data-act=${n}]`);
function layout() { // عمودان إن اتسعت الشاشة لأطول بيت، وإلا فصدر فوق عجز
  const m = S.set.layout || 'auto'; poem.classList.toggle('center', m === 'center'); poem.classList.remove('stack'); poem.style.removeProperty('--sw'); const sh = $$('.sh', poem); sh.forEach(s => s.style.wordSpacing = '');
  if (m === 'center') return; const room = poem.parentElement.clientWidth;
  let need = 0; const wide = innerWidth >= 760 && m !== 'stack';
  if (wide) { need = Math.max(...$$('.txt', poem).map(t => t.scrollWidth)) + 5.6 * 16; poem.style.width = ''; }
  if (!wide || need > room || poem.scrollWidth > room + 1) { poem.classList.add('stack'); poem.style.setProperty('--sw', '34rem'); return; }
  // تقريب الشطرين إلى عرض واحد بزيادة لا تجاوز ثُمن حجم الخط بين الكلمات، وما بقي يُترك بين الصدر والعجز
  const cap = parseFloat(getComputedStyle(poem).fontSize) / 8, R = document.createRange();
  sh.map(s => { R.selectNodeContents(s); return [s, s.clientWidth - R.getBoundingClientRect().width, s.textContent.trim().split(' ').length - 1]; }).forEach(([s, free, n]) => { if (n && free > 1) s.style.wordSpacing = Math.min(cap, (free - 1) / n).toFixed(2) + 'px'; });
  rail.style.setProperty('--rx', poem.offsetWidth / 2 + 100 + 'px');
}
// أدوات القراءة على الهاتف جزء من الصفحة قبل البيت الأول. فإذا تجاوزها القارئ ظهرت أسفل الشاشة عند الصعود وحده، ثم انسحبت
const rail = $('.rail'); let idle;
function dock() {
  if (innerWidth >= 1000) return rail.classList.remove('float');
  const on = rail.getBoundingClientRect().top < 56 && !root.classList.contains('down') && $('.qasida').getBoundingClientRect().bottom > innerHeight * .6;
  rail.classList.toggle('float', on || rail.classList.contains('float') && rail.contains(document.activeElement) && document.activeElement.matches(':focus-visible')); clearTimeout(idle); if (on) idle = setTimeout(() => { if (!rail.contains(document.activeElement)) rail.classList.remove('float'); }, 5000);
}
const originals = new Map();
function marks() {
  const hide = S.set.marks === false, w = document.createTreeWalker(poem, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (!originals.has(n)) originals.set(n, n.data); n.data = hide ? stripMarks(originals.get(n)) : originals.get(n); }
}
function settings() {
  const s = S.set, r = (k, l, min, max, step, def) => `<label>${l}<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${parseFloat(s[k]) || def}"></label>`;
  const g = (k, l, o, cur, c = '') => `<fieldset class="seg ${c}"><legend>${l}</legend>${o.map(([v, t, x]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${v === cur}"${x ? ` style="--c:${x}"` : ''}>${t}</button>`).join('')}</fieldset>`;
  const base = innerWidth < 760 ? 1.42 : 1.62, dl = $('#settings'), v = p?.verses[0] || { s: '' };
  dl.innerHTML = `<div class="set"><p class="pvw" aria-hidden="true">${esc(v.s)}</p><h2>إعدادات القراءة</h2>${g('theme', 'الخلفية', [['day', 'عاجي', '#F1E7D2'], ['white', 'أبيض', '#fff'], ['sepia', 'ورقي معتّق', '#E3D2B0'], ['emerald', 'زمردي', '#102622'], ['night', 'حبري', '#171919']], root.dataset.theme, 'sw')}${g('font', 'خط القصيدة', [['amiri', 'أميري'], ['naskh', 'نسخ'], ['ruqaa', 'رقعة'], ['kufi', 'كوفي']], s.font || 'amiri')}${g('wt', 'سماكة الخط', [['400', 'عادية'], ['700', 'عريضة']], s.wt || '400')}${r('fs', 'حجم الخط', 1.1, 3, .05, base)}${r('lh', 'تباعد الأسطر', 1.6, 2.8, .05, 2.05)}${r('gap', 'المسافة بين الأبيات', 0, 2, .05, .55)}${r('col', 'المسافة بين الصدر والعجز', 1, 6, .2, 2.8)}${g('layout', 'عرض القصيدة', [['auto', 'تلقائي'], ['stack', 'صدر فوق عجز'], ['center', 'متوسّط']], s.layout || 'auto')}${g('marks', 'التشكيل', [['on', 'ظاهر'], ['off', 'مخفي']], s.marks === false ? 'off' : 'on')}${g('nums', 'أرقام الأبيات', [['on', 'ظاهرة'], ['off', 'مخفية']], s.nums === false ? 'off' : 'on')}<div class="row"><button type="button" class="close" data-act="close">تم</button><button type="button" class="close" data-reset>استعادة الأصل</button></div></div>`;
  dl.oninput = e => { const k = e.target.dataset.k; if (!k) return; s[k] = e.target.value + (k === 'lh' ? '' : k === 'col' ? 'em' : 'rem'); root.style.setProperty('--' + k, s[k]); save(); layout(); };
  $$('.seg button', dl).forEach(b => b.onclick = () => { const { k, v } = b.dataset; $$(`button[data-k=${k}]`, dl).forEach(x => x.setAttribute('aria-pressed', x === b)); if (k === 'theme') setTheme(v); else { s[k] = k === 'marks' || k === 'nums' ? v === 'on' : v; if (k === 'font') root.dataset.font = v; if (k === 'wt') root.style.setProperty('--wt', v); save(); if (k === 'marks') marks(); if (k === 'nums') nums(); } document.fonts.ready.then(layout); });
  $('[data-reset]', dl).onclick = () => { S.set = { theme: s.theme, view: s.view }; save(); ['fs', 'lh', 'gap', 'col', 'wt'].forEach(k => root.style.removeProperty('--' + k)); delete root.dataset.font; marks(); nums(); layout(); dl.close(); toast('عادت الإعدادات إلى أصلها.'); };
  open(dl);
}
const nums = () => poem.classList.toggle('nonum', S.set.nums === false);
function select(v, on = !sel.has(v)) {
  on ? sel.add(v) : sel.delete(v); const b = $(`[data-v="${v}"]`, poem); b.toggleAttribute('data-sel', on); $('.vn', b).setAttribute('aria-pressed', on);
  const n = sel.size, bar = $('.selbar'); bar.hidden = !n; $('b', bar).textContent = n ? nVerses(n) : ''; if (on) { const c = b.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 12; if (c > 0) scrollBy({ top: c }); }
}
const chosen = () => [...sel].sort((a, b) => a - b), clear = () => [...sel].forEach(v => select(v, false));
async function scanView(btn) {
  const on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); $$('.ft', poem).forEach(x => x.remove()); if (!on) return;
  const sc = await taqti(id), { feetHTML } = await import('./feet.mjs');
  $$('.bayt', poem).forEach(b => { const x = sc[b.dataset.v]; b.insertAdjacentHTML('beforeend', feetHTML(x.s, p.meter) + feetHTML(x.a, p.meter)); });
  toast(p.scanApproved ? 'تقطيع اعتمده الشاعر.' : `تقطيع آلي على بحر ${p.meter}، لم يعتمده الشاعر.`);
}
const immerse = () => import('./stage.mjs').then(m => { const y = innerHeight / 2, k = $$('.bayt', poem).findIndex(b => b.getBoundingClientRect().bottom > y * .6); m.default(p, Math.max(0, k), v => { $(`[data-v="${v}"]`, poem).scrollIntoView({ block: 'center' }); act('immerse').focus({ preventScroll: true }); }); });
function shareSheet() {
  const s = $('#share'), url = d.url + `qasida/${id}/`, t = encodeURIComponent(`«${p.plain}» من ديوان رحلة روح`), u = encodeURIComponent(url);
  s.innerHTML = `<div class="set"><h2>مشاركة القصيدة</h2><div class="links">${navigator.share ? '<button data-s="native">مشاركة عبر التطبيقات</button>' : ''}<button data-s="link">نسخ الرابط</button><button data-s="text">نسخ القصيدة كاملة</button><a href="${B}bitaqa/?p=${id}&v=${(p.excerpt || 0) + 1}">بطاقة مصورة</a><a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">واتساب</a><a href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener">تيليغرام</a><a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">فيسبوك</a><button data-s="col">إضافة إلى مجموعة</button></div><button class="close" data-act="close">إغلاق</button></div>`;
  s.onclick = e => { const k = e.target.dataset.s; if (!k) return; if (k === 'native') navigator.share({ title: p.plain, url }).catch(() => {}); if (k === 'link') copy(url, 'نُسخ الرابط.'); if (k === 'text') copy(cite(d, p, p.verses.map((_, i) => i))); if (k === 'col') return collect(s); s.close(); };
  s.showModal();
}
function collect(s) {
  s.innerHTML = `<form class="set" method="dialog"><h2>إضافة إلى مجموعة</h2><label>اسم المجموعة<input name="n" required maxlength="40" list="cl" autocomplete="off"></label><datalist id="cl">${Object.keys(S.cols).map(k => `<option value="${esc(k)}">`).join('')}</datalist><button class="btn">أضف القصيدة</button></form>`;
  $('form', s).onsubmit = e => { const n = e.target.n.value.trim(); if (!n) return e.preventDefault(); (S.cols[n] ??= []).includes(id) || S.cols[n].push(id); save(); toast(`أضيفت إلى «${n}».`); }; $('input', s).focus();
}
function noteSheet(html) { const n = $('#note'); n.innerHTML = html; return open(n); }
export default async function () {
  S.hist = [{ p: id, t: Date.now() }, ...S.hist.filter(h => h.p !== id)].slice(0, 60); save();
  act('fav').setAttribute('aria-pressed', S.fav.includes(id)); if (S.set.marks === false) marks(); nums(); layout(); document.fonts.ready.then(layout); addEventListener('resize', layout);
  d = await db(); p = d.by[id];
  poem.addEventListener('click', e => {
    if (e.target.closest('.tm')) return; const f = e.target.closest('.fn'); if (f) { const n = p.notes[f.dataset.n - 1]; noteSheet(`<div class="set"><h2>${esc(n.word)}</h2><p class="v">${esc(n.text)}</p><button class="close" data-act="close">إغلاق</button></div>`); return; }
    if (String(getSelection())) return; const b = e.target.closest('.bayt'); if (b) select(+b.dataset.v);
  });
  const go = {
    settings, scan: () => scanView(act('scan')), immerse, share: shareSheet, fav() { const on = toggleFav(id); act('fav').setAttribute('aria-pressed', on); toast(on ? 'أضيفت إلى المفضلة.' : 'أزيلت من المفضلة.'); },
    listen: () => import('./audio.mjs').then(m => m.default(p, d)),
    'v-copy': () => { copy(cite(d, p, chosen()), 'نُسخ مع اسم الشاعر والقصيدة.'); clear(); },
    'v-save': () => { for (const v of chosen()) if (!S.verses.some(x => x.p === id && x.v === v)) S.verses.unshift({ p: id, v }); save(); toast('حُفظ في مكتبتك.'); clear(); },
    'v-card': () => location.href = `${B}bitaqa/?p=${id}&v=${chosen().map(v => v + 1).join(',')}`,
    'v-link': () => { copy(d.url + `qasida/${id}/#b${chosen()[0] + 1}`, 'نُسخ رابط البيت.'); clear(); },
    'v-note': () => { const v = chosen()[0], k = id + ':' + v, n = noteSheet(`<form class="set" method="dialog"><h2>ملاحظة على البيت ${num(v + 1)}</h2><textarea name="t" rows="5" aria-label="نص الملاحظة">${esc(S.notes[k] || '')}</textarea><button class="btn">احفظ الملاحظة</button></form>`); $('form', n).onsubmit = e => { const t = e.target.t.value.trim(); t ? S.notes[k] = t : delete S.notes[k]; save(); toast(t ? 'حُفظت الملاحظة.' : 'حُذفت الملاحظة.'); clear(); }; $('textarea', n).focus(); },
    'v-clear': clear,
  };
  $('.qasida').addEventListener('click', e => go[e.target.closest('[data-act]')?.dataset.act]?.());
  let tm; const mid = () => { const y = innerHeight / 2, b = $$('.bayt', poem).findLast(b => b.getBoundingClientRect().top < y); S.pos[id] = b ? +b.dataset.v : 0; save(); };
  addEventListener('scroll', () => { dock(); clearTimeout(tm); tm = setTimeout(mid, 400); }, { passive: true });
  if (new URLSearchParams(location.search).has('listen') && p.audio) go.listen();
}
