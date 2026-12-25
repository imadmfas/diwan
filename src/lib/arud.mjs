// محرك التقطيع العروضي.
// النص مشكول جزئيًا، فالحرف الخالي من الحركة يحتمل الحركة والسكون. لذلك يولّد المحرك
// الاحتمالات كلها ثم يبحث عن مسار يطابق تفعيلات البحر. النتيجة «موافق» تعني وجود قراءة موزونة،
// والنتيجة «يحتاج إلى مراجعة» تعني تعذّر العثور عليها آليًا، والحكم الأخير للشاعر.
import { stripMarks } from './arabic.mjs';
const F='\u064E',D='\u064F',K='\u0650',S='\u0651',N='\u0652',TF='\u064B',TD='\u064C',TK='\u064D';
const isMark = c => /[\u064B-\u0652\u0670]/.test(c);
const SUN = 'تثدذرزسشصضطظلن';
// كلمات ينطق فيها ألف لا يُكتب
const hiddenAfter = w => { // فهرس الحرف (دون حركات) الذي يليه ألف محذوف خطًا
  const h = []; let m;
  if ((m = w.match(/^([وفبكلأ]?)هذ/))) h.push(m[1].length);
  if ((m = w.match(/^([وفبك]?)ذلك/))) h.push(m[1].length);
  if ((m = w.match(/^([وفأ]?)لكن/))) h.push(m[1].length);
  if ((m = w.match(/^([وف]?)هكذا/))) h.push(m[1].length);
  if ((m = w.match(/^(.*)رحمن/))) h.push(m[1].length + 2);
  if ((m = w.match(/^((?:[وفبلك]|ال|وال|بال)?)إله/))) h.push(m[1].length + 1);
  if ((m = w.match(/^([وفبكت]?ا?)لله$/))) h.push(m[1].length + 1);
  if ((m = w.match(/^([وف]?)هؤلاء/))) h.push(m[1].length);
  if (w === 'طه') h.push(0, 1);
  if (/^الملائك/.test(w)) return h;
  return h;
};
function letters(word) {
  const out = [];
  for (const c of word) { if (isMark(c)) { if (out.length) out.at(-1).m += c; } else out.push({ c, m: '' }); }
  return out;
}
/** يحوّل الشطر إلى مقاطع: {t: الحرف، o: [الأنماط المحتملة]} حيث 1 متحرك و0 ساكن */
export function units(text) {
  const ws = text.replace(/[^\u0621-\u0652\u0670\u0671\s]/g, ' ').replace(/ـ/g, '').split(/\s+/).filter(Boolean);
  const res = [];
  const startsWasl = w => w && (/^ا(?![\u064E\u064F\u0650])/.test(w) || /^.\u0652/.test(w));
  ws.forEach((w, wi) => {
    const L = letters(w), bare = stripMarks(w), hid = hiddenAfter(bare), n = L.length;
    const nextW = startsWasl(ws[wi + 1]), last = wi === ws.length - 1;
    // موضع أل التعريف (مع حرف جر أو عطف سابق)
    let al = -1;
    const m = bare.match(/^([وف]?[بك]?)ال(?=..)/); if (m) al = m[1].length;
    const mL = bare.match(/^([وف]?)لل(?=.)/);
    const rel = bare.match(/^([وفبك]?)ال(?=[ذت]ين?$)/), geminate = rel ? rel[1].length + 1 : /^[وف]?(حتى|إلا)$/.test(bare) ? n - 2 : /^[وف]?كأنن[يا]$/.test(bare) ? n - 3 : -1; // تضعيف يُهمل رسمه عادة
    const lillah = /^[وف]?لله$/.test(bare) ? n - 2 : -1;
    const push = (t, o, pref) => res.push({ t, o, w: wi, pref });
    for (let i = 0; i < n; i++) {
      const { c, m: k } = L[i], nx = L[i + 1], end = i === n - 1;
      const sh = k.includes(S), tan = [TF, TD, TK].some(x => k.includes(x)), vow = [F, D, K].some(x => k.includes(x)), suk = k.includes(N);
      const shown = c + k;
      if (i === geminate && (!sh || rel)) { push(shown, rel ? ['01'] : ['01', '1']); continue; }
      if (i === lillah) { push(shown, ['010']); continue; }
      // ألف الوصل وألف المد
      if (c === 'ا' && !vow && !tan) {
        if (i === 0) { if (wi === 0) push(shown, ['1']); else push(shown, ['']); continue; }
        if (i === al) { push(shown, ['']); continue; }
        if (al >= 0 && i === al + 2) { push(shown, ['']); continue; }
        if (L[i - 1].m.includes(TF)) { push(shown, ['']); continue; }
        if (end && nextW) { push(shown, ['', '0']); continue; }
        if (end && L[i - 1].c === 'و' && n > 2) { push(shown, ['', '0']); continue; }
        if (end && /^[وف]?أنا$/.test(bare)) { push(shown, ['0', '']); continue; }
        if (i <= 2 && /^[وفبكلأ]{1,2}$/.test(bare.slice(0, i))) { push(shown, ['0', '']); continue; }
        push(shown, ['0']); continue;
      }
      if (c === 'ى') { if (L[i - 1]?.m.includes(TF)) push(shown, ['']); else push(shown, end && nextW ? ['', '0'] : ['0']); continue; }
      if (c === 'آ') { push(shown, ['10']); continue; }
      // لام التعريف، ثم الحرف الشمسي المدغم فيها
      if (al >= 0 && i === al + 1) { push(shown, nx && nx.c === 'ا' ? ['1'] : ['0', ...(nx?.c === 'ا' ? ['1'] : [])]); continue; }
      const afterAl = (al >= 0 && i === al + 2) || (mL && i === mL[1].length + 2);
      const longNext = nx && ((nx.c === 'ا' && !nx.m) || nx.c === 'ى') && !(nx.c === 'ا' && i + 1 === al);
      let o;
      if (c === 'و' && !k && i === n - 2 && nx.c === 'ا' && !nx.m && n > 2) { push(shown, nextW ? ['', '0', '1'] : ['0', '1']); continue; }
      if (sh && !(afterAl && (SUN.includes(c)))) {
        if (tan) o = end || !last ? ['010'] : ['010'];
        else if (suk) o = ['00', '0'];
        else if (vow || longNext) o = ['01'];
        else o = last && end ? ['01', '00', '0'] : ['01', '0'];
      } else if (tan) o = nextW ? ['11', '10'] : ['10'];
      else if (suk) o = end && nextW ? ['0', '1'] : ['0'];
      else if (vow) o = ['1'];
      else if (longNext) o = ['1'];
      else if (i === 0) o = ['1'];
      else if ((c === 'و' || c === 'ي') && end && nextW) o = ['', '0', '1'];
      else if (c === 'و' || c === 'ي') o = ['0', '1'];
      else if (c === 'ة') o = ['1', '0'];
      else o = ['0', '1'];
      // حرف المد المحذوف خطًا
      if (hid.includes(i)) o = o.map(x => x + '0');
      // إشباع هاء الغائب وميم الجماعة وحركة الروي
      else if (end && !nextW && (vow || !k) && ((c === 'ه' && n > 1) || (c === 'م' && /(هم|كم|تم)$/.test(bare)))) o = [...o, '10'];
      else if (end && last && vow && !tan && !sh) o = ['10', '1'];
      else if (end && last && sh && vow) o = ['010', '01'];
      if (end && nextW && hid.includes(i)) o = o.map(x => x.replace(/0$/, ''));
      // بعد حرف عطف أو جر متصل يبدأ أصل الكلمة، وأول الكلمة متحرك
      push(shown, [...new Set(o)], k || !(o.includes('0') && o.includes('1')) ? undefined : (i === 1 && /^[وفبكلس]/.test(bare)) || (n > 3 && i === 2 && /^[وف][بلك]/.test(bare)) ? '1' : c === 'و' || c === 'ي' ? '0' : undefined);
    }
  });
  return res;
}
const T = { // التفعيلة وصورها المقبولة
  فعولن: { '11010': 'فعولن', '1101': 'فعولُ' },
  مفاعيلن: { '1101010': 'مفاعيلن', '110110': 'مفاعلن', '110101': 'مفاعيلُ' },
  مستفعلن: { '1010110': 'مستفعلن', '110110': 'متفعلن', '101110': 'مستعلن', '11110': 'متعلن' },
  فاعلن: { '10110': 'فاعلن', '1110': 'فعلن' },
  مفاعلتن: { '1101110': 'مفاعلتن', '1101010': 'مفاعلْتن' },
  فاعلاتن: { '1011010': 'فاعلاتن', '111010': 'فعلاتن', '101101': 'فاعلاتُ' },
  متفاعلن: { '1110110': 'متفاعلن', '1010110': 'متْفاعلن' },
  مفعولات: { '1010101': 'مفعولاتُ', '101101': 'مفعلاتُ' },
};
const X = o => o; // صور الضرب والعروض
export const METERS = {
  'الطويل': [T.فعولن, T.مفاعيلن, T.فعولن, X({ '110110': 'مفاعلن', '1101010': 'مفاعيلن', '11010': 'فعولن' })],
  'البسيط': [T.مستفعلن, T.فاعلن, T.مستفعلن, X({ '1110': 'فعلن', '1010': 'فعْلن' })],
  'الوافر': [T.مفاعلتن, T.مفاعلتن, X({ '11010': 'فعولن' })],
  'مجزوء الوافر': [T.مفاعلتن, T.مفاعلتن],
  'الكامل': [T.متفاعلن, T.متفاعلن, X({ ...T.متفاعلن, '111010': 'فعلاتن', '101010': 'مفعولن', '1110': 'فعلن', '1010': 'فعْلن' })],
  'مجزوء الكامل': [T.متفاعلن, X({ ...T.متفاعلن, '11101100': 'متفاعلان', '10101100': 'متْفاعلان', '111011010': 'متفاعلاتن', '101011010': 'متْفاعلاتن' })],
  'الرجز': [T.مستفعلن, T.مستفعلن, X({ ...T.مستفعلن, '101010': 'مفعولن', '11010': 'فعولن' })],
  'الهزج': [T.مفاعيلن, X({ '1101010': 'مفاعيلن', '110101': 'مفاعيلُ', '11010': 'فعولن' })],
  'الرمل': [T.فاعلاتن, T.فاعلاتن, X({ '1011010': 'فاعلاتن', '111010': 'فعلاتن', '10110': 'فاعلن', '1110': 'فعلن', '101100': 'فاعلاتْ', '11100': 'فعلاتْ' })],
  'مجزوء الرمل': [T.فاعلاتن, X({ '1011010': 'فاعلاتن', '111010': 'فعلاتن', '10110': 'فاعلن', '1110': 'فعلن', '101100': 'فاعلاتْ', '11100': 'فعلاتْ' })],
  'الخفيف': [T.فاعلاتن, T.مستفعلن, X({ '1011010': 'فاعلاتن', '111010': 'فعلاتن', '101010': 'مفعولن', '10110': 'فاعلن', '1110': 'فعلن' })],
  'السريع': [T.مستفعلن, T.مستفعلن, X({ '10110': 'فاعلن', '1110': 'فعلن', '1010': 'فعْلن', '101100': 'فاعلانْ' })],
  'المنسرح': [T.مستفعلن, T.مفعولات, X({ '101110': 'مفتعلن', '1010110': 'مستفعلن', '101010': 'مفعولن' })],
  'المتقارب': [T.فعولن, T.فعولن, T.فعولن, X({ '11010': 'فعولن', '1101': 'فعولُ', '110': 'فعل', '1100': 'فعولْ' })],
  'المتدارك': [T.فاعلن, T.فاعلن, T.فاعلن, X({ '10110': 'فاعلن', '1110': 'فعلن', '1010': 'فعْلن' })],
};
// كلفة كل صورة: التامة أرجح، ثم الزحاف الشائع، ثم النادر. بها يختار المحرك أرجح القراءات الموافقة.
const RARE = { متفعلن: 1, مستعلن: 2.2, متعلن: 5, فعولُ: 1, مفاعلن: 1.6, مفاعيلُ: 4, 'مفاعلْتن': 0, فعلاتن: .8, فاعلاتُ: 4, 'متْفاعلن': 0, مفعلاتُ: 1 };
// كلفة صور العروض والضرب: المشهور في كل بحر أولًا
const END = { 'الطويل': { مفاعيلن: .6, فعولن: 1 }, 'البسيط': { 'فعْلن': .7 }, 'الخفيف': { فعلاتن: .5, مفعولن: .8, فاعلن: 3, فعلن: 3 }, 'مجزوء الرمل': { فاعلن: .5, فعلن: 1, فاعلاتْ: .2 }, 'الكامل': { فعلن: 2, 'فعْلن': 2, مفعولن: 1 } };
/** يبحث عن أرجح قراءة للشطر توافق البحر؛ يعيد التفعيلات وما يقابلها من الحروف أو null */
export function scan(text, meter, want) {
  const feet = METERS[meter]; if (!feet) return null;
  const U = units(text), memo = new Map(), last = feet.length - 1;
  // u رقم الحرف، k موضعه في نمطه، o النمط المختار، f التفعيلة، pat صورتها، p الموضع داخلها
  function best(u, f, pat, p) {
    if (u === U.length) return f === feet.length && pat === '' ? [0, null] : null;
    const key = `${u}|${f}|${pat}|${p}`; if (memo.has(key)) return memo.get(key);
    let win = null;
    U[u].o.forEach((o, i) => {
      const c0 = U[u].pref === undefined ? 0 : o === U[u].pref ? 0 : 1.2;
      for (const [c1, f2, pat2, p2, used] of eat(o, 0, f, pat, p, [])) { const r = best(u + 1, f2, pat2, p2); if (r && (!win || c0 + c1 + r[0] < win[0])) win = [c0 + c1 + r[0], { u: U[u], o, used, f: Math.min(f, last), next: r[1] }]; }
    });
    memo.set(key, win); return win;
  }
  function eat(o, i, f, pat, p, used) {
    if (i === o.length) return [[0, f, pat, p, used]];
    if (pat === '') { if (f > last) return []; return Object.keys(feet[f]).flatMap(pt => eat(o, i, f, pt, 0, used).map(r => [r[0] + (f < last ? RARE[feet[f][pt]] || 0 : want ? (feet[f][pt] === want ? 0 : 2.5) : END[meter]?.[feet[f][pt]] || 0), ...r.slice(1)])); }
    if (pat[p] !== o[i]) return [];
    const u2 = [...used, [f, pat]]; return p + 1 === pat.length ? eat(o, i + 1, f + 1, '', 0, u2) : eat(o, i + 1, f, pat, p + 1, u2);
  }
  const r = best(0, 0, '', 0); if (!r) return null;
  const out = feet.map(() => ({ name: '', pat: '', text: '' })); let prevW = 0;
  for (let s = r[1]; s; s = s.next) {
    const f = s.used.length ? s.used[0][0] : s.f;
    for (const [g, pt] of s.used) { out[g].pat = pt; out[g].name = feet[g][pt]; }
    out[f].text += (s.u.w !== prevW ? ' ' : '') + s.u.t; prevW = s.u.w;
  }
  return out.map((o, i) => ({ ...o, text: o.text.trim(), change: change(meter, i, o.name) }));
}
/** تقطيع القصيدة كاملة: ضربها واحد في الأبيات كلها، فيُرجَّح الضرب الغالب حيث احتمله النص */
export function scanPoem(verses, meter) {
  const top = h => { const t = {}; verses.forEach((v, i) => { const f = (h === 'a' || i) && scan(v[h], meter); if (f) t[f.at(-1).name] = (t[f.at(-1).name] || 0) + 1; }); return Object.entries(t).sort((x, y) => y[1] - x[1])[0]?.[0]; };
  const s = top('s'), a = top('a'); return verses.map((v, i) => ({ s: i ? scan(v.s, meter, s) : scan(v.s, meter), a: scan(v.a, meter, a) }));
}
const BASE = { 'مجزوء الوافر': 'الوافر', 'مجزوء الكامل': 'الكامل', 'مجزوء الرمل': 'الرمل' };
const ORIG = { 'الطويل': ['فعولن', 'مفاعيلن', 'فعولن', 'مفاعيلن'], 'البسيط': ['مستفعلن', 'فاعلن', 'مستفعلن', 'فاعلن'], 'الوافر': ['مفاعلتن', 'مفاعلتن', 'مفاعلتن'], 'الكامل': ['متفاعلن', 'متفاعلن', 'متفاعلن'], 'الرجز': ['مستفعلن', 'مستفعلن', 'مستفعلن'], 'الهزج': ['مفاعيلن', 'مفاعيلن'], 'الرمل': ['فاعلاتن', 'فاعلاتن', 'فاعلاتن'], 'الخفيف': ['فاعلاتن', 'مستفعلن', 'فاعلاتن'], 'السريع': ['مستفعلن', 'مستفعلن', 'مفعولات'], 'المنسرح': ['مستفعلن', 'مفعولات', 'مستفعلن'], 'المتقارب': ['فعولن', 'فعولن', 'فعولن', 'فعولن'], 'المتدارك': ['فاعلن', 'فاعلن', 'فاعلن', 'فاعلن'] };
// التغيير الذي لحق التفعيلة الأصلية: زحاف أو علة
const CH = { 'فعولن>فعولُ': 'قبض', 'فعولن>فعل': 'حذف', 'فعولن>فعولْ': 'قصر', 'مفاعيلن>مفاعلن': 'قبض', 'مفاعيلن>مفاعيلُ': 'كفّ', 'مفاعيلن>فعولن': 'حذف', 'مستفعلن>متفعلن': 'خبن', 'مستفعلن>مستعلن': 'طيّ', 'مستفعلن>مفتعلن': 'طيّ', 'مستفعلن>متعلن': 'خبل', 'مستفعلن>مفعولن': 'قطع', 'مستفعلن>فعولن': 'خبن وقطع', 'فاعلن>فعلن': 'خبن', 'فاعلن>فعْلن': 'قطع', 'مفاعلتن>مفاعلْتن': 'عصب', 'مفاعلتن>فعولن': 'قطف', 'متفاعلن>متْفاعلن': 'إضمار', 'متفاعلن>فعلاتن': 'قطع', 'متفاعلن>مفعولن': 'إضمار وقطع', 'متفاعلن>فعلن': 'حذذ', 'متفاعلن>فعْلن': 'حذذ وإضمار', 'متفاعلن>متفاعلان': 'تذييل', 'متفاعلن>متفاعلاتن': 'ترفيل', 'متفاعلن>متْفاعلان': 'إضمار وتذييل', 'متفاعلن>متْفاعلاتن': 'إضمار وترفيل', 'فاعلاتن>فعلاتن': 'خبن', 'فاعلاتن>فاعلاتُ': 'كفّ', 'فاعلاتن>فاعلن': 'حذف', 'فاعلاتن>فعلن': 'خبن وحذف', 'فاعلاتن>فاعلاتْ': 'قصر', 'فاعلاتن>فعلاتْ': 'خبن وقصر', 'فاعلاتن>مفعولن': 'تشعيث', 'مفعولات>مفعلاتُ': 'طيّ' };
export const change = (m, i, name) => { const o = (ORIG[BASE[m] || m] || [])[i]; return !o || o === name || o + 'ُ' === name ? '' : CH[`${o}>${name}`] || ''; };
export const ILAL = new Set(['قطع', 'قطف', 'حذف', 'قصر', 'تشعيث', 'حذذ', 'تذييل', 'ترفيل']);
/** لقب القافية بعدد المتحركات بين آخر ساكنين (على مذهب الخليل) */
export function qafiya(f) { if (!f) return null; const p = f.map(x => x.pat).join(''), i = p.lastIndexOf('0'), j = p.lastIndexOf('0', i - 1); return ['المترادف', 'المتواتر', 'المتدارك', 'المتراكب', 'المتكاوس'][i - j - 1] || null; }
/** حروف القافية: الردف والتأسيس */
export function rhymeLetters(ajz) {
  const n = { ridf: {}, tasis: 0 };
  for (const a of ajz) {
    const L = letters(a.replace(/[^\u0621-\u0652\s]/g, '').trim().split(/\s+/).at(-1)); let i = rawiIndex(L).i; const p = L[i - 1], q = L[i - 2];
    if (p && 'اوي'.includes(p.c) && !/[\u064E-\u0651]/.test(p.m)) n.ridf[p.c === 'ا' ? 'الألف' : 'الواو أو الياء'] = (n.ridf[p.c === 'ا' ? 'الألف' : 'الواو أو الياء'] || 0) + 1;
    else if (q && q.c === 'ا' && !q.m) n.tasis++;
  }
  const r = Object.entries(n.ridf).sort((a, b) => b[1] - a[1])[0]; return r && r[1] >= ajz.length * .8 ? `مردوفة بـ${r[0]}` : n.tasis >= ajz.length * .8 ? 'مؤسَّسة' : 'مجرّدة من الردف والتأسيس';
}
export const detect = text => Object.keys(METERS).filter(m => scan(text, m));
function rawiIndex(L) {
    let i = L.length - 1, vow = null;
    if (i > 2 && L[i].c === 'ا' && !L[i].m && L[i - 1].c === 'و' && !L[i - 1].m) i--; // ألف واو الجماعة
    // حروف الوصل لا تكون رويًّا
    if ('اىيو'.includes(L[i].c) && !L[i].m && i > 0) { vow = { 'ا': F, 'ى': F, 'ي': K, 'و': D }[L[i].c]; i--; }
    else if (L[i].c === 'ه' && i > 1 && ![...'اويى'].includes(L[i - 1].c) && !L[i - 1].m.includes(N)) i--;
    return { i, vow };
}
const HAR = { [F]: 'مفتوحة', [D]: 'مضمومة', [K]: 'مكسورة', [N]: 'ساكنة' };
/** حرف الروي ومجراه من قوافي القصيدة كلها */
export function rawi(ajz) {
  const tally = {}, mv = {};
  for (const a of ajz) {
    const L = letters(a.replace(/[^\u0621-\u0652\s]/g, '').trim().split(/\s+/).at(-1));
    let { i, vow } = rawiIndex(L);
    const c = L[i].c === 'ة' ? 'ت' : /[ؤئأإء]/.test(L[i].c) ? 'ء' : L[i].c;
    vow ??= [F, D, K].find(x => L[i].m.includes(x)) ?? N;
    tally[c] = (tally[c] || 0) + 1; mv[vow] = (mv[vow] || 0) + 1;
  }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
  const [c, n] = top(tally);
  return { letter: c, mode: HAR[top(mv)[0]], agree: n, total: ajz.length };
}
/** تفعيلات البحر في أصلها، للعرض وحده */
export const origin = m => ORIG[BASE[m] || m] || [];
