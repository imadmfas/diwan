// صيغة التحرير النصية: سطر للصدر وسطر للعجز، و*** بين المقاطع، و[^١] بعد الكلمة ذات الحاشية
export function toText(p) {
  const ins = (v, h, t) => { const ns = (p.notes || []).map((n, i) => [n, i + 1]).filter(([n]) => n.v === v && n.h === h).sort((a, b) => b[0].at - a[0].at); for (const [n, k] of ns) t = t.slice(0, n.at) + `[^${k}]` + t.slice(n.at); return t; };
  return { text: p.verses.map((v, i) => (v.break ? '***\n' : '') + ins(i, 0, v.s) + '\n' + ins(i, 1, v.a)).join('\n'), notes: (p.notes || []).map((n, i) => `${i + 1} | ${n.word} | ${n.text}`).join('\n') };
}
const lat = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
export function fromText(text, notesText) {
  const verses = [], notes = [], N = {}, seen = new Set(); let half = null, brk = false;
  for (const l of notesText.split('\n').filter(x => x.trim())) { const [k, w, ...t] = l.split('|').map(x => x.trim()); if (!w || !t.length) throw Error(`سطر الحاشية غير مكتمل: ${l}`); N[lat(k)] = { word: w, text: t.join(' | ') }; }
  for (let line of text.split('\n')) {
    line = line.trim(); if (!line) continue;
    if (/^[*\s]+$/.test(line)) { if (half !== null) throw Error('فاصل المقطع جاء بين صدر وعجزه.'); brk = true; continue; }
    let clean = '', pos = 0; for (const m of line.matchAll(/\[\^([0-9٠-٩]+)\]/g)) { clean += line.slice(pos, m.index); pos = m.index + m[0].length; const k = lat(m[1]); if (!N[k]) throw Error(`الحاشية ${m[1]} لا نص لها.`); if (seen.has(k)) throw Error(`الحاشية ${m[1]} مكررة.`); seen.add(k); notes.push({ v: verses.length, h: half === null ? 0 : 1, at: clean.length, ...N[k] }); }
    clean += line.slice(pos);
    if (half === null) half = clean; else { const v = { s: half, a: clean }; if (brk) { v.break = true; brk = false; } verses.push(v); half = null; }
  }
  if (half !== null) throw Error(`البيت الأخير ينقصه العجز: ${half}`); if (!verses.length) throw Error('لا توجد أبيات.');
  const un = Object.keys(N).filter(k => !seen.has(k)); if (un.length) throw Error(`حواشٍ بلا موضع في النص: ${un.join('، ')}`);
  return { verses, notes };
}
