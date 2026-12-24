// يبني المنصة الساكنة من content/ إلى dist/. التشغيل: npm run build
// SITE_URL يغيّر العنوان (مثل https://diwan.murshiduk.com/) دون تعديل الشفرة.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { build } from 'esbuild';
import * as T from './src/templates.mjs'; import { scanPoem, rawi, qafiya, rhymeLetters } from './src/lib/arud.mjs'; import { BABS } from './src/lib/babs.mjs'; import { words, stripMarks } from './src/lib/arabic.mjs';
const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), OUT = 'dist', now = new Date().toISOString();
const site = J('content/site.json'), d = J('content/diwan.json'), pages = J('content/pages.json');
const url = (process.env.SITE_URL || site.url).replace(/\/?$/, '/'), B = new URL(url).pathname;
const P = fs.readdirSync('content/poems').filter(f => f.endsWith('.json')).map(f => J('content/poems/' + f))
  .filter(p => p.status === 'published' && (!p.publishAt || p.publishAt <= now)).sort((a, b) => a.order - b.order);
if (!P.length) throw Error('لا توجد قصائد منشورة');
const scans = {};
for (const p of P) {
  p.rawi = p.rawiFixed || rawi(p.verses.map(v => v.a));
  const sc = scanPoem(p.verses, p.meter), qf = {}; let ok = 0; for (const x of sc) { ok += !!x.s + !!x.a; const q = qafiya(x.a); if (q) qf[q] = (qf[q] || 0) + 1; }
  scans[p.id] = sc.map(x => ['s', 'a'].map(h => x[h] && x[h].map(f => [f.text, f.name, f.pat, f.change])));
  p.qafiya = Object.entries(qf).sort((a, b) => b[1] - a[1])[0]?.[0]; p.rhyme = rhymeLetters(p.verses.map(v => v.a));
  p.scan = { ok, total: p.verses.length * 2 };
  p.og = fs.existsSync(`static/og/${p.id}.jpg`) ? `og/${p.id}.jpg` : null; p.notes ??= [];
}
// ---- الإحصاءات من النص نفسه
const STOP = new Set('في من على عن الى ما لا يا قد كم كل ان لم لن هل او ام اذا كان كانت كنت انت انا هو هي هذا هذه هذي ذا ذي به بها بهم له لها لهم لك لي لنا فيه فيها فيك فينا بين عند حتى ثم مع ولا وما وقد وكم ولو لو وان فان فما فلا وفي ومن وعن بلا بي منه منها مني منا سوى غير الا الذي التي مثل كما وهو وهي ولكن لكن لكنه لكنها كان كاني كانه كانها كانما كاننا اني انه انها انني انما ليس بعد قبل يوم يوما اليوم رغم دون نحو كيف اين اي ايها ايا بكل وكل كلما وكلما فوق تحت حين اذ عليه عليها علي عليك اليه الي اليك ذاك تلك هنا هناك وان واني ولي ولم ومن بما مما فيما فمن فهل وهل فكم سوف حول ولكني لكني لكنني ولكنني ولكنه ولكنها بعض نحن هم صار صارت بات بنا عنه وليس وبين وكان تحت هما'.split(' '));
const stem = w => { let s = w.replace(/^(وال|فال|بال|كال|ال|لل)(?=..)/, ''); return s; };
const forms = {}, freq = {}; let nw = 0;
for (const p of P) for (const v of p.verses) for (const w of words(v.s + ' ' + v.a)) { nw++; if (STOP.has(w) || w.length < 3) continue; const s = stem(w); if (STOP.has(s) || s.length < 3) continue; freq[s] = (freq[s] || 0) + 1; }
// ضمّ الصورة المسبوقة بالواو أو الفاء أو الباء أو اللام إلى أصلها حين يرد الأصل مستقلًا
for (const w of Object.keys(freq)) if (/^[وفبل]/.test(w) && w.length > 4 && freq[w.slice(1)] >= 2) { freq[w.slice(1)] += freq[w]; delete freq[w]; }
const tally = f => { const o = {}; for (const p of P) for (const k of [].concat(f(p))) if (k) (o[k] ??= [0, 0]), o[k][0]++, o[k][1] += p.verses.length; return Object.entries(o).map(([k, [n, v]]) => [k, n, v]).sort((a, b) => b[1] - a[1] || b[2] - a[2]); };
const st = { verses: P.reduce((n, p) => n + p.verses.length, 0), words: nw, notes: P.reduce((n, p) => n + p.notes.length, 0), meters: tally(p => p.meter), rawis: tally(p => p.rawi.letter), themes: tally(p => p.analysis?.themes || []).map(x => x.slice(0, 2)), top: Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 14) };
// ---- الملفات
fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync('static', OUT, { recursive: true });
const wr = (f, s) => { f = path.join(OUT, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const r = await build({ entryPoints: { app: 'src/client/app.mjs' }, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: OUT + '/js', entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', metafile: true, define: { __REPO__: JSON.stringify(site.repo) }, loader: { '.json': 'json' } });
const js = Object.keys(r.metafile.outputs).find(f => /\/app-/.test(f)).slice(OUT.length + 1);
const css = (await build({ entryPoints: ['src/styles.css'], minify: true, bundle: true, write: false, external: ['*.woff2'] })).outputFiles[0].text.replaceAll('url("/fonts', `url("${B}fonts`).replaceAll('url(/fonts', `url(${B}fonts`);
const cssf = `css/s-${createHash('sha1').update(css).digest('hex').slice(0, 8)}.css`; wr(cssf, css);
wr('theme.js', fs.readFileSync('src/theme.js'));
const C = { site, d, pages, P, st, url, B, js, css: cssf, install: '', memory: J('content/memory.json') };
const html = { 'index.html': T.home(C), 'diwan/index.html': T.library(C), 'iktashif/index.html': T.discover(C), 'bahth/index.html': T.search(C), 'mukhtabar/index.html': T.lab(C), 'arqam/index.html': T.stats(C), 'shair/index.html': T.poet(C), 'maktabati/index.html': T.me(C), 'bitaqa/index.html': T.studio(C), 'ittisal/index.html': T.contact(C), '404.html': T.e404(C), 'isal/index.html': T.ask(C), 'dhakira/index.html': T.memory(C), 'dirasat/index.html': T.studiesPage(C), 'asma/index.html': T.listen(C), 'admin/index.html': T.admin(C) };
P.forEach((p, i) => html[`qasida/${p.id}/index.html`] = T.poemPage(C, p, P[i - 1], P[i + 1])); d.babs.forEach(b => html[`bab/${BABS[b.n].slug}/index.html`] = T.babPage(C, b)); pages.forEach(p => html[`${p.id}/index.html`] = T.legal(C, p));
for (const [f, s] of Object.entries(html)) wr(f, s);
wr('data/diwan.json', JSON.stringify({ title: d.title, poet: d.poet, babs: d.babs, url, featured: site.featured, today: site.poemOfDay, poems: P.map(({ status, og, story, ...p }) => ({ ...p, plain: stripMarks(p.title) })) }));
for (const [id, x] of Object.entries(scans)) wr(`data/taqti/${id}.json`, JSON.stringify(x));
wr('manifest.webmanifest', JSON.stringify({ name: 'رحلة روح، ديوان شعر', short_name: 'رحلة روح', description: 'ديوان أ.د. عماد محمد فرحان الدليمي', lang: 'ar', dir: 'rtl', start_url: B, scope: B, id: B, display: 'standalone', background_color: '#102622', theme_color: '#102622', categories: ['books', 'education'], icons: [[192, 'any'], [512, 'any'], [512, 'maskable']].map(([s, p]) => ({ src: `${B}icons/${p === 'maskable' ? 'maskable-' : ''}${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: p })), shortcuts: [['الديوان', 'diwan/'], ['البحث', 'bahth/'], ['مكتبتي', 'maktabati/']].map(([name, u]) => ({ name, url: B + u })) }));
const pub = Object.entries(html).filter(([, s]) => !s.includes('content="noindex"')).map(([f]) => url + f.replace('index.html', ''));
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pub.map(u => `<url><loc>${u}</loc></url>`).join('')}</urlset>`);
wr('robots.txt', `User-agent: *\nAllow: /\nDisallow: ${B}admin/\nSitemap: ${url}sitemap.xml\n`); wr('.nojekyll', '');
if (process.env.CNAME) wr('CNAME', process.env.CNAME);
// ---- عامل الخدمة: يحفظ الديوان كله للقراءة دون اتصال
const all = fs.readdirSync(OUT, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(OUT, path.join(e.parentPath, e.name)).replaceAll('\\', '/'));
const pre = all.filter(f => !/^(og|media|admin|art\/(?!.*(800|tall))|brand\/(?!icon|mark-white))|sitemap|robots|nojekyll|CNAME|js\/admin/.test(f)).map(f => B + f.replace(/index\.html$/, ''));
const ver = createHash('sha1'); all.sort().forEach(f => ver.update(f).update(fs.readFileSync(path.join(OUT, f))));
wr('sw.js', fs.readFileSync('src/sw.js', 'utf8').replace('__V__', ver.digest('hex').slice(0, 10)).replace('__PRE__', JSON.stringify(pre)).replace('__B__', B));
console.log(`${P.length} قصيدة، ${st.verses} بيتًا، ${st.words} كلمة، ${Object.keys(html).length} صفحة، تخزين مسبق ${pre.length} ملفًا`);
