// Profil README'sinin görselleri: başlık ve katkı kartı, açık ve koyu temada.
//   GITHUB_TOKEN=... node scripts/build.mjs            gerçek katkı takvimiyle
//   node scripts/build.mjs --demo --out ./preview      örnek veriyle (yalnızca önizleme)
// Bağımlılık yok. Yazılar scripts/glyphs.json'daki harf çizimleriyle dizilir (make_glyphs.py),
// böylece her işletim sisteminde aynı görünür. Katkı takvimi GitHub GraphQL'den; profilde
// "Private contributions" açıksa gizli depolardaki katkılar da sayılır (yalnızca sayı).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const LOGIN = process.env.PROFILE_LOGIN || 'NeoRoyal';
const args = process.argv.slice(2);
const DEMO = args.includes('--demo');
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'assets';
const FONTS = JSON.parse(await readFile(join(HERE, 'glyphs.json'), 'utf8'));

const PALETTE = {
  light: { paper: '#f4f1ea', ink: '#18181b', soft: '#4a4843', muted: '#8a857a', rule: '#d8d2c4', grid: '#e4dfd3',
    accent: '#4f3fc7', heat: ['#e7e2d6', '#d2cbef', '#a698ea', '#7563db', '#4f3fc7'] },
  dark: { paper: '#121316', ink: '#ecebe6', soft: '#bdbab2', muted: '#86837b', rule: '#2c2d33', grid: '#1f2025',
    accent: '#a497ff', heat: ['#1e1f24', '#2c2852', '#433896', '#6a5ad8', '#a497ff'] },
};

// ------------------------------------------------------------------ dizgi
// Bir satırı harf çizimleriyle dizer. anchor: start | end | middle. tracking: em cinsinden harf aralığı.
let USED = new Map(); // bu SVG'de kullanılan harfler: bir kez <defs>'e yazılır, <use> ile tekrar kullanılır
function type(font, str, size, x, y, fill, { anchor = 'start', tracking = 0 } = {}) {
  const f = FONTS[font], s = size / f.upm, chars = [...str];
  let pen = 0, uses = '';
  chars.forEach((ch, i) => {
    const key = f.glyphs[ch] ? ch : '?', g = f.glyphs[key];
    if (g.d) {
      const id = `${font[0]}${font.length}-${key.codePointAt(0)}`;
      USED.set(id, g.d);
      uses += `<use href="#${id}"${pen ? ` x="${Math.round(pen)}"` : ''}/>`;
    }
    pen += g.w + (f.kern[ch + (chars[i + 1] ?? '')] || 0) + (i < chars.length - 1 ? tracking * f.upm : 0);
  });
  const w = pen * s, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return { w, svg: `<g fill="${fill}" transform="translate(${r(x0)} ${r(y)}) scale(${r(s, 5)} ${r(-s, 5)})">${uses}</g>` };
}
function defs() {
  const out = `<defs>${[...USED].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')}</defs>`;
  USED = new Map();
  return out;
}
const r = (v, d = 2) => +v.toFixed(d);
// Birden çok yazı tipiyle tek satır: [[font, metin], …]
function typeRun(parts, size, x, y, fill) {
  let pen = x, svg = '';
  for (const [font, str, color] of parts) { const t = type(font, str, size, pen, y, color || fill); svg += t.svg; pen += t.w; }
  return { w: pen - x, svg };
}

// ------------------------------------------------------------------ başlık
// Sağda rota: Gəncə (okul) → Louisiana (FLEX yılı) → Eskişehir (bugün), gerçek koordinatlarla.
const PLACES = [
  { key: 'ganja', name: 'Gəncə', note: 'school', lon: 46.36, lat: 40.68, dx: 12, dy: 3, anchor: 'start' },
  { key: 'la', name: 'Louisiana', note: 'FLEX year', lon: -91.9, lat: 30.98, dx: -4, dy: 22, anchor: 'start' },
  { key: 'esk', name: 'Eskişehir', note: 'now', lon: 30.52, lat: 39.78, dx: 0, dy: 26, anchor: 'middle' },
];

