import { $ } from './core.mjs';
// كل فتح لصفحة يزيد الرقم واحدًا، ولو تكرر من الشخص نفسه. المفتاح عام بطبيعته ولا يتيح إلا هذه الدالة.
// خارج عنوان الديوان وفي المتصفحات الآلية يُقرأ الرقم ولا يُزاد، فلا تدخل الاختبارات في العدد.
const U = 'https://nkiuoebaiodtarlrawik.supabase.co/rest/v1/rpc/diwan_visit', K = 'sb_publishable_8XDm-voNGRokJ6IwHFTJng_9BNrZP4b';
export default async function () {
  const el = $('#guests'); if (!el || !navigator.onLine) return;
  try {
    const r = await fetch(U, { method: 'POST', headers: { apikey: K, 'content-type': 'application/json' }, body: JSON.stringify({ add: location.hostname === 'diwan.murshiduk.com' && !navigator.webdriver }) });
    const n = r.ok && await r.json(); if (!Number.isInteger(n)) return;
    $('b', el).textContent = n.toLocaleString('ar-EG'); el.classList.add('on');
  } catch { /* بلا اتصال: يبقى العداد مخفيًا */ }
}
