// Profil README'sinin görsellerini üretir: hareketli başlık ve katkı kartı (açık + koyu).
//   GITHUB_TOKEN=... node scripts/build.mjs            gerçek katkı takvimiyle
//   node scripts/build.mjs --demo --out ./preview      örnek veriyle (yalnızca önizleme)
// Bağımlılık yok (Node 20+). Katkı takvimi GitHub GraphQL'den: profilde "Private contributions"
// açıksa gizli depolardaki katkılar da sayıya girer (ayrıntısı görünmez, yalnızca sayı).
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const LOGIN = process.env.PROFILE_LOGIN || 'NeoRoyal';
const args = process.argv.slice(2);
const DEMO = args.includes('--demo');
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'assets';

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (n) => n.toLocaleString('en-US');

// ---------------------------------------------------------------- başlık
const PHRASES = [
  'Software developer at Faydam İnovasyon',
  'Data pipelines · FastAPI · React · DuckDB',
  'Self-healing drone mesh on ESP32',
  'Competitive programming instructor',
  'CTF team captain · JunctionX Baku 2nd',
];
// Düz renkler (gradyan yok)
const HC = { bg: '#15122b', grid: '#ffffff', text: '#ffffff', type: '#d8dcff', accent: '#9d8cff', mint: '#7ee0c3',
  link: '#3b3570', node: '#201b45', muted: '#8f88c0', down: '#ff7a8a' };

// Sağda NeoWeave'in ağı: paket A → B → D → F gider; B düşer; paket A → C → E → F yoluyla yine ulaşır.
const NODES = { A: [652, 122], B: [742, 62], C: [748, 184], D: [846, 92], E: [858, 196], F: [940, 136] };
const LINKS = ['AB', 'AC', 'BC', 'BD', 'CD', 'CE', 'DE', 'DF', 'EF'];
const ROUTE1 = 'ABDF', ROUTE2 = 'ACEF';

