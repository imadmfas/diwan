// «اسأل الديوان»: إجابة بالاسترجاع وحده. كل ما يُعرض بيت أو حاشية أو حقيقة من قاعدة البيانات، فلا مجال لاختلاق بيت.
import { norm, words, stripMarks } from './arabic.mjs';
// حقول دلالية من مفردات الديوان
export const FIELDS = { 'الحب': 'حب محبه هوي عشق غرام وجد صبابه وصل', 'الشوق': 'شوق حنين لوعه بعاد هجر فراق ذكري', 'الحزن': 'حزن اسي دمع بكاء هم كمد الم وجع جراح', 'الأمل': 'امل فجر رجاء صبح نور', 'الصبر': 'صبر جلد احتمال', 'الوطن': 'وطن موطن عراق فلوجتي بلد ارض', 'العلم': 'علم معارف كتاب فكر عقل', 'الشعر': 'شعر قصيد قريض قافيه قوافي نظم اوزان', 'الصداقة': 'خل صديق اخ اخوان صحب وفاء موده', 'الغدر': 'غدر خان خيانه طعن نفاق', 'الليل': 'ليل دجي غسق نجوم', 'البحر': 'بحر موج سفينه شراع', 'الدعاء': 'رب الهي رحمن عفو مغفره', 'رمضان': 'رمضان صيام صوم تراويح قدر', 'العيد': 'عيد عرفات نحر زمزم', 'الكهرباء': 'كهرباء مولد امبير', 'المطر': 'مطر غيث سيل وحل', 'الحرب': 'حرب حروب نار خوف', 'المال': 'مال رواتب رويتب دين', 'الغربة': 'غربه غريب رحيل هجره', 'الشك': 'شك سؤال يقين تيه', 'الموت': 'موت فناء وداع رحل' };
const STOP = new Set(words('ماذا قال قالت قوله الشاعر شاعر الديوان ديوان بيتا عن ما معني كلمه هل اين كيف من في علي ابيات بيت قصيده قصائد شعر اريد اعطني اعرض لي هات تناول ذكر التي الذي وردت ورد كلمات اي هو هي كتب عند بحر وزن روي قافيه حرف كم عدد اذكر حول يقول تكلم تحدث'));
const bare = w => w.replace(/^(وال|فال|بال|كال|لل|ال)(?=..)/, '');
const has = (vw, k) => vw.some(w => w === k || (k.length > 2 && bare(w).replace(/^[وفبلك](?=...)/, '').startsWith(k) && w.length <= k.length + 5) || (k.length > 2 && bare(w).startsWith(k)));
export function answer(d, q) {
  const n = norm(q), W = words(q).map(bare), out = { note: '', glossary: [], poems: [], verses: [] };
  // عدد وإحصاء
  if (/^كم/.test(n)) { const v = d.poems.reduce((a, p) => a + p.verses.length, 0); if (/بيت|ابيات/.test(n) && !W.some(w => !STOP.has(w) && !['ديوان', 'بيت', 'بيتا', 'ابيات'].includes(w))) return { ...out, note: 'count', n: v, kind: 'verses' }; if (/قصيد|قصائد/.test(n) && !W.some(w => !STOP.has(w) && !['ديوان', 'قصيده', 'قصائد'].includes(w))) return { ...out, note: 'count', n: d.poems.length, kind: 'poems' }; }
  if (/(^| )(اكتب|انظم|الف|اكمل|ارتجل|ولد)( |$)/.test(n)) out.note = 'compose'; // لا يُنظم شعر على لسان الشاعر
  const keys = W.filter(w => (!STOP.has(w) || (w === 'بحر' && /البحر/.test(n) && !/علي البحر|بحر ال/.test(n))) && w.length > 1 && !/^(اكتب|انظم|الف|اكمل|ارتجل|ولد|جديد|جديدا|جديده)$/.test(w));
  if (!keys.length && W.includes('شعر')) keys.push('شعر'); // «ماذا قال عن الشعر؟»
  // معنى كلمة: من حواشي الديوان
  for (const p of d.poems) for (const x of p.notes) if (keys.some(k => k.length > 2 && bare(norm(x.word)).split(' ').some(w => bare(w) === k))) out.glossary.push({ p, x });
  // قصيدة باسمها، أو على بحر
  for (const p of d.poems) { const t = norm(p.title), m = bare(norm(p.meter)); if ((t.length > 3 && n.includes(t)) || (/بحر|وزن|علي/.test(n) && keys.some(k => m.split(' ').some(z => bare(z) === k))) || (/قصيد|قصائد/.test(n) && keys.some(k => (p.analysis?.themes || []).some(z => words(z).map(bare).includes(k))))) out.poems.push(p); }
  if (out.poems.length && d.poems.some(p => keys.includes(bare(norm(p.meter)).split(' ').at(-1)) || keys.includes(bare(norm(p.meter).split(' ').at(-1))))) return out;
  // أبيات: اللفظ نفسه أولًا ثم حقله الدلالي
  const syn = new Set(keys.flatMap(k => Object.entries(FIELDS).filter(([f, l]) => bare(norm(f)) === k || l.split(' ').includes(k)).flatMap(([, l]) => l.split(' '))).filter(s => !keys.includes(s))), fld = keys.map(k => Object.keys(FIELDS).find(f => bare(norm(f)) === k || FIELDS[f].split(' ').includes(k))).filter(Boolean);
  if (/معني|معناها/.test(n) && out.glossary.length) return out;
  for (const p of d.poems) p.verses.forEach((v, i) => { const vw = words(v.s + ' ' + v.a), a = keys.filter(k => has(vw, k)), b = [...syn].filter(k => has(vw, k)); const sc = a.length * 5 + Math.min(2, b.length) + (a.length && (p.analysis?.themes || []).some(t => fld.some(f => t.includes(f))) ? 1 : 0); if (sc > 1 || (b.length && !keys.some(k => k.length > 3 && false) && sc)) out.verses.push({ p, i, sc, hit: a[0] || b[0] }); });
  out.verses.sort((a, b) => b.sc - a.sc || a.p.order - b.p.order); const seen = {}; out.total = out.verses.length;
  out.verses = out.verses.filter(x => (seen[x.p.id] = (seen[x.p.id] || 0) + 1) <= 3).slice(0, 24); out.field = fld[0]; return out;
}
