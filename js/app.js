/* COT Dashboard: позиції великих гравців за звітами CFTC. Дані напряму з відкритого API, ключ не потрібен. */
(() => {
const API = 'https://publicreporting.cftc.gov/resource/';
/* групи: назва як у звіті CFTC, поля лонгів і шортів, колір лінії */
const REPORTS = {
  tff: { id: 'gpe5-46if', name: 'TFF report', groups: [
    ['Asset Managers', 'asset_mgr_positions_long', 'asset_mgr_positions_short', 'var(--green)'],
    ['Leveraged Funds', 'lev_money_positions_long', 'lev_money_positions_short', 'var(--purple)'],
    ['Dealers', 'dealer_positions_long_all', 'dealer_positions_short_all', 'var(--red)'],
    ['Other', 'other_rept_positions_long', 'other_rept_positions_short', 'var(--yellow)']] },
  dis: { id: '72hh-3qpy', name: 'Disaggregated report', groups: [
    ['Managed Money', 'm_money_positions_long_all', 'm_money_positions_short_all', 'var(--purple)'],
    ['Swap Dealers', 'swap_positions_long_all', 'swap__positions_short_all', 'var(--green)'],
    ['Producers', 'prod_merc_positions_long', 'prod_merc_positions_short', 'var(--red)'],
    ['Other', 'other_rept_positions_long', 'other_rept_positions_short', 'var(--yellow)']] }
};
/* назва кнопки, код контракту CFTC, тип звіту, примітка */
const inv = c => `Позиції по ф'ючерсу ${c}: лонг тут означає ставку проти пари.`;
const CONTRACTS = [
  [['EUR/USD', '099741', 'tff'], ['GBP/USD', '096742', 'tff'], ['USD/JPY', '097741', 'tff', inv('JPY')], ['AUD/USD', '232741', 'tff'], ['NZD/USD', '112741', 'tff'], ['USD/CAD', '090741', 'tff', inv('CAD')], ['USD/CHF', '092741', 'tff', inv('CHF')]],
  [['Gold', '088691', 'dis'], ['Silver', '084691', 'dis'], ['Copper', '085692', 'dis'], ['WTI Crude Oil', '067651', 'dis'], ['E-mini S&P 500', '13874A', 'tff'], ['E-mini Nasdaq-100', '209742', 'tff'], ['E-mini Russell 2000', '239742', 'tff']]
];
const ALL = CONTRACTS.flat();
const $ = s => document.querySelector(s);
const DAY = 864e5;
const num = v => v.toLocaleString('en-US');
const sign = v => (v > 0 ? '+' : '') + num(v);
const tone = v => (v > 0 ? 'pos' : v < 0 ? 'neg' : '');
const day = d => d.split('-').reverse().join('.');

let data = {}, loadedAt = 0, current = ALL[0];
try { current = ALL.find(c => c[0] === localStorage.getItem('cot-contract')) || current; } catch {}

async function fetchReport(key) {
  const r = REPORTS[key];
  const from = new Date(Date.now() - 3.85 * 365 * DAY).toISOString().slice(0, 10);
  const codes = ALL.filter(c => c[2] === key).map(c => `'${c[1]}'`).join();
  const q = new URLSearchParams({
    $select: ['cftc_contract_market_code', 'report_date_as_yyyy_mm_dd', 'open_interest_all', ...r.groups.flatMap(g => [g[1], g[2]])].join(),
    $where: `report_date_as_yyyy_mm_dd>='${from}' and cftc_contract_market_code in(${codes})`,
    $order: 'report_date_as_yyyy_mm_dd',
    $limit: '50000'
  });
  const res = await fetch(`${API}${r.id}.json?${q}`, { signal: AbortSignal.timeout?.(30000) });
  if (!res.ok) throw new Error('CFTC ' + res.status);
  return res.json();
}

/* звіти одного контракту: дата, відкритий інтерес, чиста позиція кожної групи */
function series([, code, key]) {
  return data[key].filter(x => x.cftc_contract_market_code === code).map(x => ({
    d: x.report_date_as_yyyy_mm_dd.slice(0, 10),
    oi: +x.open_interest_all,
    net: REPORTS[key].groups.map(g => x[g[1]] - x[g[2]])
  })).filter(x => x.net.every(Number.isFinite));
}

function kpi(label, value, delta, cls) {
  return `<div class="card kpi"><span class="cap">${label}</span><b class="${cls}">${value}</b><small class="${tone(delta)}">${sign(delta)} від попереднього звіту</small></div>`;
}

/* індекс Вільямса: місце чистої позиції між мінімумом і максимумом за 3 роки, 0…100 */
function williams(rows, i) {
  const from = new Date(Date.parse(rows.at(-1).d) - 3 * 365.25 * DAY).toISOString().slice(0, 10);
  const v = rows.filter(r => r.d >= from).map(r => r.net[i]);
  const lo = Math.min(...v), hi = Math.max(...v);
  return hi > lo ? Math.round((v.at(-1) - lo) / (hi - lo) * 100) : 50;
}

function groupCard([name, , , color], i, rows) {
  const last = rows.at(-1), pct = last.net[i] / last.oi * 100, w = williams(rows, i);
  return `<div class="group" style="--c:${color}"><h3><i class="dot"></i>${name}</h3><dl>
    <div><dt>Чистий лонг % OI</dt><dd><b class="${tone(pct)}">${pct > 0 ? '+' : ''}${pct.toFixed(2)}%</b></dd></div>
    <div><dt>Williams 3 роки</dt><dd><b>${w}</b><small>${w >= 67 ? 'ближче до максимуму' : w <= 33 ? 'ближче до мінімуму' : 'середина діапазону'}</small></dd></div></dl>
    <div class="bar"><i style="width:${Math.max(1, w)}%"></i></div></div>`;
}

function table(rows, groups) {
  const list = rows.slice(-21);
  const body = list.slice(1).map((r, n) => {
    const prev = list[n];
    const cells = r.net.map((v, i) => {
      const d = v - prev.net[i];
      return `<td class="v ${v < 0 ? 's' : 'l'}">${sign(v)}</td><td class="${d < 0 ? 's' : d > 0 ? 'l' : ''}">${sign(d)}</td>`;
    }).join('');
    return `<tr><td>${day(r.d)}</td>${cells}<td>${num(r.oi)}</td></tr>`;
  }).reverse().join('');
  return `<section class="card"><h2>Останні ${list.length - 1} звітів</h2><div class="scroll" tabindex="0"><table>
    <thead><tr><th>Дата</th>${groups.map(g => `<th>${g[0]}</th><th>Δ</th>`).join('')}<th>OI</th></tr></thead><tbody>${body}</tbody></table></div>
    <p class="key"><span class="pos">Зелений фон</span>: чистий лонг (лонгів більше, ніж шортів). <span class="neg">Червоний</span>: чистий шорт. Δ це зміна чистої позиції від попереднього звіту. З грудня 2026 CFTC публікує двічі на тиждень.</p></section>`;
}

function chart(rows, groups) {
  const el = $('#chart');
  const W = el.clientWidth, H = W < 560 ? 260 : 360, L = 44, R = 6, T = 8, B = 24;
  const all = rows.flatMap(r => r.net);
  const min = Math.min(0, ...all), max = Math.max(0, ...all);
  const raw = (max - min) / 4 || 1, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find(m => m * mag >= raw) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const t0 = Date.parse(rows[0].d), t1 = Date.parse(rows.at(-1).d);
  const x = i => L + (Date.parse(rows[i].d) - t0) / (t1 - t0) * (W - L - R);
  const y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const short = v => (Math.abs(v) >= 1000 ? +(v / 1000).toFixed(1) + 'k' : v);
  let grid = '';
  for (let v = lo; v <= hi + step / 2; v += step) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? '#18181b' : '#52525b'}" stroke-dasharray="4 4"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${short(v)}</text>`;
  const marks = W < 560 ? 3 : 8;
  for (let k = 0; k < marks; k++) {
    const i = Math.round(k / (marks - 1) * (rows.length - 1));
    grid += `<text x="${x(i)}" y="${H - 4}" text-anchor="${k === 0 ? 'start' : k === marks - 1 ? 'end' : 'middle'}">${rows[i].d.slice(0, 7)}</text>`;
  }
  const lines = groups.map((g, j) => `<path fill="none" stroke="${g[3]}" stroke-width="1.8" stroke-linejoin="round" d="M${rows.map((r, i) => `${x(i).toFixed(1)} ${y(r.net[j]).toFixed(1)}`).join('L')}"/>`).join('');
  el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Чисті позиції груп за три роки">${grid}${lines}<line id="cross" y1="${T}" y2="${H - B}" stroke="#71717a" visibility="hidden"/></svg><div class="tip" hidden></div>`;
  const cross = el.querySelector('#cross'), tip = el.querySelector('.tip');
  const hide = () => { cross.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  el.onpointerdown = el.onpointermove = e => {
    const px = e.clientX - el.getBoundingClientRect().left;
    let i = 0;
    for (let k = 1; k < rows.length; k++) if (Math.abs(x(k) - px) < Math.abs(x(i) - px)) i = k;
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    tip.innerHTML = `<b>${day(rows[i].d)}</b>${groups.map((g, j) => `<span style="--c:${g[3]}">${g[0]}<b>${sign(rows[i].net[j])}</b></span>`).join('')}`;
    tip.hidden = false;
    tip.style.left = (x(i) + 12 + tip.offsetWidth > W ? Math.max(0, x(i) - 12 - tip.offsetWidth) : x(i) + 12) + 'px';
  };
  el.onpointerleave = e => { if (e.pointerType === 'mouse') hide(); };
}

function render() {
  document.querySelectorAll('#contracts button').forEach(b => b.setAttribute('aria-pressed', b.textContent === current[0]));
  const report = REPORTS[current[2]], view = $('#view');
  $('#type').textContent = report.name;
  const rows = data[current[2]] ? series(current) : [];
  if (rows.length < 2) { view.innerHTML = '<div class="card wait">Для цього контракту немає даних.</div>'; return; }
  const last = rows.at(-1), prev = rows.at(-2), g = report.groups;
  view.innerHTML = `${current[3] ? `<p class="note">${current[3]}</p>` : ''}
    <div class="kpis">${[0, 1, 2].map(i => kpi(g[i][0] + ' (чиста)', sign(last.net[i]), last.net[i] - prev.net[i], tone(last.net[i]))).join('')}${kpi('Відкритий інтерес', num(last.oi), last.oi - prev.oi, '')}</div>
    <section class="card"><h2>Чистий лонг % OI · індекс Вільямса за 3 роки</h2><div class="groups">${[0, 1, 2].map(i => groupCard(g[i], i, rows)).join('')}</div></section>
    <section class="card"><h2>Чисті позиції · ${report.name}</h2><div class="chart" id="chart"></div><div class="legend">${g.map(x => `<span style="--c:${x[3]}">● ${x[0]}</span>`).join('')}</div></section>
    ${table(rows, g)}`;
  chart(rows, g);
}

async function load() {
  $('#view').innerHTML = '<div class="card wait" role="status">Завантажую звіти CFTC…</div>';
  try {
    const [tff, dis] = await Promise.all([fetchReport('tff'), fetchReport('dis')]);
    data = { tff, dis };
    loadedAt = Date.now();
    $('#updated').textContent = new Date(loadedAt).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' });
    render();
  } catch (e) {
    console.warn(e);
    $('#view').innerHTML = '<div class="card wait" role="alert">Не вдалося отримати звіти CFTC. Перевір мережу.<br><button type="button" id="retry">Спробувати ще раз</button></div>';
    $('#retry').onclick = load;
  }
}

$('#contracts').innerHTML = CONTRACTS.map(r => `<div class="row">${r.map(c => `<button type="button">${c[0]}</button>`).join('')}</div>`).join('');
$('#contracts').onclick = e => {
  const c = ALL.find(x => x[0] === e.target.textContent);
  if (!c) return;
  current = c;
  try { localStorage.setItem('cot-contract', c[0]); } catch {}
  if (data[c[2]]) render();
};
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; if (data[current[2]]) render(); } });
load();
})();