function header() {
  const W = 1000, H = 260, T = 18, slot = 100 / PHRASES.length;
  const fs = 20, cw = fs * 0.6, x0 = 90, y0 = 196;
  // Harf harf yazma: her harfin fill-opacity'si kendi anında açılır / kapanır. (clipPath içindeki
  // animasyonlar Chrome'da işlemiyor; tspan'da opacity değil fill-opacity geçerli.)
  let css = '.ch{fill-opacity:0}.ch.f{fill-opacity:1}', phrases = '';
  PHRASES.forEach((p, i) => {
    const chars = [...p], n = chars.length, w = Math.round(n * cw);
    const a = (v) => (v + i * slot).toFixed(2);
    const tspans = chars.map((ch, j) => {
      const on = a(slot * 0.3 * (j + 1) / n), off = a(slot * (0.82 + 0.13 * (n - j) / n));
      css += `@keyframes h${i}_${j}{0%{fill-opacity:0}${on}%{fill-opacity:1}${off}%{fill-opacity:0}}`;
      return `<tspan class="ch${i ? '' : ' f'}" style="animation:h${i}_${j} ${T}s step-end infinite">${esc(ch)}</tspan>`;
    }).join('');
    css += `
    @keyframes c${i}{0%,${a(0)}%{transform:translateX(0);opacity:${i ? 0 : 1};animation-timing-function:steps(${n},end)}
      ${a(0.01)}%{opacity:1}${a(slot * 0.3)}%{transform:translateX(${w}px)}
      ${a(slot * 0.82)}%{transform:translateX(${w}px);animation-timing-function:steps(${n},end)}
      ${a(slot * 0.95)}%{transform:translateX(0);opacity:1}${a(slot * 0.99)}%,100%{opacity:0}}
    #k${i}{animation:c${i} ${T}s infinite}`;
    phrases += `
    <text xml:space="preserve" x="${x0}" y="${y0}" font-family="${MONO}" font-size="${fs}" fill="${HC.type}" textLength="${w}" lengthAdjust="spacingAndGlyphs">${tspans}</text>
    <g id="k${i}"${i ? ' opacity="0"' : ''}><rect class="blink" x="${x0 + 2}" y="${y0 - 17}" width="10" height="22" rx="1.5" fill="${HC.mint}"/></g>`;
  });

  const pt = (k) => NODES[k].join(' ');
  const route = (r) => 'M' + [...r].map(pt).join(' L');
  const links = LINKS.map((l) => `<line class="${l.includes('B') ? 'lb' : ''}" x1="${NODES[l[0]][0]}" y1="${NODES[l[0]][1]}" x2="${NODES[l[1]][0]}" y2="${NODES[l[1]][1]}"/>`).join('');
  const nodes = Object.entries(NODES).map(([k, [x, y]]) =>
    `<g class="${k === 'B' ? 'nb' : ''}"><circle cx="${x}" cy="${y}" r="9" fill="${HC.node}" stroke="${HC.accent}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="2.6" fill="${HC.accent}"/></g>`).join('');
  const [bx, by] = NODES.B;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="ttl desc">
  <title id="ttl">Royal Hasanov · neoroyal</title>
  <desc id="desc">${PHRASES.map(esc).join('. ')}. On the right, a mesh network: a packet travels from node to node, one node drops out, and the packet takes another route.</desc>
  <defs>
    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${HC.grid}"/></pattern>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  </defs>
  <style>
    .blink{animation:blink 1s steps(1) infinite}
    @keyframes blink{50%{opacity:0}}
    .rise{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
    .rise2{animation:rise .9s .15s cubic-bezier(.2,.7,.2,1) both}
    @keyframes rise{from{opacity:0;transform:translateY(12px)}}
    ${css}
    /* ağ: 10 sn'lik döngü. 0–34 paket üst yoldan, 38 B düşer, 44–80 paket alt yoldan, 92 B geri gelir */
    .r1,.r2{fill:none;stroke:${HC.mint};stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
    .r1{animation:r1 10s linear infinite}.r2{animation:r2 10s linear infinite}
    @keyframes r1{0%{stroke-dashoffset:1;opacity:1}30%{stroke-dashoffset:0;opacity:1}36%,100%{stroke-dashoffset:0;opacity:0}}
    @keyframes r2{0%,44%{stroke-dashoffset:1;opacity:1}76%{stroke-dashoffset:0;opacity:1}84%,100%{stroke-dashoffset:0;opacity:0}}
    .p1,.p2{offset-rotate:0deg}
    .p1{offset-path:path('${route(ROUTE1)}');animation:p1 10s linear infinite}
    .p2{offset-path:path('${route(ROUTE2)}');animation:p2 10s linear infinite}
    @keyframes p1{0%{offset-distance:0%;opacity:1}30%{offset-distance:100%;opacity:1}33%,100%{offset-distance:100%;opacity:0}}
    @keyframes p2{0%,43%{offset-distance:0%;opacity:0}44%{opacity:1}76%{offset-distance:100%;opacity:1}79%,100%{offset-distance:100%;opacity:0}}
    .nb,.lb{animation:down 10s step-end infinite}
    @keyframes down{0%{opacity:1}38%{opacity:.22}92%{opacity:1}}
    .x{opacity:0;animation:x 10s step-end infinite}
    @keyframes x{0%{opacity:0}38%{opacity:1}92%{opacity:0}}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}.p1,.p2{opacity:0}}
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${HC.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#grid)" opacity=".05"/>
    <g stroke="${HC.link}" stroke-width="1.5">${links}</g>
    <path class="r1" pathLength="1" d="${route(ROUTE1)}"/>
    <path class="r2" pathLength="1" d="${route(ROUTE2)}"/>
    ${nodes}
    <g class="x" stroke="${HC.down}" stroke-width="2" stroke-linecap="round"><line x1="${bx - 5}" y1="${by - 5}" x2="${bx + 5}" y2="${by + 5}"/><line x1="${bx + 5}" y1="${by - 5}" x2="${bx - 5}" y2="${by + 5}"/></g>
    <circle class="p1" r="5" fill="${HC.mint}"/>
    <circle class="p2" r="5" fill="${HC.mint}"/>
    <text x="796" y="244" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${HC.muted}" letter-spacing=".5">self-healing mesh · ESP-NOW · AES-256-GCM</text>
    <g class="rise"><text x="64" y="84" font-family="${MONO}" font-size="16" fill="${HC.accent}" letter-spacing="1">~/neoroyal</text>
      <text x="62" y="144" font-family="${FONT}" font-size="56" font-weight="800" fill="${HC.text}" letter-spacing="-1">Royal Hasanov</text></g>
    <g class="rise2"><text x="64" y="${y0}" font-family="${MONO}" font-size="${fs}" fill="${HC.mint}" font-weight="700">&gt;</text>
    ${phrases}</g>
  </g>
</svg>
`;
}

// ---------------------------------------------------------------- katkı kartı
const THEMES = {
  dark: { bg: '#0d1117', border: '#30363d', text: '#e6edf3', muted: '#8b949e', accent: '#9d8cff', tile: '#161b22',
    levels: ['#1b1f2a', '#2f2770', '#4b3aa8', '#6959cd', '#a99cff'] },
  light: { bg: '#ffffff', border: '#d0d7de', text: '#1f2328', muted: '#656d76', accent: '#5a48c7', tile: '#f6f8fa',
    levels: ['#ebedf0', '#d9d3ff', '#b2a5ff', '#7c6be0', '#4f3dbf'] },
};
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const WD = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

async function calendar() {
  if (DEMO) {
    const weeks = [], end = new Date(); let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const start = new Date(end); start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());
    for (let d = new Date(start), w = []; d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const busy = d.getUTCMonth() >= 7 ? 0.85 : 0.45;
      const c = rnd() < busy ? Math.floor(rnd() * 14) + 1 : 0;
      w.push({ date: d.toISOString().slice(0, 10), contributionCount: c, weekday: d.getUTCDay(),
        contributionLevel: c === 0 ? 'NONE' : c < 4 ? 'FIRST_QUARTILE' : c < 7 ? 'SECOND_QUARTILE' : c < 11 ? 'THIRD_QUARTILE' : 'FOURTH_QUARTILE' });
      if (d.getUTCDay() === 6) { weeks.push({ contributionDays: w }); w = []; }
      else if (+d + 864e5 > +end) weeks.push({ contributionDays: w });
    }
    return { weeks };
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN yok (önizleme için --demo)');
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    weeks{contributionDays{date contributionCount weekday contributionLevel}}}}}}`;
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors || j));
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
  const topWd = byWd.indexOf(Math.max(...byWd));
  const active = days.filter((d) => d.contributionCount).length;
  return { days, total, longest, current, best, topWd, active };
}

