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
  'Data pipelines · APIs · dashboards',
  'Drone mesh networks on ESP32',
  'Competitive programmer & teacher',
  'CTF team captain',
];
// Düz renkler (gradyan yok)
const HC = { bg: '#15122b', grid: '#ffffff', text: '#ffffff', type: '#d8dcff', accent: '#9d8cff', lav: '#c7bfff',
  mint: '#7ee0c3', link: '#3b3570', node: '#241e4d', muted: '#8f88c0', ground: '#2c2657', down: '#ff7a8a' };

// Sağdaki hikâye (NeoWeave): baz istasyonu çökmüş, yerdeki telefon SOS gönderir, drone'lar mesajı üsse taşır.
// Bir drone düşer, sonraki mesaj başka drone'lardan geçerek yine ulaşır. 12 sn'lik döngü.
const NT = 12;
const N = { P: [662, 206], D1: [712, 128], D2: [770, 62], D3: [780, 168], D4: [864, 90], D5: [874, 176], B: [952, 196] };
const LINKS = [['P', 'D1'], ['D1', 'D2'], ['D1', 'D3'], ['D2', 'D3'], ['D2', 'D4'], ['D3', 'D4'], ['D3', 'D5'], ['D4', 'D5'], ['D4', 'B'], ['D5', 'B']];
const ROUTES = [
  { ad: 'r1', yol: ['P', 'D1', 'D2', 'D4', 'B'], bas: 6, bit: 30 },
  { ad: 'r2', yol: ['P', 'D1', 'D3', 'D5', 'B'], bas: 48, bit: 72 },
];
const DUSUS = 36, DONUS = 90; // D2 düşer / geri gelir (%)

const f2 = (v) => +v.toFixed(2);
// Paketin her düğüme varış anı (%): yol uzunluğuna göre
function varislar(r) {
  const pts = r.yol.map((k) => N[k]);
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const top = seg.reduce((a, b) => a + b, 0);
  let c = 0;
  return r.yol.map((k, i) => { if (i) c += seg[i - 1]; return [k, f2(r.bas + (r.bit - r.bas) * c / top)]; });
}
// Belirli anlarda büyüyüp sönen halka
function halkaKf(ad, anlar, sure = 6) {
  let k = '0%{transform:scale(.4);opacity:0}';
  for (const a of [...anlar].sort((x, y) => x - y)) k += `${f2(a - .01)}%{transform:scale(.4);opacity:0}${a}%{transform:scale(.4);opacity:.9}${f2(a + sure)}%{transform:scale(2);opacity:0}`;
  return `@keyframes ${ad}{${k}100%{transform:scale(2);opacity:0}}`;
}

