import { $, $$, B, S, save, toast, pUrl } from './core.mjs'; import icons from '../lib/icons.json';
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`, f = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
// p.audio = { file, times?: [ثانية بداية كل بيت] }
export default function (p, d) {
  if ($('.audio')) return $('.audio button').click();
  const a = new Audio(/^https:/.test(p.audio.file) ? p.audio.file : B + 'media/' + p.audio.file), el = document.createElement('div'); el.className = 'audio'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'مشغل الإلقاء');
  el.innerHTML = `<button class="ib" aria-label="تشغيل">${ic('play')}</button><input type="range" min="0" max="100" step=".1" value="0" aria-label="موضع الاستماع"><output>0:00</output><select aria-label="سرعة الإلقاء"><option value=".75">٠٫٧٥</option><option value="1" selected>١</option><option value="1.25">١٫٢٥</option><option value="1.5">١٫٥</option></select><select aria-label="مؤقت الإيقاف"><option value="0">بلا مؤقت</option><option value="10">١٠ دقائق</option><option value="20">٢٠ دقيقة</option><option value="30">٣٠ دقيقة</option></select><button class="close" style="margin:0">القصيدة المسجلة التالية</button>`;
  $('.qasida').prepend(el); const [b, nx] = $$('button', el), r = $('input', el), [sp, sl] = $$('select', el); let tm;
  const rec = d.poems.filter(x => x.audio), next = rec[(rec.findIndex(x => x.id === p.id) + 1) % rec.length]; if (rec.length < 2) nx.remove(); else nx.onclick = () => location.href = pUrl(next.id) + '?listen=1';
  const paint = () => { b.innerHTML = ic(a.paused ? 'play' : 'pause'); b.setAttribute('aria-label', a.paused ? 'تشغيل' : 'إيقاف'); };
  b.onclick = () => a.paused ? a.play().catch(() => toast('اضغط زر التشغيل لبدء الاستماع.')) : a.pause(); a.onplay = a.onpause = paint; a.onerror = () => toast('تعذّر تحميل التسجيل.');
  a.onloadedmetadata = () => { if (S.listen[p.id] < a.duration - 3) a.currentTime = S.listen[p.id]; };
  a.ontimeupdate = () => { r.value = a.currentTime / a.duration * 100 || 0; $('output', el).value = f(a.currentTime); S.listen[p.id] = a.currentTime; save(); const t = p.audio.times; if (t) { const i = t.findLastIndex(x => x <= a.currentTime); $$('.bayt').forEach((x, j) => x.classList.toggle('now', j === i)); } };
  a.onended = () => { delete S.listen[p.id]; save(); }; r.oninput = () => a.currentTime = r.value / 100 * a.duration; sp.onchange = () => a.playbackRate = +sp.value; sl.onchange = () => { clearTimeout(tm); if (+sl.value) tm = setTimeout(() => a.pause(), sl.value * 6e4); };
  if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: p.plain, artist: d.poet, album: 'رحلة روح', artwork: [{ src: B + 'icons/512.png', sizes: '512x512' }] }); navigator.mediaSession.setActionHandler('play', () => a.play()); navigator.mediaSession.setActionHandler('pause', () => a.pause()); }
  b.click();
}
