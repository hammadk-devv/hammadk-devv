/**
 * Draws the profile's pictures as SVG, without dependencies or outside services.
 * With GITHUB_TOKEN set it first asks GitHub for the last year's contributions.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { about, languageColors, projects, stack, user } from './profile.mjs';

const here = new URL('./', import.meta.url);
const out = new URL('../assets/', import.meta.url);
const dataFile = new URL('contributions.json', here);

const THEMES = {
  dark: { bg: '#0d1117', card: '#11161d', line: '#2a313b', ink: '#e6edf3', soft: '#8b949e', dots: '#39414c', accent: '#ff6a3d', art: '#f0e6d8', levels: ['#1b222b', '#5c2715', '#9c3d1c', '#dd5629', '#ff8a5c'] },
  light: { bg: '#ffffff', card: '#faf8f4', line: '#dcd7cd', ink: '#1f2328', soft: '#626a73', dots: '#c3bdb1', accent: '#c9421a', art: '#26221d', levels: ['#ebe7df', '#fbcdb8', '#f59b75', '#e2622f', '#a8330f'] },
};

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fonts = await Promise.all([400, 700].map(async (weight) => {
  const data = (await readFile(new URL(`fonts/jetbrains-mono-latin-${weight}-normal.woff2`, here))).toString('base64');
  return `@font-face{font-family:M;font-weight:${weight};src:url(data:font/woff2;base64,${data}) format('woff2')}`;
}));

function svg(width, height, label, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(label).replace(/"/g, '&quot;')}"><style>${fonts.join('')}text{font-family:M,ui-monospace,Consolas,monospace;white-space:pre;font-variant-ligatures:none}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>\n`;
}

async function contributions() {
  if (!process.env.GITHUB_TOKEN) return JSON.parse(await readFile(dataFile, 'utf8'));
  const query = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}';
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: user } }),
  });
  const { data, errors } = await response.json();
  if (!response.ok || errors || !data?.user) throw new Error(`GitHub did not return contributions (${response.status})`);
  const days = data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => [day.date, day.contributionCount]);
  await writeFile(dataFile, JSON.stringify(days));
  return days;
}

function summarise(days) {
  let run = 0;
  let streak = 0;
  for (const [, count] of days) {
    run = count > 0 ? run + 1 : 0;
    streak = Math.max(streak, run);
  }
  return {
    total: days.reduce((sum, [, count]) => sum + count, 0),
    active: days.filter(([, count]) => count > 0).length,
    best: Math.max(...days.map(([, count]) => count)),
    streak,
  };
}

/** The terminal card: portrait and facts. `tall` stacks them for phones. */
function terminal(theme, portrait, stats, tall) {
  const c = THEMES[theme];
  const width = tall ? 520 : 1000;
  const px = tall ? 28 : 516;
  const right = width - 32;
  const size = tall ? 18 : 17;
  const step = tall ? 31 : 28;
  const char = size * 0.6;
  const rows = [];
  let y = tall ? 590 : 84;
  let order = 0;
  const later = () => `style="animation-delay:${(0.5 + order++ * 0.07).toFixed(2)}s"`;
  const heading = (text) => {
    const end = px + text.length * char + 12;
    rows.push(`<g class="i" ${later()}><text x="${px}" y="${y}" font-size="${size}" font-weight="700" fill="${c.ink}">${esc(text)}</text><path d="M${end} ${y - 5}H${right}" stroke="${c.line}"/></g>`);
    y += step;
  };
  const row = (key, value) => {
    const from = px + (key.length + 1) * char + 8;
    const to = right - value.length * char - 10;
    rows.push(`<g class="i" ${later()}><text x="${px}" y="${y}" font-size="${size}" fill="${c.accent}">${esc(key)}:</text>${to > from ? `<path d="M${from} ${y - 4}H${to}" stroke="${c.dots}" stroke-width="2" stroke-dasharray="1.5 8.7"/>` : ''}<text x="${right}" y="${y}" font-size="${size}" text-anchor="end" fill="${c.ink}">${esc(value)}</text></g>`);
    y += step;
  };
  heading('hammad@github');
  about.forEach(([k, v]) => row(k, v));
  y += 10;
  heading('stack');
  stack.forEach(([k, v]) => row(k, v));
  y += 10;
  heading('last 12 months');
  row('Contributions', stats.total.toLocaleString('en-US'));
  row('Active days', String(stats.active));
  row('Longest streak', `${stats.streak} days`);
  y += 6;
  rows.push(`<g class="i" ${later()}><text x="${px}" y="${y}" font-size="${size}" fill="${c.soft}">$</text><rect class="cur" x="${px + char * 2}" y="${y - 15}" width="${char}" height="19" fill="${c.accent}"/></g>`);
  const height = y + 34;
  const artSize = tall ? 13 : 12.4;
  const artX = tall ? (width - 52 * artSize * 0.6) / 2 : 56;
  const artStep = artSize * 0.6 / 0.643;
  const artTop = tall ? 74 : (height - portrait.length * artStep) / 2 + 31;
  const art = portrait
    .map((line, n) => `<text class="a" x="${artX}" y="${(artTop + n * artStep).toFixed(1)}" font-size="${artSize}" font-weight="700" fill="${c.art}" style="animation-delay:${(n * 0.035).toFixed(2)}s">${esc(line)}</text>`)
    .join('');
  const css = '.a,.i{animation:in .5s ease-out both}.cur{animation:blink 1.1s steps(1) infinite}@keyframes in{from{opacity:0}}@keyframes blink{50%{opacity:0}}';
  const label = `Hammad Khan. ${[...about, ...stack].map(([k, v]) => `${k}: ${v}`).join('. ')}. Last 12 months: ${stats.total} contributions on ${stats.active} days, longest streak ${stats.streak} days.`;
  const bar = `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${c.card}" stroke="${c.line}"/><path d="M0 42H${width}" stroke="${c.line}"/>${[0, 1, 2].map((n) => `<circle cx="${24 + n * 20}" cy="21" r="5.5" fill="${n === 0 ? c.accent : c.dots}"/>`).join('')}<text x="${width / 2}" y="26" font-size="13" text-anchor="middle" fill="${c.soft}">hammad@github: ~</text>`;
  return svg(width, height, label, css, bar + art + rows.join(''));
}