function drone(renk = HC.lav) {
  return `<g transform="scale(1.35)">
      <line x1="-14" y1="-2" x2="14" y2="-2" stroke="${renk}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="-12" y1="-2" x2="-12" y2="-6" stroke="${renk}" stroke-width="1.5"/><line x1="12" y1="-2" x2="12" y2="-6" stroke="${renk}" stroke-width="1.5"/>
      <ellipse class="rotor" cx="-12" cy="-7" rx="7" ry="1.5" fill="${HC.mint}" fill-opacity=".75"/>
      <ellipse class="rotor rb" cx="12" cy="-7" rx="7" ry="1.5" fill="${HC.mint}" fill-opacity=".75"/>
      <rect x="-6.5" y="-4.5" width="13" height="8" rx="3" fill="${HC.node}" stroke="${renk}" stroke-width="1.5"/>
      <circle class="led" cx="0" cy="6" r="1.5" fill="${HC.mint}"/>
    </g>`;
}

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

  // ---- ağ
  const ucNokta = (k) => (k === 'P' ? [N.P[0], N.P[1] - 17] : k === 'B' ? [N.B[0], N.B[1] - 30] : N[k]);
  const yolD = (r) => 'M' + r.yol.map((k) => ucNokta(k).join(' ')).join(' L');
  let mesh = '';
  // halkalar: her düğüme paket vardığında
  const anlar = {};
  for (const r of ROUTES) for (const [k, a] of varislar(r)) (anlar[k] ||= []).push(a);
  for (const [k, list] of Object.entries(anlar)) css += halkaKf(`ring${k}`, list);
  for (const r of ROUTES) {
    css += `
    .${r.ad}{animation:${r.ad} ${NT}s linear infinite}
    @keyframes ${r.ad}{0%,${r.bas}%{stroke-dashoffset:1;opacity:1}${r.bit}%{stroke-dashoffset:0;opacity:1}${r.bit + 8}%,100%{stroke-dashoffset:0;opacity:0}}
    .p${r.ad}{offset-path:path('${yolD(r)}');offset-rotate:0deg;animation:p${r.ad} ${NT}s linear infinite}
    @keyframes p${r.ad}{0%,${f2(r.bas - .01)}%{offset-distance:0%;opacity:0}${r.bas}%{offset-distance:0%;opacity:1}${r.bit}%{offset-distance:100%;opacity:1}${r.bit + 2}%,100%{offset-distance:100%;opacity:0}}`;
  }
  const varis = ROUTES.map((r) => r.bit);
  const sos = ROUTES.map((r) => r.bas - 4);
  css += halkaKf('ringS', sos, 8);
  css += `@keyframes ok{0%{opacity:0;transform:scale(.4)}${varis.map((v) => `${f2(v - .01)}%{opacity:0;transform:scale(.4)}${v + 1}%{opacity:1;transform:scale(1.15)}${v + 2}%{transform:scale(1)}${v + 9}%{opacity:1}${v + 11}%{opacity:0}`).join('')}100%{opacity:0}}`;
  css += `@keyframes sos{0%{fill-opacity:.35}${sos.map((v) => `${f2(v - .01)}%{fill-opacity:.35}${v}%{fill-opacity:1}${v + 10}%{fill-opacity:1}${v + 12}%{fill-opacity:.35}`).join('')}100%{fill-opacity:.35}}`;

  const linkler = LINKS.map(([a, b]) => {
    const [x1, y1] = ucNokta(a), [x2, y2] = ucNokta(b);
    const yer = a === 'P' || b === 'B';
    return `<line class="ln${a === 'D2' || b === 'D2' ? ' lb' : ''}${yer ? ' yer' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');
  const halka = (k, [x, y], r = 15) => `<circle class="ring" style="animation:ring${k} ${NT}s linear infinite" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${HC.mint}" stroke-width="1.5"/>`;
  const dronlar = ['D1', 'D2', 'D3', 'D4', 'D5'].map((k, i) => {
    const [x, y] = N[k];
    return `${halka(k, [x, y])}<g transform="translate(${x} ${y})"><g class="${k === 'D2' ? 'dus' : ''}"><g class="bob" style="animation-delay:-${(i * 0.7).toFixed(1)}s">${drone()}</g></g></g>`;
  }).join('\n    ');
  const [px, py] = N.P, [bx, by] = N.B, [d2x, d2y] = N.D2;
  const G = 232; // yer çizgisi

  mesh = `
    <line x1="572" y1="${G}" x2="992" y2="${G}" stroke="${HC.ground}" stroke-width="2"/>
    <g opacity=".55" stroke="${HC.muted}" stroke-width="1.4" fill="none" stroke-linejoin="round">
      <path d="M604 ${G} L615 176 L626 ${G} M608.5 212 L621.5 212 M611.5 194 L619 194 M615 176 L615 166"/>
      <path d="M608 168 A9 9 0 0 1 622 168" stroke-dasharray="2 3"/>
    </g>
    <g stroke="${HC.down}" stroke-width="2" stroke-linecap="round"><line x1="624" y1="152" x2="632" y2="160"/><line x1="632" y1="152" x2="624" y2="160"/></g>
    <g stroke="${HC.link}" stroke-width="1.5">${linkler}</g>
    ${ROUTES.map((r) => `<path class="rt ${r.ad}" pathLength="1" d="${yolD(r)}"/>`).join('\n    ')}
    ${halka('S', [px, py - 1], 16)}
    <g transform="translate(${px} ${py})">
      <rect x="-9" y="-15" width="18" height="29" rx="3.5" fill="${HC.node}" stroke="${HC.lav}" stroke-width="1.5"/>
      <line x1="-3" y1="9.5" x2="3" y2="9.5" stroke="${HC.lav}" stroke-width="1.5" stroke-linecap="round"/>
      <text class="sos" x="0" y="2" text-anchor="middle" font-family="${MONO}" font-size="8" font-weight="700" fill="${HC.down}">SOS</text>
    </g>
    ${dronlar}
    <g class="x" stroke="${HC.down}" stroke-width="2.2" stroke-linecap="round"><line x1="${d2x - 6}" y1="${d2y - 6}" x2="${d2x + 6}" y2="${d2y + 6}"/><line x1="${d2x + 6}" y1="${d2y - 6}" x2="${d2x - 6}" y2="${d2y + 6}"/></g>
    <g transform="translate(${bx} ${by})" stroke="${HC.lav}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M-16 ${G - by} V2 L0 -9 L16 2 V${G - by}" fill="${HC.node}"/>
      <rect x="-4" y="${G - by - 12}" width="8" height="12" fill="${HC.bg}"/>
      <line x1="0" y1="-9" x2="0" y2="-26"/><circle cx="0" cy="-29" r="2.5" fill="${HC.lav}"/>
      <path d="M-8 -33 A11 11 0 0 1 8 -33" fill="none" stroke-dasharray="2 3"/>
    </g>
    ${halka('B', [bx, by - 30], 13)}
    <g class="ok"><circle cx="${bx + 20}" cy="${by - 34}" r="9" fill="${HC.mint}"/><path d="M${bx + 15.5} ${by - 34} l3 3.2 l5.5 -6" fill="none" stroke="${HC.bg}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>
    <circle class="pk pr1" r="9" fill="${HC.mint}" fill-opacity=".25"/><circle class="pk pr1" r="4.5" fill="${HC.mint}"/>
    <circle class="pk pr2" r="9" fill="${HC.mint}" fill-opacity=".25"/><circle class="pk pr2" r="4.5" fill="${HC.mint}"/>
    <text x="782" y="252" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${HC.muted}" letter-spacing=".5">self-healing drone mesh · ESP32 · ESP-NOW</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="ttl desc">
  <title id="ttl">Royal Hasanov · neoroyal</title>
  <desc id="desc">${PHRASES.map(esc).join('. ')}. On the right: the cell tower is down, a phone sends an SOS, and drones relay it to a base. One drone falls, and the next message reaches the base through other drones.</desc>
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
    .ln{stroke-dasharray:3 5;animation:flow 1.6s linear infinite}
    .ln.yer{stroke-dasharray:2 6}
    @keyframes flow{to{stroke-dashoffset:-16}}
    .rt{fill:none;stroke:${HC.mint};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
    .ring,.ok,.x{transform-box:fill-box;transform-origin:center}
    .ok{opacity:0;animation:ok ${NT}s linear infinite}
    .sos{animation:sos ${NT}s linear infinite}
    .rotor{transform-box:fill-box;transform-origin:center;animation:spin .16s linear infinite}
    .rb{animation-delay:-.08s}
    @keyframes spin{50%{transform:scaleX(.2)}}
    .led{animation:blink 1.2s steps(1) infinite}
    .bob{animation:bob 3.2s ease-in-out infinite}
    @keyframes bob{50%{transform:translateY(-4px)}}
    .dus{transform-box:fill-box;transform-origin:center;animation:dus ${NT}s linear infinite}
    @keyframes dus{0%,${DUSUS}%{transform:translate(0,0) rotate(0);opacity:1;animation-timing-function:cubic-bezier(.5,0,1,1)}
      ${DUSUS + 7}%{transform:translate(10px,70px) rotate(40deg);opacity:0}
      ${DONUS - 6}%{transform:translate(0,-40px) rotate(0);opacity:0;animation-timing-function:cubic-bezier(.2,.7,.3,1)}
      ${DONUS}%,100%{transform:translate(0,0) rotate(0);opacity:1}}
    .lb{animation:flow 1.6s linear infinite,kop ${NT}s step-end infinite}
    @keyframes kop{0%{opacity:1}${DUSUS}%{opacity:.12}${DONUS}%{opacity:1}}
    .x{opacity:0;animation:x ${NT}s linear infinite}
    @keyframes x{0%,${DUSUS}%{opacity:0;transform:scale(.4)}${DUSUS + 1}%{opacity:1;transform:scale(1.3)}${DUSUS + 3}%{transform:scale(1)}${DUSUS + 10}%{opacity:1}${DUSUS + 14}%,100%{opacity:0}}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}.pk,.ring{opacity:0}}
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${HC.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#grid)" opacity=".05"/>
    ${mesh}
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