function header(theme) {
  const c = PALETTE[theme], W = 1000, H = 330, M = 48;
  const map = { x0: 604, x1: 896, y0: 96, y1: 262, lon0: -100, lon1: 52, lat0: 24, lat1: 50 };
  const px = (lon) => map.x0 + ((lon - map.lon0) / (map.lon1 - map.lon0)) * (map.x1 - map.x0);
  const py = (lat) => map.y1 - ((lat - map.lat0) / (map.lat1 - map.lat0)) * (map.y1 - map.y0);
  const P = Object.fromEntries(PLACES.map((p) => [p.key, { ...p, x: px(p.lon), y: py(p.lat) }]));

  // ızgara: 30°'lik boylamlar, 30° ve 45° enlemleri
  let grid = '';
  for (let lon = -90; lon <= 30; lon += 30) grid += `<line x1="${r(px(lon))}" y1="${map.y0 - 6}" x2="${r(px(lon))}" y2="${map.y1 + 6}"/>`;
  for (const lat of [30, 45]) grid += `<line x1="${map.x0}" y1="${r(py(lat))}" x2="${map.x1}" y2="${r(py(lat))}"/>`;
  const gridLabels = [-90, -60, -30, 0, 30].map((lon) =>
    type('mono', `${Math.abs(lon)}°${lon < 0 ? 'W' : lon > 0 ? 'E' : ''}`, 8.5, px(lon) + 3, map.y1 + 4, c.muted).svg).join('');

  const g = P.ganja, l = P.la, e = P.esk;
  const arc1 = `M${r(g.x)} ${r(g.y)} Q${r((g.x + l.x) / 2)} ${r(map.y0 - 70)} ${r(l.x)} ${r(l.y)}`;
  const arc2 = `M${r(l.x)} ${r(l.y)} Q${r((l.x + e.x) / 2)} ${r(map.y0 - 6)} ${r(e.x)} ${r(e.y)}`;

  const labels = PLACES.map((p) => {
    const q = P[p.key], anchor = p.anchor, lx = q.x + p.dx, y = q.y + p.dy;
    return type('monoMedium', p.name, 11.5, lx, y, c.ink, { anchor }).svg
      + type('mono', p.note, 10, lx, y + 14, c.muted, { anchor }).svg;
  }).join('');

  const name = typeRun([['serif', 'Royal '], ['serifItalic', 'Hasanov']], 108, M - 4, 184, c.ink);
  const line1 = type('serif', 'Builds data tools at Faydam İnovasyon.', 25, M, 228, c.soft);
  const line2 = type('mono', 'Founder of NeoDerslik  /  Anadolu University', 11.5, M, 258, c.muted, { tracking: 0.02 });
  const topL = type('mono', 'SOFTWARE DEVELOPER', 10.5, M, 42, c.ink, { tracking: 0.14 });
  const topR = type('mono', 'ESKİŞEHİR, TR   39°47′N 30°31′E'.replace('′', "'").replace('′', "'"), 10.5, W - M, 42, c.muted, { anchor: 'end', tracking: 0.14 });
  const cap = type('mono', 'ROUTE SO FAR', 9.5, map.x0, H - 26, c.muted, { tracking: 0.14 });
  const capR = type('mono', 'GƏNCƏ  →  LOUISIANA  →  ESKİŞEHİR', 9.5, W - M, H - 26, c.muted, { anchor: 'end', tracking: 0.14 });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">Royal Hasanov</title>
  <desc id="d">Software developer. Builds data tools at Faydam İnovasyon. Founder of NeoDerslik, student at Anadolu University. Route so far: Gəncə, Louisiana, Eskişehir.</desc>
  <style>
    .arc{fill:none;stroke:${c.accent};stroke-width:1.4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:0}
    .a1{animation:draw 1.8s .3s cubic-bezier(.45,0,.2,1) both}
    .a2{animation:draw 1.6s 2.1s cubic-bezier(.45,0,.2,1) both}
    @keyframes draw{from{stroke-dashoffset:1}}
    .pin{animation:pin .4s both}
    .p2{animation-delay:2.05s}.p3{animation-delay:3.6s}
    @keyframes pin{from{opacity:0}}
    .ring{fill:none;stroke:${c.accent};stroke-width:1;transform-box:fill-box;transform-origin:center;animation:ring 3.2s 3.8s ease-out infinite both}
    @keyframes ring{0%{transform:scale(.6);opacity:.9}70%,100%{transform:scale(3.2);opacity:0}}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}.ring{opacity:0}}
  </style>
  <rect width="${W}" height="${H}" fill="${c.paper}"/>
  <g stroke="${c.rule}" stroke-width="1"><line x1="${M}" y1="58" x2="${W - M}" y2="58"/><line x1="${M}" y1="${H - 48}" x2="${W - M}" y2="${H - 48}"/>
    <line x1="${map.x0 - 28}" y1="72" x2="${map.x0 - 28}" y2="${H - 62}"/></g>
  ${topL.svg}${topR.svg}
  ${name.svg}
  ${line1.svg}${line2.svg}
  <g stroke="${c.grid}" stroke-width="1" stroke-dasharray="2 4">${grid}</g>
  ${gridLabels}
  <path class="arc a1" pathLength="1" d="${arc1}"/>
  <path class="arc a2" pathLength="1" d="${arc2}"/>
  <circle class="pin" cx="${r(g.x)}" cy="${r(g.y)}" r="3.2" fill="${c.ink}"/>
  <circle class="pin p2" cx="${r(l.x)}" cy="${r(l.y)}" r="3.2" fill="${c.ink}"/>
  <circle class="ring" cx="${r(e.x)}" cy="${r(e.y)}" r="4"/>
  <circle class="pin p3" cx="${r(e.x)}" cy="${r(e.y)}" r="4" fill="${c.accent}"/>
  ${labels}
  ${cap.svg}${capR.svg}
  ${defs()}