/** A year of contributions as a small city. */
function skyline(theme, days, stats) {
  const c = THEMES[theme];
  const w = 8.6;
  const h = 4.9;
  const width = 1000;
  const height = 480;
  const ox = 48;
  const oy = 124;
  const offset = new Date(`${days[0][0]}T00:00:00Z`).getUTCDay();
  const shade = (hex, f) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')}`;
  const level = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);
  const cells = days.map(([date, count], i) => ({ date, count, week: Math.floor((i + offset) / 7), day: (i + offset) % 7 }));
  const body = cells.map(({ date, count, week, day }) => {
    const x = ox + week * w * 1.88 + (6 - day) * w;
    const y = oy + week * h * 0.9 + day * h * 1.95;
    const z = count === 0 ? 3 : 6 + Math.sqrt(count) * 19;
    const base = c.levels[level(count)];
    const top = `M${x} ${y - z}l${w} ${h}l${-w} ${h}l${-w} ${-h}z`;
    const left = `M${x - w} ${y - z + h}l${w} ${h}v${z}l${-w} ${-h}z`;
    const side = `M${x + w} ${y - z + h}l${-w} ${h}v${z}l${w} ${-h}z`;
    const f = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(+(+n).toFixed(1)));
    return { depth: week * 0.9 + day * 1.95, svg: `<g class="b" style="animation-delay:${(week * 0.018).toFixed(2)}s"><title>${date}: ${count}</title><path d="${f(left)}" fill="${shade(base, 0.74)}"/><path d="${f(side)}" fill="${shade(base, 0.56)}"/><path d="${f(top)}" fill="${base}"/></g>` };
  }).sort((a, b) => a.depth - b.depth).map((cell) => cell.svg).join('');
  const figure = (x, y, value, text) => `<text x="${x}" y="${y}" font-size="44" font-weight="700" fill="${c.ink}" text-anchor="end">${value}</text><text x="${x}" y="${y + 25}" font-size="17" fill="${c.soft}" text-anchor="end">${text}</text>`;
  const small = (x, y, value, text) => `<text x="${x}" y="${y}" font-size="32" font-weight="700" fill="${c.ink}">${value}</text><text x="${x}" y="${y + 23}" font-size="16" fill="${c.soft}">${text}</text>`;
  const frame = `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${c.card}" stroke="${c.line}"/>`;
  const words = figure(964, 68, stats.total.toLocaleString('en-US'), 'contributions in the last year') + small(36, 418, stats.active, 'active days') + small(196, 418, stats.best, 'on the best day');
  const css = '.b{animation:up .7s cubic-bezier(.2,.8,.3,1) both}@keyframes up{from{opacity:0;transform:translateY(26px)}}';
  return svg(width, height, `${stats.total} contributions in the last year, on ${stats.active} days. ${stats.best} on the best day.`, css, frame + body + words);
}

