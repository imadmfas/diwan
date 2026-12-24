// معالجة النص العربي: التطبيع للفهرسة فقط، والنص المعروض يبقى كما كتبه الشاعر.
export const MARKS = /[\u064B-\u065F\u0670\u0610-\u061A\u06D6-\u06ED]/g;
const FOLD = { 'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ئ':'ي','ؤ':'و','ة':'ه','ـ':'' };
export const stripMarks = s => s.replace(MARKS, '');
export const fold = s => stripMarks(s).replace(/[أإآٱىئؤةـ]/g, c => FOLD[c]);
/** صيغة البحث: بلا تشكيل ولا ترقيم وبهمزات موحّدة */
export const norm = s => fold(s).replace(/[^\u0621-\u064A0-9a-zA-Z\s]/g, ' ').replace(/\s+/g, ' ').trim();
/** تطبيع مع خريطة مواضع تعيد كل حرف إلى موضعه في الأصل */
export function normMap(s) {
  let out = '', map = [];
  for (let i = 0; i < s.length; i++) {
    let c = fold(s[i]);
    if (!c) continue;
    if (!/[\u0621-\u064A0-9a-zA-Z]/.test(c)) c = ' ';
    if (c === ' ' && (out === '' || out.endsWith(' '))) continue;
    out += c; map.push(i);
  }
  return { out, map };
}
/** مدى المطابقة في النص الأصلي [بداية، نهاية] أو null */
export function findRange(text, query, exact = false) {
  if (exact) { const i = text.indexOf(query); return i < 0 ? null : [i, i + query.length]; }
  const q = norm(query); if (!q) return null;
  const { out, map } = normMap(text), i = out.indexOf(q);
  if (i < 0) return null;
  let end = map[i + q.length - 1] + 1;
  while (end < text.length && stripMarks(text[end]) === '') end++;
  return [map[i], end];
}
export const words = s => norm(s).split(' ').filter(Boolean);
const D = '٠١٢٣٤٥٦٧٨٩';
export const num = n => String(n).replace(/\d/g, d => D[d]);
/** تمييز العدد: ٣ أبيات، ١١ بيتًا، ١٠٠ بيت */
export function count(n, [one, two, few, many, hundred]) {
  if (n === 1) return one; if (n === 2) return two;
  const r = n % 100;
  return `${num(n)} ${r >= 3 && r <= 10 ? few : r >= 11 ? many : hundred}`;
}
export const nVerses = n => count(n, ['بيت واحد','بيتان','أبيات','بيتًا','بيت']);
export const nPoems = n => count(n, ['قصيدة واحدة','قصيدتان','قصائد','قصيدة','قصيدة']);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