function card(cal, theme, updated) {
  const t = THEMES[theme], s = stats(cal);
  const W = 1000, cell = 13, gap = 3, step = cell + gap, gx = 40, gy = 196;
  const weeks = cal.weeks.slice(-53);
  const gw = weeks.length * step - gap, ox = gx + Math.round((W - 2 * gx - gw) / 2);
  const H = gy + 7 * step + 46;

  const tiles = [
    ['Contributions', fmt(s.total), 'in the last 12 months'],
    ['Current streak', `${s.current} ${s.current === 1 ? 'day' : 'days'}`, s.current ? 'and counting' : 'starts with the next commit'],
    ['Longest streak', `${s.longest} ${s.longest === 1 ? 'day' : 'days'}`, `${s.active} active days`],
    ['Best day', s.best?.contributionCount ? `${s.best.contributionCount}` : '—',
      s.best?.contributionCount ? `${new Date(s.best.date + 'T00:00:00Z').toUTCString().slice(5, 16)} · most on ${WD[s.topWd]}` : 'no data yet'],
  ];
  const tw = (W - 2 * gx - 3 * 16) / 4;
  const tileSvg = tiles.map(([k, v, sub], i) => {
    const x = gx + i * (tw + 16);
    return `<g class="up" style="animation-delay:${0.08 * i}s">
      <rect x="${x}" y="62" width="${tw}" height="104" rx="12" fill="${t.tile}" stroke="${t.border}"/>
      <text x="${x + 18}" y="90" font-size="13" fill="${t.muted}" font-weight="600" letter-spacing=".4">${esc(k.toUpperCase())}</text>
      <text x="${x + 18}" y="130" font-size="30" font-weight="800" fill="${i === 0 ? t.accent : t.text}">${esc(v)}</text>
      <text x="${x + 18}" y="152" font-size="12.5" fill="${t.muted}">${esc(sub)}</text></g>`;
  }).join('');

  let lastM = -1; const labels = [];
  const cells = weeks.map((w, wi) => {
    const first = w.contributionDays[0];
    const m = new Date(first.date + 'T00:00:00Z').getUTCMonth();
    if (m !== lastM && wi < weeks.length - 2) {
      // önceki etiket 3 haftadan yakınsa (takvimin başındaki yarım ay) onu at
      if (labels.length && wi - labels.at(-1).wi < 3) labels.pop();
      labels.push({ wi, m }); lastM = m;
    }
    return w.contributionDays.map((d) => {
      const lv = LEVEL[d.contributionLevel] ?? (d.contributionCount ? 2 : 0);
      return `<rect class="c" style="animation-delay:${(wi * 0.018 + d.weekday * 0.03).toFixed(3)}s" x="${ox + wi * step}" y="${gy + d.weekday * step}" width="${cell}" height="${cell}" rx="3" fill="${t.levels[lv]}"><title>${d.contributionCount} on ${d.date}</title></rect>`;
    }).join('');
  }).join('');
  const months = labels.map(({ wi, m }) => `<text x="${ox + wi * step}" y="${gy - 10}" font-size="11.5" fill="${t.muted}">${MON[m]}</text>`).join('');
  const legend = t.levels.map((c, i) => `<rect x="${W - gx - 5 * 17 + i * 17 - 34}" y="${H - 30}" width="12" height="12" rx="3" fill="${c}"/>`).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-labelledby="ttl">
  <title id="ttl">${fmt(s.total)} contributions in the last 12 months. Current streak ${s.current} days, longest streak ${s.longest} days.</title>
  <style>
    .up{animation:up .7s cubic-bezier(.2,.7,.2,1) both}
    @keyframes up{from{opacity:0;transform:translateY(10px)}}
    .c{animation:pop .5s ease-out both}
    @keyframes pop{from{opacity:0}}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}}
  </style>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
  <text x="${gx}" y="40" font-size="17" font-weight="700" fill="${t.text}">Last 12 months</text>
  <text x="${gx + 128}" y="40" font-size="13" fill="${t.muted}">public and private repositories</text>
  <text x="${W - gx}" y="40" font-size="12" fill="${t.muted}" text-anchor="end">updated ${esc(updated)}</text>
  ${tileSvg}
  ${months}
  ${cells}
  <text x="${W - gx - 5 * 17 - 40}" y="${H - 20}" font-size="11.5" fill="${t.muted}" text-anchor="end">Less</text>
  ${legend}
  <text x="${W - gx}" y="${H - 20}" font-size="11.5" fill="${t.muted}" text-anchor="end">More</text>
</svg>
`;
}

await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'header.svg'), header());
const cal = await calendar();
const updated = new Date().toISOString().slice(0, 10);
for (const th of Object.keys(THEMES)) await writeFile(join(OUT, `activity-${th}.svg`), card(cal, th, updated));
const s = stats(cal);
console.log(`${OUT}: header.svg, activity-dark.svg, activity-light.svg · ${s.total} katkı, seri ${s.current}/${s.longest}`);