</svg>
`;
}

// ------------------------------------------------------------------ katkı kartı
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WD = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

async function calendar() {
  if (DEMO) {
    const weeks = [], end = new Date(); let seed = 7, w = [];
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const start = new Date(end); start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());
    for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const c = rnd() < (d.getUTCMonth() >= 7 ? 0.85 : 0.45) ? Math.floor(rnd() * 14) + 1 : 0;
      w.push({ date: d.toISOString().slice(0, 10), contributionCount: c, weekday: d.getUTCDay(),
        contributionLevel: ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'][c && Math.min(4, 1 + Math.floor(c / 4))] });
      if (d.getUTCDay() === 6) { weeks.push({ contributionDays: w }); w = []; }
    }
    if (w.length) weeks.push({ contributionDays: w });
    return { weeks };
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN yok (önizleme için --demo)');
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    weeks{contributionDays{date contributionCount weekday contributionLevel}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const j = await res.json();
  if (!res.ok || j.errors) throw new Error(JSON.stringify(j.errors || j));
  return j.data.user.contributionsCollection.contributionCalendar;
}

function stats(cal) {
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const total = days.reduce((s, d) => s + d.contributionCount, 0);
  let longest = 0, run = 0;
  for (const d of days) { run = d.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1, current = 0;
  if (i >= 0 && !days[i].contributionCount) i--; // bugün henüz bir şey yoksa seri dünden sayılır
  for (; i >= 0 && days[i].contributionCount; i--) current++;
  const best = days.reduce((b, d) => (d.contributionCount > b.contributionCount ? d : b), days[0]);
  const byWd = Array(7).fill(0); days.forEach((d) => (byWd[d.weekday] += d.contributionCount));
  return { total, longest, current, best, topWd: byWd.indexOf(Math.max(...byWd)), active: days.filter((d) => d.contributionCount).length };
}

const dayMon = (iso) => { const d = new Date(iso + 'T00:00:00Z'); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };

function card(cal, theme, updated) {
  const c = PALETTE[theme], s = stats(cal), W = 1000, M = 48;
  const weeks = cal.weeks.slice(-53), cell = 12, step = 16.7, gy = 208;
  const ox = M + (W - 2 * M - (weeks.length * step - (step - cell))) / 2;
  const H = gy + 7 * step + 62;

  const figs = [
    [s.total.toLocaleString('en-US'), 'contributions', c.accent],
    [String(s.longest), s.longest === 1 ? 'day, longest streak' : 'days, longest streak', c.ink],
    [String(s.current), s.current === 1 ? 'day, current streak' : 'days, current streak', c.ink],
    [s.best?.contributionCount ? String(s.best.contributionCount) : '0',
      s.best?.contributionCount ? `on ${dayMon(s.best.date)}, the busiest day` : 'busiest day', c.ink],
  ];
  const colW = (W - 2 * M) / 4;
  let figSvg = '';
  figs.forEach(([v, cap, col], i) => {
    const x = M + i * colW + (i ? 22 : 0);
    if (i) figSvg += `<line x1="${r(M + i * colW)}" y1="82" x2="${r(M + i * colW)}" y2="160" stroke="${c.rule}"/>`;
    figSvg += type('serif', v, 64, x - 2, 136, col).svg + type('mono', cap, 10.5, x, 158, c.muted).svg;
  });

  let lastM = -1; const labels = [];
  const cells = weeks.map((w, wi) => {
    const m = new Date(w.contributionDays[0].date + 'T00:00:00Z').getUTCMonth();
    if (m !== lastM && wi < weeks.length - 2) {
      if (labels.length && wi - labels.at(-1).wi < 3) labels.pop(); // takvimin başındaki yarım ay
      labels.push({ wi, m }); lastM = m;
    }
    return w.contributionDays.map((d) => {
      const lv = LEVEL[d.contributionLevel] ?? (d.contributionCount ? 2 : 0);
      return `<rect x="${r(ox + wi * step)}" y="${r(gy + d.weekday * step)}" width="${cell}" height="${cell}" rx="1.5" fill="${c.heat[lv]}"><title>${d.contributionCount} on ${d.date}</title></rect>`;
    }).join('');
  }).join('');
  const months = labels.map(({ wi, m }) => type('mono', MON[m], 9.5, ox + wi * step, gy - 9, c.muted).svg).join('');
  const days = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']].map(([d, n]) => type('mono', n, 9, ox - 8, gy + d * step + 10, c.muted, { anchor: 'end' }).svg).join('');
  const legend = c.heat.map((col, i) => `<rect x="${W - M - 5 * 16 + i * 16 + 4}" y="${H - 34}" width="${cell}" height="${cell}" rx="1.5" fill="${col}"/>`).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">${s.total.toLocaleString('en-US')} contributions in the last 12 months, public and private. Longest streak ${s.longest} days, current streak ${s.current} days.</title>
  <rect width="${W}" height="${H}" fill="${c.paper}"/>
  <g stroke="${c.rule}"><line x1="${M}" y1="58" x2="${W - M}" y2="58"/></g>
  ${type('mono', 'LAST 12 MONTHS', 10.5, M, 42, c.ink, { tracking: 0.14 }).svg}
  ${type('mono', `PUBLIC + PRIVATE REPOSITORIES   UPDATED ${dayMon(updated).toUpperCase()}`, 10.5, W - M, 42, c.muted, { anchor: 'end', tracking: 0.14 }).svg}
  ${figSvg}
  ${months}${days}
  ${cells}
  ${type('mono', s.total ? `Most active on ${WD[s.topWd]}, ${s.active} active days` : 'No activity yet', 10, M, H - 24, c.muted).svg}
  ${type('mono', 'less', 9.5, W - M - 5 * 16 - 4, H - 24, c.muted, { anchor: 'end' }).svg}
  ${legend}
  ${type('mono', 'more', 9.5, W - M + 6, H - 24, c.muted, { anchor: 'start' }).svg}
  ${defs()}
</svg>
`;
}

await mkdir(OUT, { recursive: true });
const cal = await calendar();
const updated = new Date().toISOString().slice(0, 10);
for (const th of Object.keys(PALETTE)) {
  await writeFile(join(OUT, `header-${th}.svg`), header(th));
  await writeFile(join(OUT, `activity-${th}.svg`), card(cal, th, updated));
}
const s = stats(cal);
console.log(`${OUT}: header-{light,dark}.svg, activity-{light,dark}.svg · ${s.total} katkı, seri ${s.current}/${s.longest}`);
