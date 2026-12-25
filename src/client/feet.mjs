import { esc } from '../lib/arabic.mjs'; import { origin } from '../lib/arud.mjs'; import { TERMS } from '../lib/terms.mjs'; import { $, open } from './core.mjs';
export const beat = p => p.replace(/1/g, '/').replace(/0/g, 'o');
/** أسرة التفعيلة: ترتيب أصلها بين تفعيلات البحر، وبه يثبت لونها */
export const family = (m, i) => { const o = origin(m); return Math.max(0, [...new Set(o)].indexOf(o[i])); };
export const term = (k, t = k) => k.split(' و').every(x => TERMS[x]) ? `<button type="button" class="tm" data-term="${esc(k)}">${esc(t)}</button>` : esc(t);
export const feetHTML = (f, m) => f ? `<div class="ft">${f.map((x, i) => `<span class="f${family(m, i)}${x.change ? ' ch' : ''}">${esc(x.text)}<small>${x.name}</small><em>${beat(x.pat)}</em>${x.change ? `<u>${term(x.change)}</u>` : ''}</span>`).join('')}</div>` : '<div class="ft no">لم يجد المحرك قراءة موافقة للبحر. يحتاج إلى مراجعة الشاعر.</div>';
document.addEventListener('click', e => {
  const k = e.target.closest('[data-term]')?.dataset.term; if (!k) return; e.stopPropagation(); let d = $('#term'); if (!d) { d = document.createElement('dialog'); d.id = 'term'; d.className = 'sheet'; document.body.append(d); }
  d.setAttribute('aria-label', k); d.innerHTML = `<div class="set">${k.split(' و').map(x => `<div><h2>${x}</h2><p class="def">${TERMS[x][0]}</p><p class="src">${TERMS[x][1] || 'شرح تقريبي من إعداد المنصة.'}</p></div>`).join('')}<button class="close" data-act="close">إغلاق</button></div>`; open(d);
}, true);
