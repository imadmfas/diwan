import { $, db, B, download, toast, copy } from './core.mjs'; import { esc, num, stripMarks } from '../lib/arabic.mjs'; import wm from '../lib/wordmark.json'; import qrcode from 'qrcode-generator';
export const TPL = { emerald: ['الزمردي', '#102B29', '#F5F0E6', '#C2A16B'], ink: ['الحبري', '#F5F0E6', '#16191D', '#16191D'], gold: ['الذهبي', '#C2A16B', '#16191D', '#16191D'], paper: ['الورقي', '#E8DFD0', '#2B2219', '#792F40'], night: ['الليلي', '#16191D', '#EDE6D8', '#C2A16B'], classic: ['الكلاسيكي', '#F5F0E6', '#102B29', '#C2A16B'], romance: ['الرومانسي', '#792F40', '#F8EDE6', '#E7C9A0'], wisdom: ['الفلسفي', '#FFFFFF', '#16191D', '#918A80'], photo: ['الفوتوغرافي', '#22302E', '#FFFFFF', '#E3C894'] };
export const SIZE = { sq: ['منشور مربع', 1080, 1080], port: ['منشور عمودي', 1080, 1350], story: ['قصة', 1080, 1920], land: ['صورة أفقية', 1920, 1080] };
const FONT = { Amiri: 'أميري', Naskh: 'نسخ', Ruqaa: 'رقعة', Kufi: 'كوفي' };
function ribbon(x, W, H, col, alpha, w) { // جرّة القلم نفسها التي في الشعار والواجهة
  const k = [[1.08, .1], [.72, -.12], [.4, .2], [.3, .4], [.16, .68], [-.02, .8], [-.12, .62]], P = []; for (let s = 0; s + 3 < k.length; s += 3) for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t, q = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; P.push([0, 1].map(j => q.reduce((a, b, n) => a + b * k[s + n][j], 0) * (j ? H : W))); }
  const dx = Math.cos(.42) * w, dy = Math.sin(.42) * w; x.save(); x.globalAlpha = alpha; x.fillStyle = col; x.beginPath(); P.forEach(p => x.lineTo(p[0] + dx, p[1] + dy)); P.reverse().forEach(p => x.lineTo(p[0] - dx, p[1] - dy)); x.fill(); x.restore();
}
const nuqta = (x, cx, cy, s, c) => { x.save(); x.fillStyle = c; x.translate(cx, cy); x.rotate(Math.PI / 4 + .14); x.fillRect(-s / 2, -s / 2, s, s); x.restore(); };
export async function draw(cv, o, p, d, img) {
  const [, W, H] = SIZE[o.size], [, bg, fg0, ac] = TPL[o.tpl], fg = o.color || fg0, x = cv.getContext('2d'), vs = o.vs.map(i => p.verses[i]), m = W * .085, land = W > H; cv.width = W; cv.height = H;
  await Promise.all([document.fonts.load(`40px ${o.font}`, 'رحلة'), document.fonts.load('700 40px Ruqaa', 'رحلة'), document.fonts.load('40px Plex', 'رحلة'), document.fonts.load('40px AmiriL', '«(')]);
  x.fillStyle = o.bg || bg; x.fillRect(0, 0, W, H);
  if (o.tpl === 'photo' && img) { const r = Math.max(W / img.width, H / img.height); x.drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(12,20,19,.45)'); g.addColorStop(1, 'rgba(12,20,19,.82)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (o.tpl === 'paper') { let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(90,70,40,${R() * .09})`; x.fillRect(R() * W, R() * H, 1 + R() * 14, 1); } }
  else if (o.tpl === 'classic') { x.strokeStyle = ac; x.lineWidth = 3; x.strokeRect(m * .5, m * .5, W - m, H - m); x.lineWidth = 1; x.strokeRect(m * .5 + 12, m * .5 + 12, W - m - 24, H - m - 24); }
  else if (o.tpl === 'wisdom') nuqta(x, W - m * 1.6, m * 1.8, W * .055, '#16191D');
  else ribbon(x, W, H, o.tpl === 'ink' ? '#16191D' : ac, { ink: .09, gold: .22, romance: .16 }[o.tpl] ?? .13, Math.min(W, H) * .06);
  // النص: أكبر حجم يسع الأبيات كلها دون كسر أي شطر
  x.direction = 'rtl'; x.textBaseline = 'alphabetic'; const bw = W - 2 * m, foot = Math.min(W, H) * .17, top = m * (o.tpl === 'wisdom' ? 2.6 : 1.2), room = H - foot - top - m * .6, fam = `${o.font}, AmiriL, serif`, two = land && o.align !== 'center', lines = vs.length * (two ? 1 : 2);
  let fs = Math.min(land ? 82 : 76, room / (lines * 1.75 + (vs.length - 1) * .55)); x.font = `${fs}px ${fam}`; const longest = Math.max(...vs.flatMap(v => [x.measureText(v.s).width, x.measureText(v.a).width])), lim = two ? bw * .47 : bw * (o.align === 'center' ? 1 : .94); if (longest > lim) fs *= lim / longest;
  x.font = `${fs}px ${fam}`; x.fillStyle = fg; const lh = fs * 1.75, tot = lines * lh + (vs.length - 1) * fs * .55; let y = top + (room - tot) / 2 + fs * 1.15;
  for (const v of vs) {
    const put = (t, al, px) => { x.textAlign = al; x.fillText(t, px, y); };
    if (two) { put(v.s, 'right', W - m); put(v.a, 'left', m); y += lh; }
    else if (o.align === 'center') { put(v.s, 'center', W / 2); y += lh; put(v.a, 'center', W / 2); y += lh; }
    else { put(v.s, 'right', W - m); y += lh; put(v.a, 'left', m); y += lh; }
    y += fs * .55;
  }
  // التذييل: القصيدة والشاعر والديوان والشعار
  const fy = H - m * .95, u = Math.min(W, H) / 1080; x.fillStyle = ac === bg ? fg : ac; x.fillRect(W - m - 90 * u, fy - 118 * u, 90 * u, 2); x.fillStyle = fg; x.textAlign = 'right'; x.font = `600 ${30 * u}px Plex, sans-serif`; x.fillText(d.poet, W - m, fy - 62 * u); x.font = `${27 * u}px Plex, sans-serif`; x.fillText(`${p.plain}، ديوان رحلة روح`, W - m, fy - 14 * u);
  if (o.qr) { const q = qrcode(0, 'M'); q.addData(`${d.url}qasida/${p.id}/#b${o.vs[0] + 1}`); q.make(); const n = q.getModuleCount(), s = Math.floor(132 * u / n), z = s * (n + 4), X = m, Y = fy - z + 8 * u; x.fillStyle = '#fff'; x.fillRect(X, Y, z, z); x.fillStyle = '#102B29'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(X + s * (j + 2), Y + s * (i + 2), s, s); }
  else { const k = 210 * u / wm.w; x.save(); x.translate(m, fy - 30 * u); x.scale(k, k); x.fillStyle = fg; x.fill(new Path2D(wm.d)); x.restore(); }
}
export default async function () {
  const d = await db(), q = new URLSearchParams(location.search), f = $('#st'), cv = $('#cv'); let p = d.by[q.get('p')] || d.by[d.featured[0]] || d.poems[0], img = null;
  let vs = (q.get('v') || '').split(',').map(n => n - 1).filter(i => p.verses[i]); if (!vs.length) vs = [p.excerpt || 0]; vs = vs.slice(0, 6);
  const seg = (n, l, o, c) => `<fieldset class="seg"><legend>${l}</legend>${o.map(([v, t]) => `<button type="button" data-k="${n}" data-v="${v}" aria-pressed="${v === c}">${t}</button>`).join('')}</fieldset>`;
  const o = { tpl: 'emerald', size: 'sq', font: 'Amiri', align: 'verse', qr: false, color: '', bg: '', vs };
  f.innerHTML = `<label>القصيدة<select name="p">${d.poems.map(x => `<option value="${x.id}"${x === p ? ' selected' : ''}>${esc(x.plain)}</option>`).join('')}</select></label><div class="row"><label>من البيت<select name="a"></select></label><label>إلى البيت<select name="b"></select></label></div>${seg('tpl', 'القالب', Object.entries(TPL).map(([k, v]) => [k, v[0]]), o.tpl)}<label id="ph" hidden>صورتك (تبقى على جهازك)<input type="file" accept="image/*"></label>${seg('size', 'المقاس', Object.entries(SIZE).map(([k, v]) => [k, v[0]]), o.size)}${seg('font', 'الخط', Object.entries(FONT), o.font)}${seg('align', 'المحاذاة', [['verse', 'صدر وعجز'], ['center', 'توسيط']], o.align)}<div class="row"><label>لون النص<input type="color" name="color" value="${TPL.emerald[2]}"></label><label>لون الخلفية<input type="color" name="bg" value="${TPL.emerald[1]}"></label><label class="ck"><input type="checkbox" name="qr">رمز QR للقصيدة</label></div><div class="row"><button type="button" class="btn" data-x="save">حفظ الصورة</button><button type="button" class="close" style="margin:0" data-x="share" ${navigator.canShare ? '' : 'hidden'}>مشاركة</button><button type="button" class="close" style="margin:0" data-x="copy">نسخ النص</button></div>`;
  const E = f.elements, go = () => draw(cv, o, p, d, img).then(() => cv.setAttribute('aria-label', 'معاينة البطاقة: ' + o.vs.map(i => stripMarks(p.verses[i].s + ' ' + p.verses[i].a)).join('، ')));
  const nums = () => { const op = c => p.verses.map((_, i) => `<option value="${i}"${i === c ? ' selected' : ''}>${num(i + 1)}</option>`).join(''); E.a.innerHTML = op(o.vs[0]); E.b.innerHTML = op(o.vs.at(-1)); };
  f.onchange = async e => { const t = e.target;
    if (t.name === 'p') { p = d.by[t.value]; o.vs = [p.excerpt || 0]; nums(); }
    if (t.name === 'a' || t.name === 'b') { let a = +E.a.value, b = +E.b.value; if (b < a) t.name === 'a' ? b = a : a = b; if (b - a > 5) { t.name === 'a' ? b = a + 5 : a = b - 5; toast('تسع البطاقة ستة أبيات.'); } o.vs = Array.from({ length: b - a + 1 }, (_, i) => a + i); nums(); }
    if (t.type === 'file' && t.files[0]) img = await createImageBitmap(t.files[0]).catch(() => toast('تعذّر فتح الصورة.')); if (t.type === 'color') o[t.name] = t.value; if (t.name === 'qr') o.qr = t.checked; go(); };
  const blob = () => new Promise(r => cv.toBlob(r, 'image/png'));
  f.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const { k, v, x } = b.dataset;
    if (k) { o[k] = v; f.querySelectorAll(`[data-k=${k}]`).forEach(y => y.setAttribute('aria-pressed', y === b)); if (k === 'tpl') { o.color = o.bg = ''; E.color.value = TPL[v][2]; E.bg.value = TPL[v][1]; $('#ph').hidden = v !== 'photo'; } go(); }
    if (x === 'save') { download(await blob(), `${p.id}-${o.vs[0] + 1}-${o.size}.png`); toast('حُفظت الصورة.'); }
    if (x === 'share') { const file = new File([await blob()], p.id + '.png', { type: 'image/png' }); navigator.canShare({ files: [file] }) ? navigator.share({ files: [file] }).catch(() => {}) : toast('جهازك لا يدعم مشاركة الصور مباشرة. احفظها ثم شاركها.'); }
    if (x === 'copy') copy(o.vs.map(i => `${p.verses[i].s} … ${p.verses[i].a}`).join('\n') + `\n\n${d.poet}، «${p.plain}»، ديوان رحلة روح`); };
  nums(); go();
}
