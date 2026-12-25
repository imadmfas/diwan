import { $, $$, B, S, save, toast, db, open, setTheme, pUrl } from './core.mjs';
const page = document.body.dataset.page;
const mods = { home: () => import('./home.mjs'), poem: () => import('./poem.mjs'), library: () => import('./library.mjs'), ask: () => import('./ask.mjs'), discover: () => import('./discover.mjs'), search: () => import('./search.mjs'), lab: () => import('./lab.mjs'), me: () => import('./me.mjs'), studio: () => import('./studio.mjs'), admin: () => import('./admin.mjs') };
let prompt;
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-act]')?.dataset.act;
  if (a === 'theme') setTheme(['night', 'emerald'].includes(document.documentElement.dataset.theme) ? 'day' : 'night');
  // انتقال العنوان من الفهرس إلى صفحة القصيدة
  const h = e.target.closest('a[href*="/qasida/"]')?.querySelector('h2,h3'); if (h) h.style.viewTransitionName = 'qtitle';
  if (a === 'more') open('#more');
  if (a === 'close') e.target.closest('dialog').close();
  if (a === 'random') { const d = await db(); location.href = pUrl(d.poems[Math.floor(Math.random() * d.poems.length)].id); }
  if (a === 'install' && prompt) { prompt.prompt(); prompt = null; }
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $$('[data-act=install]').forEach(b => b.hidden = false); });
// الأشرطة تنسحب عند النزول في النص وتعود عند الصعود، فلا تحجب بيتًا أثناء القراءة
let y0 = scrollY; const bar = () => { const y = Math.max(0, scrollY), r = document.documentElement.classList, end = innerHeight + y > document.documentElement.scrollHeight - 80; document.body.classList.toggle('past', y > innerHeight * .5); if (Math.abs(y - y0) < 8 && !end) return; r.toggle('down', y > y0 && y > 120 && !end); y0 = y; };
addEventListener('scroll', bar, { passive: true }); bar(); addEventListener('pageshow', () => document.querySelectorAll('h2,h3').forEach(h => h.style.viewTransitionName = ''));
mods[page]?.().then(m => m.default?.()).catch(e => { console.error(e); toast('حدث خطأ في تحميل الصفحة. أعد فتحها.'); });
import('./guests.mjs').then(m => m.default());
if ('serviceWorker' in navigator && page !== 'admin') {
  const had = !!navigator.serviceWorker.controller; let asked = false;
  navigator.serviceWorker.register(B + 'sw.js', { scope: B }).then(r => {
    const ask = w => toast('صدرت نسخة أحدث من الديوان.', 'حدّث الآن', () => { asked = true; w.postMessage('skip'); });
    if (r.waiting && had) ask(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); }); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
}
