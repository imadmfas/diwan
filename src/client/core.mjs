export const B = document.documentElement.dataset.base, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'rihlat-rooh', DEF = { fav: [], verses: [], notes: {}, hist: [], pos: {}, cols: {}, set: {}, listen: {} };
export let S = load();
function load() { try { return { ...structuredClone(DEF), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return structuredClone(DEF); } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { toast('تعذّر الحفظ في هذا المتصفح.'); return false; } }
export function replaceStore(o) { S = { ...structuredClone(DEF), ...o }; save(); }
let tm; export function toast(msg, act, fn) {
  const t = $('#toast'); t.textContent = msg; if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = fn; t.append(b); }
  t.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('on'), act ? 12000 : 2600);
}
let dbp; export const db = () => dbp ??= fetch(B + 'data/diwan.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => { d.by = Object.fromEntries(d.poems.map(p => [p.id, p])); return d; }).catch(e => { dbp = null; toast('تعذّر تحميل بيانات الديوان. تحقق من الاتصال ثم أعد فتح الصفحة.'); throw e; });
/** تقطيع القصيدة كما حُسب وقت البناء */
export const taqti = id => fetch(`${B}data/taqti/${id}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(L => L.map(([s, a]) => { const f = x => x && x.map(([text, name, pat, change]) => ({ text, name, pat, change })); return { s: f(s), a: f(a) }; })).catch(e => { toast('تعذّر تحميل التقطيع. تحقق من الاتصال.'); throw e; });
export const pUrl = (id, v) => `${B}qasida/${id}/${v != null ? '#b' + (v + 1) : ''}`;
export async function copy(t, msg = 'نُسخ النص.') { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast(msg); }
export const open = d => { if (typeof d === 'string') d = $(d); d.showModal(); d.onclick = e => { if (e.target === d) d.close(); }; return d; };
export const cite = (d, p, vs) => vs.map(i => `${p.verses[i].s} … ${p.verses[i].a}`).join('\n') + `\n\n${d.poet}، «${p.plain}»، ديوان رحلة روح`;
export function setTheme(t) { document.documentElement.dataset.theme = t; S.set.theme = t; save(); }
export const today = () => { const n = new Date(); return Math.floor((n - n.getTimezoneOffset() * 6e4) / 864e5); };
export function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export const toggleFav = id => { const i = S.fav.indexOf(id); i < 0 ? S.fav.unshift(id) : S.fav.splice(i, 1); save(); return i < 0; };
