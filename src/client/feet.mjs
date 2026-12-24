import { esc } from '../lib/arabic.mjs';
export const beat = p => p.replace(/1/g, '/').replace(/0/g, 'o');
export const feetHTML = f => f ? `<div class="ft">${f.map(x => `<span>${esc(x.text)}<small>${x.name}</small><em>${beat(x.pat)}</em></span>`).join('')}</div>` : '<div class="ft no">لم يجد المحرك قراءة موافقة للبحر. يحتاج إلى مراجعة الشاعر.</div>';