const ART = {
  scan: (c) => {
    const threads = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 13 + 4} 0V112M0 ${i * 13 + 4}H112" stroke="${c.dots}" stroke-width="5"/>`).join('');
    return `${threads}<path d="M52 44l10 9-6 8 11 7" stroke="${c.card}" stroke-width="7" fill="none"/><rect class="pulse" x="40" y="34" width="40" height="44" fill="none" stroke="${c.accent}" stroke-width="3"/><path class="scan" d="M0 2H112" stroke="${c.accent}" stroke-width="2"/>`;
  },
  meter: (c) => [22, 46, 34, 70, 58, 96].map((v, i) => `<rect class="grow" style="animation-delay:${i * 0.12}s" x="${i * 19}" y="${108 - v}" width="13" height="${v}" rx="2" fill="${i === 5 ? c.accent : c.dots}"/>`).join('') + `<path d="M0 10H112" stroke="${c.soft}" stroke-width="1.5" stroke-dasharray="4 4"/>`,
  route: (c) => [14, 56, 98].map((y, i) => `<path d="M14 56C54 56 54 ${y} 96 ${y}" fill="none" stroke="${c.dots}" stroke-width="3"/><circle cx="100" cy="${y}" r="9" fill="${c.card}" stroke="${i === 0 ? c.accent : c.soft}" stroke-width="3"/><circle r="4.5" fill="${c.accent}"><animateMotion dur="3s" begin="${i - 3}s" repeatCount="indefinite" path="M14 56C54 56 54 ${y} 96 ${y}"/></circle>`).join('') + `<circle cx="14" cy="56" r="12" fill="${c.accent}"/>`,
  pages: (c) => [0, 1, 2].map((n) => `<g class="${n === 2 ? 'float' : ''}"><rect x="${n * 14}" y="${28 - n * 14 + n * 12}" width="82" height="72" rx="6" fill="${c.card}" stroke="${n === 2 ? c.accent : c.dots}" stroke-width="3"/>${n === 2 ? `<path d="M28 42H110" stroke="${c.accent}" stroke-width="3"/><path d="M40 57H96M40 69H84M40 81H90" stroke="${c.dots}" stroke-width="4"/>` : ''}</g>`).join(''),
  grid: (c) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<rect class="${n === 4 ? 'pulse' : ''}" x="${(n % 3) * 39}" y="${Math.floor(n / 3) * 39}" width="32" height="32" rx="5" fill="${n === 4 ? c.accent : 'none'}" stroke="${n === 4 ? c.accent : c.dots}" stroke-width="3"/>`).join(''),
  type: (c) => Array.from({ length: 81 }, (_, n) => {
    const x = n % 9;
    const y = Math.floor(n / 9);
    const r = Math.max(0.8, 6.4 - Math.hypot(x - 2.6, y - 2.6) * 0.86);
    return `<circle cx="${x * 13 + 5}" cy="${y * 13 + 5}" r="${r.toFixed(1)}" fill="${r > 4.4 ? c.accent : c.dots}"/>`;
  }).join(''),
};

function card(theme, project) {
  const c = THEMES[theme];
  const text = project.text.map((line, n) => `<text x="24" y="${82 + n * 23}" font-size="15.5" fill="${c.soft}">${esc(line)}</text>`).join('');
  const css = '.scan{animation:scan 3.2s ease-in-out infinite alternate}.pulse{animation:pulse 1.8s ease-in-out infinite}.grow{transform-box:fill-box;transform-origin:bottom;animation:grow .9s cubic-bezier(.2,.8,.3,1) both}.float{animation:float 3s ease-in-out infinite alternate}@keyframes scan{to{transform:translateY(108px)}}@keyframes pulse{50%{opacity:.45}}@keyframes grow{from{transform:scaleY(0)}}@keyframes float{to{transform:translate(4px,-4px)}}';
  const body = `<rect x=".5" y=".5" width="419" height="189" rx="12" fill="${c.card}" stroke="${c.line}"/><text x="24" y="46" font-size="21" font-weight="700" fill="${c.ink}">${esc(project.name)}</text>${text}<path d="M24 125H272" stroke="${c.line}"/><text x="24" y="147" font-size="13.5" font-weight="700" fill="${c.accent}">${esc(project.fact)}</text><circle cx="29" cy="167" r="5" fill="${languageColors[project.lang]}"/><text x="42" y="172" font-size="13" fill="${c.soft}">${project.lang}</text><g transform="translate(290 38)">${ART[project.art](c)}</g>`;
  return svg(420, 190, `${project.name}. ${project.text.join(' ')}. ${project.fact}. ${project.lang}.`, css, body);
}

await mkdir(out, { recursive: true });
const days = await contributions();
const stats = summarise(days);
const portrait = (await readFile(new URL('portrait.txt', here), 'utf8')).split('\n');
for (const theme of Object.keys(THEMES)) {
  await writeFile(new URL(`terminal-${theme}.svg`, out), terminal(theme, portrait, stats, false));
  await writeFile(new URL(`terminal-${theme}-phone.svg`, out), terminal(theme, portrait, stats, true));
  await writeFile(new URL(`year-${theme}.svg`, out), skyline(theme, days, stats));
  for (const project of projects) await writeFile(new URL(`${project.id}-${theme}.svg`, out), card(theme, project));
}
console.log(stats);
