// القراءة الغامرة: مسرح يملأ الشاشة، بيتًا بيتًا أو القصيدة كاملة
import { $, $$, B, S, save } from './core.mjs'; import { esc, num, stripMarks } from '../lib/arabic.mjs'; import icons from '../lib/icons.json';
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
export default function (p, start = 0, back) {
  let i = start, mode = S.set.stage || 'one', plain = !!S.set.plain, auto = 0, idle; const V = p.verses, T = t => esc(S.set.marks === false ? stripMarks(t) : t);
  const el = document.createElement('div'); el.className = 'stage'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'القراءة الغامرة: ' + p.plain);
  el.innerHTML = `<img src="${B}art/bab-${p.bab}-1600.webp" alt=""><header><button class="sb" data-k="out">عودة</button><b>${esc(p.title)}</b><span style="display:flex;gap:.4rem"><button class="ib" data-k="bg" aria-label="إظهار اللوحة أو إخفاؤها">${ic('image')}</button><button class="sb" data-k="mode"></button></span></header><div class="body" style="display:grid;min-height:0"></div><div><div class="prog"><i></i></div><nav><button class="ib" data-k="prev" aria-label="البيت السابق">${ic('prev')}</button><button class="ib" data-k="auto" aria-label="انتقال تلقائي" aria-pressed="false">${ic('play')}</button><output aria-live="off"></output><button class="ib" data-k="next" aria-label="البيت التالي">${ic('next')}</button></nav></div>`;
  const body = $('.body', el), stay = () => { el.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => el.classList.add('idle'), 3800); };
  const mark = () => { $('output', el).textContent = `${num(i + 1)} من ${num(V.length)}`; $('.prog i', el).style.width = (i + 1) / V.length * 100 + '%'; };
  function paint() {
    el.classList.toggle('plain', plain); $('[data-k=mode]', el).textContent = mode === 'one' ? 'القصيدة كاملة' : 'بيتًا بيتًا'; mark();
    if (mode === 'one') body.innerHTML = `<div class="one" aria-live="polite"><p><span>${T(V[i].s)}</span><span>${T(V[i].a)}</span></p></div>`;
    else {
      body.innerHTML = `<div class="all" tabindex="0" aria-label="نص القصيدة">${V.map(v => `<p><span>${T(v.s)}</span><span>${T(v.a)}</span></p>`).join('')}</div>`; const a = $('.all', el), P = $$('p', a);
      const near = () => { const m = innerHeight * .46; let b = 0, bd = 1e9; P.forEach((x, k) => { const r = x.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - m); if (q < bd) { bd = q; b = k; } }); i = b; P.forEach((x, k) => x.classList.toggle('near', k === b)); mark(); };
      a.style.scrollBehavior = 'auto'; P[i].scrollIntoView({ block: 'center' }); a.style.scrollBehavior = ''; a.addEventListener('scroll', near, { passive: true }); near();
    }
  }
  function go(n) { const k = Math.min(V.length - 1, Math.max(0, i + n)); if (k === i) { if (n > 0) stop(); return; } if (mode === 'one') { i = k; paint(); } else $$('.all p', el)[k].scrollIntoView({ block: 'center' }); }
  const ab = $('[data-k=auto]', el), stop = () => { clearInterval(auto); auto = 0; ab.innerHTML = ic('play'); ab.setAttribute('aria-pressed', false); };
  const out = () => { stop(); clearTimeout(idle); removeEventListener('keydown', key, true); el.remove(); document.body.style.overflow = ''; $$('main,header.top,footer,.dock').forEach(x => x.inert = false); if (document.fullscreenElement) document.exitFullscreen(); back?.(i); };
  function key(e) { stay(); const k = { ArrowLeft: 1, ArrowDown: 1, ' ': 1, ArrowRight: -1, ArrowUp: -1 }[e.key]; if (e.key === 'Escape') { e.preventDefault(); out(); } else if (k && !(e.key === ' ' && e.target.closest('button'))) { e.preventDefault(); go(k); } }
  el.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; stay();
    if (k === 'out') out(); else if (k === 'prev') go(-1); else if (k === 'next') go(1); else if (k === 'mode') { mode = S.set.stage = mode === 'one' ? 'all' : 'one'; save(); stop(); paint(); } else if (k === 'bg') { plain = S.set.plain = !plain; save(); paint(); }
    else if (k === 'auto') { if (auto) stop(); else { auto = setInterval(() => go(1), 8000); ab.innerHTML = ic('pause'); ab.setAttribute('aria-pressed', true); } }
    else if (mode === 'one' && e.target.closest('.one') && !String(getSelection())) go(e.clientX < innerWidth / 2 ? 1 : -1); };
  let x0 = null; el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); el.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (mode === 'one' && Math.abs(dx) > 50) go(dx > 0 ? 1 : -1); }); el.addEventListener('pointermove', stay);
  document.body.append(el); document.body.style.overflow = 'hidden'; $$('main,header.top,footer,.dock').forEach(x => x.inert = true); addEventListener('keydown', key, true); document.documentElement.requestFullscreen?.().catch(() => {}); paint(); stay(); $('[data-k=next]', el).focus({ preventScroll: true });
}
