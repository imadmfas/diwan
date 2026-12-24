// يُنفَّذ قبل الرسم حتى لا تومض الصفحة بوضع غير الذي اختاره القارئ
(function () {
  var s = {}; try { s = (JSON.parse(localStorage.getItem('rihlat-rooh')) || {}).set || {}; } catch (e) {}
  var r = document.documentElement, t = s.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
  r.dataset.theme = t; if (s.font) r.dataset.font = s.font;
  if (s.fs) r.style.setProperty('--fs', s.fs); if (s.lh) r.style.setProperty('--lh', s.lh); ['gap', 'col', 'wt'].forEach(function (k) { if (s[k]) r.style.setProperty('--' + k, s[k]); });
})();
