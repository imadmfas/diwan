import { $, db, pUrl, today, S } from './core.mjs'; import { esc, stripMarks } from '../lib/arabic.mjs';
// خيط الحبر: مسار واحد يُرسم بسنّ قلم مائل فيسمك ويرقّ مع اتجاهه، ثم تمضي عليه نقطة القلم
function ink() {
  const c = $('#ink'), x = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, P, raf, t0 = null;
  function size() {
    const r = Math.min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
    const wide = W > 800, k = wide ? [[1.04, .3], [.7, -.08], [.52, .2], [.4, .42], [.24, .72], [.02, .72], [.05, .36], [.08, .08], [.36, .02], [.33, .3], [.3, .56], [.12, 1.02], [-.1, .8]] : [[1.1, .16], [.7, .02], [.3, .03], [.3, .17], [.3, .31], [.86, .22], [.8, .37], [.74, .5], [.1, .36], [.12, .52], [.14, .64], [.5, .66], [1.1, .56]];
    P = []; for (let s = 0; s + 3 < k.length; s += 3) for (let i = 0; i < 90; i++) { const t = i / 90, u = 1 - t, q = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; P.push([0, 1].map(j => q.reduce((a, b, n) => a + b * k[s + n][j], 0) * (j ? H : W))); }
  }
  const nib = () => Math.max(14, Math.min(W, H) * .045);
  function draw(p, q) {
    x.clearRect(0, 0, W, H); const n = Math.max(2, Math.floor(P.length * p)), w = nib(), a = .42, dx = Math.cos(a) * w, dy = Math.sin(a) * w;
    x.fillStyle = '#1c423e'; x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(P[i][0] + dx, P[i][1] + dy); for (let i = n - 1; i >= 0; i--) x.lineTo(P[i][0] - dx, P[i][1] - dy); x.fill();
    x.strokeStyle = '#C2A16B'; x.lineWidth = 1; x.globalAlpha = .55; x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(P[i][0] - dx, P[i][1] - dy); x.stroke(); x.globalAlpha = 1;
    const e = P[Math.min(P.length - 1, Math.floor((q ?? p) * (P.length - 1)))], s = w * .55; x.fillStyle = '#C2A16B'; x.save(); x.translate(e[0], e[1]); x.rotate(Math.PI / 4 + .14); x.fillRect(-s / 2, -s / 2, s, s); x.restore();
  }
  function frame(t) { t0 ??= t; const s = (t - t0) / 1000, p = Math.min(1, s / 2.4), e = 1 - (1 - p) ** 3; draw(e, p < 1 ? e : .5 + .5 * Math.cos((s - 2.4) / 16)); raf = requestAnimationFrame(frame); }
  size(); if (still) draw(1, .62); else {
    new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(frame); }).observe(c);
  }
  addEventListener('resize', () => { size(); if (still) draw(1, .62); });
}
export default async function () {
  ink(); const t = $('#today'); if (!t) return;
  const d = await db(), p = d.by[t.dataset.fixed] || d.poems[today() % d.poems.length], v = p.verses[p.excerpt || 0];
  $('.slot', t).innerHTML = `<a href="${pUrl(p.id)}"><h3>${esc(p.title)}</h3><p class="v"><span>${esc(v.s)}</span><span>${esc(v.a)}</span></p></a>`;
  const last = S.hist[0]; if (last && d.by[last.p] && S.pos[last.p] > 2) { const a = document.createElement('a'); a.className = 'more'; a.href = pUrl(last.p, S.pos[last.p]); a.textContent = `تابع قراءة «${d.by[last.p].plain}»`; t.append(a); }
}
