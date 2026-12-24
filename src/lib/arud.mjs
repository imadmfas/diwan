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
    const push = (t, o) => res.push({ t, o, w: wi });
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
      push(shown, [...new Set(o)]);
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
  'الرمل': [T.فاعلاتن, T.فاعلاتن, X({ ...T.فاعلاتن, '10110': 'فاعلن', '1110': 'فعلن', '101100': 'فاعلاتْ', '11100': 'فعلاتْ' })],
  'مجزوء الرمل': [T.فاعلاتن, X({ ...T.فاعلاتن, '10110': 'فاعلن', '1110': 'فعلن', '101100': 'فاعلاتْ', '11100': 'فعلاتْ' })],
  'الخفيف': [T.فاعلاتن, T.مستفعلن, X({ ...T.فاعلاتن, '101010': 'مفعولن', '10110': 'فاعلن', '1110': 'فعلن' })],
  'السريع': [T.مستفعلن, T.مستفعلن, X({ '10110': 'فاعلن', '1110': 'فعلن', '1010': 'فعْلن', '101100': 'فاعلانْ' })],
  'المنسرح': [T.مستفعلن, T.مفعولات, X({ '101110': 'مفتعلن', '1010110': 'مستفعلن', '101010': 'مفعولن' })],
  'المتقارب': [T.فعولن, T.فعولن, T.فعولن, X({ '11010': 'فعولن', '1101': 'فعولُ', '110': 'فعل', '1100': 'فعولْ' })],
  'المتدارك': [T.فاعلن, T.فاعلن, T.فاعلن, X({ '10110': 'فاعلن', '1110': 'فعلن', '1010': 'فعْلن' })],
};
/** يبحث عن قراءة للشطر توافق البحر؛ يعيد التفعيلات وما يقابلها من الحروف أو null */
export function scan(text, meter) {
  const feet = METERS[meter]; if (!feet) return null;
  const U = units(text), dead = new Set();
  // f رقم التفعيلة، pat صورتها المختارة، p الموضع داخلها
  function go(u, f, pat, p) {
    if (pat !== null && p === pat.length) { f++; pat = null; p = 0; }
    if (u === U.length) return f === feet.length && pat === null ? [] : null;
    if (f === feet.length) return U.slice(u).every(x => x.o.includes('')) ? U.slice(u).map(x => ({ u: x, o: '', f: f - 1 })) : null;
    const key = `${u}|${f}|${pat}|${p}`; if (dead.has(key)) return null;
    for (const pt of pat === null ? Object.keys(feet[f]) : [pat])
      for (const o of U[u].o) {
        const r = step(u, f, pt, p, o); if (r) return r;
      }
    dead.add(key); return null;
  }
  function step(u, f, pat, p, o) { // قد يمتد النمط الواحد (مثل 01) بين تفعيلتين
    let used = [];
    for (let i = 0; i < o.length; i++) {
      if (p === pat.length) {
        if (f + 1 === feet.length) return null;
        for (const pt of Object.keys(feet[f + 1])) {
          const r = cont(u, f + 1, pt, 0, o, i, [...used]); if (r) return r;
        }
        return null;
      }
      if (pat[p] !== o[i]) return null; p++; used.push([f, pat]);
    }
    const r = go(u + 1, f, p === 0 ? null : pat, p); return r && [{ u: U[u], o, f, pat, used }, ...r];
  }
  function cont(u, f, pat, p, o, i, used) {
    for (; i < o.length; i++) { if (p === pat.length || pat[p] !== o[i]) return null; p++; used.push([f, pat]); }
    const r = go(u + 1, f, pat, p); return r && [{ u: U[u], o, f, pat, used }, ...r];
  }
  const path = go(0, 0, null, 0); if (!path) return null;
  const out = feet.map(() => ({ name: '', pat: '', text: '' }));
  let prevW = 0;
  for (const s of path) {
    const f = s.used?.length ? s.used[0][0] : s.f;
    for (const [g, pt] of s.used || []) { out[g].pat = pt; out[g].name = feet[g][pt]; }
    out[f].text += (s.u.w !== prevW ? ' ' : '') + s.u.t; prevW = s.u.w;
  }
  return out.map(o => ({ ...o, text: o.text.trim() }));
}
export const detect = text => Object.keys(METERS).filter(m => scan(text, m));
const HAR = { [F]: 'مفتوحة', [D]: 'مضمومة', [K]: 'مكسورة', [N]: 'ساكنة' };
/** حرف الروي ومجراه من قوافي القصيدة كلها */
export function rawi(ajz) {
  const tally = {}, mv = {};
  for (const a of ajz) {
    const L = letters(a.replace(/[^\u0621-\u0652\s]/g, '').trim().split(/\s+/).at(-1));
    let i = L.length - 1, vow = null;
    if (i > 2 && L[i].c === 'ا' && !L[i].m && L[i - 1].c === 'و' && !L[i - 1].m) i--; // ألف واو الجماعة
    // حروف الوصل لا تكون رويًّا
    if ('اىيو'.includes(L[i].c) && !L[i].m && i > 0) { vow = { 'ا': F, 'ى': F, 'ي': K, 'و': D }[L[i].c]; i--; }
    else if (L[i].c === 'ه' && i > 1 && ![...'اويى'].includes(L[i - 1].c) && !L[i - 1].m.includes(N)) i--;
    const c = L[i].c === 'ة' ? 'ت' : /[ؤئأإء]/.test(L[i].c) ? 'ء' : L[i].c;
    vow ??= [F, D, K].find(x => L[i].m.includes(x)) ?? N;
    tally[c] = (tally[c] || 0) + 1; mv[vow] = (mv[vow] || 0) + 1;
  }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
  const [c, n] = top(tally);
  return { letter: c, mode: HAR[top(mv)[0]], agree: n, total: ajz.length };
}
