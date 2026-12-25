import { $, $$, B, open, copy, toast } from './core.mjs';
// التثبيت على الشاشة الرئيسية. أندرويد: نافذة النظام إن أتاحها المتصفح، وإلا فالخطوات. آيفون: Apple لا تسمح للمواقع بفتح النافذة، فتُعرض الخطوات.
const KEY = 'rihlat-install', UA = navigator.userAgent, DAY = 864e5;
const ios = /iPhone|iPad|iPod/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, android = /Android/.test(UA);
const inapp = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|TikTok|musical_ly|; wv\)/.test(UA), alone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const get = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } }, put = v => { try { localStorage.setItem(KEY, v); } catch { /* تصفح خاص */ } };
const svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, SHARE = svg('<path d="M12 2v13"/><path d="m16 6-4-4-4 4"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>'), PLUS = svg('<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/>'), DOTS = svg('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>'), OK = svg('<path d="M20 6 9 17l-5-5"/>');
let ev = null;
const show = on => $$('[data-act=install]').forEach(b => b.hidden = !on), hide = () => $('#inst')?.remove();
const steps = () => inapp ? [[DOTS, `افتح الديوان في متصفح ${ios ? 'Safari' : 'Chrome'}`, 'أنت الآن داخل تطبيق آخر، ولا يتيح الإضافة إلى الشاشة. انسخ الرابط والصقه في المتصفح.']]
  : ios ? [[SHARE, 'اضغط زر المشاركة', 'مربع يخرج منه سهم إلى الأعلى. إن لم تجده فاضغط النقاط الثلاث أولًا.'], [PLUS, 'اختر «إضافة إلى الشاشة الرئيسية»', 'مرّر القائمة إلى الأسفل حتى تجده. وبالإنجليزية: <bdi>Add to Home Screen</bdi>.'], [OK, 'اضغط «إضافة»', 'تظهر أيقونة الديوان بين تطبيقاتك.']]
    : [[DOTS, 'افتح قائمة المتصفح', 'النقاط الثلاث أعلى الشاشة، أو الخطوط الثلاثة أسفلها.'], [PLUS, 'اختر «إضافة إلى الشاشة الرئيسية»', 'وقد يسميها متصفحك «تثبيت التطبيق».'], [OK, 'أكّد الإضافة', 'تظهر أيقونة الديوان بين تطبيقاتك.']];
function guide() {
  let d = $('#ins'); if (!d) { d = document.createElement('dialog'); d.id = 'ins'; d.className = 'sheet'; d.setAttribute('aria-labelledby', 'insh'); document.body.append(d); }
  d.innerHTML = `<div class="set"><h2 id="insh">الديوان على شاشة هاتفك</h2><ol class="steps">${steps().map(([i, t, s]) => `<li>${i}<div><b>${t}</b><p>${s}</p></div></li>`).join('')}</ol>${inapp ? '<button class="btn" id="insc">نسخ الرابط</button>' : ''}<button class="close" data-act="close">إغلاق</button></div>`;
  const c = $('#insc', d); if (c) c.onclick = async () => { d.close(); await copy(location.origin + B, 'نُسخ رابط الديوان.'); }; if (!d.open) open(d);
}
export async function install() {
  hide(); $('#more')?.close(); if (!ev) return guide();
  const e = ev; ev = null; e.prompt(); const { outcome } = await e.userChoice; put(outcome === 'accepted' ? Infinity : Date.now() + 30 * DAY); if (outcome === 'accepted') show(false);
}
export function offer(e) { ev = e; if (!alone()) show(true); }
export default function () {
  if (alone()) return; if (ios || android) show(true);
  addEventListener('appinstalled', () => { put(Infinity); show(false); hide(); toast('أُضيف الديوان إلى شاشتك.'); });
  // البطاقة: مرة في الجلسة، وخارج صفحات القراءة، ومن أجّلها لا تعود إليه قبل ثلاثين يومًا
  const seen = () => { try { return sessionStorage.getItem(KEY); } catch { return 1; } };
  if (!(ios || android) || ['poem', 'studio', 'admin'].includes(document.body.dataset.page) || get() > Date.now() || seen()) return;
  setTimeout(() => {
    if ($('dialog[open]') || $('#toast.on')) return; try { sessionStorage.setItem(KEY, 1); } catch { /* تصفح خاص */ }
    const a = document.createElement('aside'); a.id = 'inst'; a.setAttribute('aria-label', 'تثبيت الديوان'); a.innerHTML = `<img src="${B}icons/192.png" width="56" height="56" alt=""><div><b>ضع الديوان على شاشة هاتفك</b><p>أيقونة تفتحه مباشرة، وتقرأ قصائده دون اتصال.</p></div><div class="ia"><button class="btn" data-act="install">تثبيت</button><button class="close">لاحقًا</button></div>`;
    $('.close', a).onclick = () => { put(Date.now() + 30 * DAY); hide(); }; document.body.append(a);
  }, 4000);
}
