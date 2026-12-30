import {
  INDICES,
  INDEX_MAP,
  SHORT_MILESTONES,
  loadReturns,
  indexStats,
  holdingMultiple,
  fmtPct,
  returnToneLight,
  DATA_NOTE_HTML
} from './shared.js';

const $ = s => document.querySelector(s);

const LIVE_URL = 'https://tools.xiaosang.cc/index-years/';

const DATA_NOTE_EN = `
  <p>All figures use <strong>local-currency price indices</strong>: annual return = (Year-End Close ÷ Prior Year-End Close − 1) × 100%. Complete calendar years through 2025 only, excluding dividends, FX, and fund fees.</p>
  <ul>
    <li><strong>Nasdaq Composite</strong> (1972–2025) &amp; <strong>Nikkei 225</strong> (1950–2025): FRED official series</li>
    <li><strong>S&amp;P 500</strong> (1928–2025): Slickcharts price return series (pre-1957 predecessor)</li>
    <li><strong>Hang Seng</strong> (1966–2025): 1965–1988 historical closes + Tencent monthly K-line</li>
    <li><strong>SSE Composite</strong> (1991–2025): 1990–1992 historical closes + Tencent monthly K-line</li>
    <li><strong>CSI 300</strong> (2005–2025): 2004 base 1000 + Tencent monthly K-line</li>
  </ul>
`;

const I18N = {
  zh: {
    brand: '指数年鉴',
    langToggle: 'EN',
    cagr: '历史年化',
    winRate: '上涨胜率',
    best: '最佳年度',
    worst: '最差年度',
    since: y => `${y}年起`,
    upDown: (u, d) => `${u}涨 ${d}跌`,
    yrSuffix: y => `${y}年 ↗`,
    waveTitle: (a, b) => `${a}–${b} 历年涨跌脉冲与对数复利线`,
    cum: m => `累计 ${m}`,
    rank: (r, n) => `第 ${r}/${n} 名`,
    holdText: (y, end, money, mult) => `${y}年初投1万持有至${end}末：<b>${money}</b>（${mult}）`,
    annLabel: '年化',
    gridLabel: '历年方阵',
    barsLabel: '历年柱图',
    boardSub: n => `${n}年 · %`,
    flatBtn: '红绿',
    heatBtn: '深浅',
    gridBtn: '方阵',
    barsBtn: '柱图',
    decade: '年代',
    up: '上涨',
    down: '下跌',
    flat: '持平',
    bigDown: '大跌',
    bigUp: '大涨',
    tapHint: '点任意格看详况',
    barsHint: '零轴左右对称 · 点击任意行锁定年份',
    sorts: [
      { id: 'year', label: '按年份 ↓' },
      { id: 'desc', label: '涨幅最高 ↓' },
      { id: 'asc', label: '跌幅最深 ↑' }
    ],
    distTitle: '年度涨跌分布',
    distSub: (u, d) => `大涨(≥20%) ${u}年 · 大跌(≤-20%) ${d}年`,
    decTitle: '年代成绩单',
    decSub: '点击年代锁定当年最佳年份',
    decCols: ['年代', '胜负', '年代年化', '累计', '最佳 / 最差'],
    footNote: '本币价格指数 · 不含分红与费用 · v1.0.0',
    dlgTitle: '数据口径与来源',
    shareTitle: '分享年鉴卡片',
    copyUrl: '复制链接',
    copied: '已复制链接 ✓',
    savePng: '保存 PNG 图片'
  },
  en: {
    brand: 'Index Years',
    langToggle: '中',
    cagr: 'CAGR',
    winRate: 'Win Rate',
    best: 'Best Year',
    worst: 'Worst Year',
    since: y => `Since ${y}`,
    upDown: (u, d) => `${u}W ${d}L`,
    yrSuffix: y => `${y} ↗`,
    waveTitle: (a, b) => `${a}–${b} Annual Impulse & Log Growth`,
    cum: m => `Total ${m}`,
    rank: (r, n) => `Rank ${r}/${n}`,
    holdText: (y, end, money, mult) => `10k in ${y} → ${end}: <b>${money}</b> (${mult})`,
    annLabel: 'CAGR',
    gridLabel: 'Decade Grid',
    barsLabel: 'Return Bars',
    boardSub: n => `${n} yrs · %`,
    flatBtn: 'R/G',
    heatBtn: 'Heat',
    gridBtn: 'Grid',
    barsBtn: 'Bars',
    decade: 'Decade',
    up: 'Gain',
    down: 'Loss',
    flat: 'Flat',
    bigDown: 'Drop',
    bigUp: 'Rally',
    tapHint: 'Tap cell for details',
    barsHint: 'Zero-aligned bars · Tap row to inspect',
    sorts: [
      { id: 'year', label: 'Year ↓' },
      { id: 'desc', label: 'Best ↓' },
      { id: 'asc', label: 'Worst ↑' }
    ],
    distTitle: 'Return Distribution',
    distSub: (u, d) => `≥+20%: ${u}y · ≤-20%: ${d}y`,
    decTitle: 'By Decade',
    decSub: 'Tap a decade to jump to its peak year',
    decCols: ['Decade', 'W/L', 'CAGR', 'Mult', 'Best / Worst'],
    footNote: 'Local price index · Excl. dividends & fees · v1.0.0',
    dlgTitle: 'Methodology & Sources',
    shareTitle: 'Share Almanac Card',
    copyUrl: 'Copy Link',
    copied: 'Copied ✓',
    savePng: 'Save PNG'
  }
};

let dataset;
try {
  $('#calBody').innerHTML = '<div style="padding:18px;text-align:center;color:var(--ink-3);font-size:12px">数据加载中…</div>';
  dataset = await loadReturns();
} catch (err) {
  $('#calBody').innerHTML = '<div style="padding:20px;text-align:center;color:var(--up);font-size:12px">数据加载失败 <button type="button" onclick="location.reload()" style="margin-left:8px;padding:3px 8px;border:1px solid var(--rule-strong);border-radius:4px;color:var(--ink)">重试</button></div>';
  throw err;
}

const state = {
  lang: 'zh',
  key: 'ix',         // Default: Nasdaq Composite first
  year: dataset.maxYear,
  view: 'grid',      // 'grid' | 'bars'
  colorMode: 'flat', // Default: pure red/green without depth shading
  barSort: 'year'    // 'year' | 'desc' | 'asc'
};

const LEGEND_SAMPLES = [-45, -30, -18, -10, -3, 0, 3, 10, 18, 30, 45];
const FLAT_UP = { bg: '#C6362C', fg: '#FFFDFB' };
const FLAT_DOWN = { bg: '#137A6B', fg: '#F7FFFD' };
const FLAT_ZERO = { bg: '#E5E1D8', fg: '#4A4740' };

const T = () => I18N[state.lang];

function cellTone(val) {
  if (state.colorMode === 'flat') {
    if (val > 0) return FLAT_UP;
    if (val < 0) return FLAT_DOWN;
    return FLAT_ZERO;
  }
  return returnToneLight(val);
}

function currentYearsAsc() {
  return Object.keys(dataset.raw[state.key] || {}).map(Number).sort((a, b) => a - b);
}

function fmtMult(m) {
  if (m == null) return '—';
  if (m >= 100) return `×${Math.round(m)}`;
  if (m >= 10) return `×${m.toFixed(1)}`;
  return `×${m.toFixed(2)}`;
}

function fmtMoney(v) {
  if (state.lang === 'en') {
    if (v >= 1000000) return `${(v / 1000000).toFixed(2)}M`;
    if (v >= 100000) return `${(v / 1000).toFixed(0)}k`;
    return `${Math.round(v).toLocaleString('en-US')}`;
  }
  if (v >= 1000000) return `${(v / 10000).toFixed(0)}万`;
  if (v >= 100000) return `${(v / 10000).toFixed(1)}万`;
  return `¥${Math.round(v).toLocaleString('en-US')}`;
}

function idxShort(m) {
  return state.lang === 'en' ? m.shortEn : m.short;
}

function idxName(m) {
  return state.lang === 'en' ? m.nameEn : m.name;
}

function idxMarket(m) {
  return state.lang === 'en' ? m.marketEn : m.market;
}

function renderStaticChrome() {
  const t = T();
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
  $('#brandTitle').textContent = t.brand;
  $('#langBtn').textContent = t.langToggle;
  $('[data-color="flat"]').textContent = t.flatBtn;
  $('[data-color="heat"]').textContent = t.heatBtn;
  $('[data-view="grid"]').textContent = t.gridBtn;
  $('[data-view="bars"]').textContent = t.barsBtn;
  $('#calDecHead').textContent = t.decade;
  $('#barsHint').textContent = t.barsHint;
  $('#distTitle').textContent = t.distTitle;
  $('#decTitle').textContent = t.decTitle;
  $('#decSub').textContent = t.decSub;
  $('#decHead').innerHTML = t.decCols.map(c => `<span>${c}</span>`).join('');
  $('#footNote').textContent = t.footNote;
  $('#dlgTitle').textContent = t.dlgTitle;
  $('#dlgBody').innerHTML = state.lang === 'en' ? DATA_NOTE_EN : DATA_NOTE_HTML;
  $('#shareTitle').textContent = t.shareTitle;
  $('#copyUrlBtn').textContent = t.copyUrl;
  $('#saveCardBtn').textContent = t.savePng;
  const sortObj = t.sorts.find(s => s.id === state.barSort) || t.sorts[0];
  $('#barSortBtn').textContent = sortObj.label;
}

function renderLegend() {
  const t = T();
  const el = $('#heatLegend');
  if (state.colorMode === 'flat') {
    el.innerHTML = `
      <span class="legend-item"><i style="background:${FLAT_UP.bg}"></i>${t.up}</span>
      <span class="legend-item"><i style="background:${FLAT_DOWN.bg}"></i>${t.down}</span>
      <span class="legend-item"><i style="background:${FLAT_ZERO.bg}"></i>${t.flat}</span>
      <span class="legend-hint">${t.tapHint}</span>
    `;
  } else {
    el.innerHTML = `
      <span>${t.bigDown}</span>
      <div class="legend-swatches">${LEGEND_SAMPLES.map(v => `<i style="background:${returnToneLight(v).bg}"></i>`).join('')}</div>
      <span>${t.bigUp}</span>
      <span class="legend-hint">${t.tapHint}</span>
    `;
  }
}

function renderTabs() {
  $('#indexTabs').innerHTML = INDICES.map(m => `
    <button class="idx-tab${state.key === m.key ? ' on' : ''}" data-key="${m.key}" role="tab" aria-selected="${state.key === m.key}">
      <i style="background:${m.identity}"></i>${idxShort(m)}
    </button>
  `).join('');
}

function renderHero() {
  const t = T();
  const meta = INDEX_MAP[state.key];
  const st = indexStats(dataset.raw, state.key, dataset.minYear, dataset.maxYear);

  $('#indexMeta').textContent = `${meta.ticker} · ${idxMarket(meta)} · ${st.count}${state.lang === 'en' ? 'y' : '年'}`;
  $('#waveTitle').textContent = t.waveTitle(st.startYear, st.endYear);
  $('#waveMult').textContent = t.cum(fmtMult(st.mult));

  $('#kpiRow').innerHTML = `
    <div class="kpi-item">
      <span class="kpi-lbl">${t.cagr}</span>
      <strong class="kpi-val ${st.cagr >= 0 ? 'up' : 'down'}">${fmtPct(st.cagr, 1)}</strong>
      <span class="kpi-sub">${t.since(st.startYear)}</span>
    </div>
    <div class="kpi-item">
      <span class="kpi-lbl">${t.winRate}</span>
      <strong class="kpi-val">${Math.round(st.winRate)}%</strong>
      <span class="kpi-sub">${t.upDown(st.up, st.count - st.up)}</span>
    </div>
    <button class="kpi-item click" data-jump="${st.best.year}">
      <span class="kpi-lbl">${t.best}</span>
      <strong class="kpi-val up">${fmtPct(st.best.value, 1)}</strong>
      <span class="kpi-sub">${t.yrSuffix(st.best.year)}</span>
    </button>
    <button class="kpi-item click" data-jump="${st.worst.year}">
      <span class="kpi-lbl">${t.worst}</span>
      <strong class="kpi-val down">${fmtPct(st.worst.value, 1)}</strong>
      <span class="kpi-sub">${t.yrSuffix(st.worst.year)}</span>
    </button>
  `;
}

function drawWave() {
  const box = $('#waveBox');
  const canvas = $('#waveCanvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = box.clientWidth;
  const h = box.clientHeight;
  if (!w || !h) return;

  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const years = currentYearsAsc();
  const map = dataset.raw[state.key];
  const n = years.length;
  const colW = w / n;
  const midY = h * 0.56;

  ctx.fillStyle = '#F5F1E8';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(184, 176, 160, 0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    if (years[i] % 10 === 0) {
      const x = Math.round(i * colW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#B8B0A0';
  ctx.beginPath();
  ctx.moveTo(0, Math.round(midY) + 0.5);
  ctx.lineTo(w, Math.round(midY) + 0.5);
  ctx.stroke();

  const maxAbs = Math.max(...years.map(y => Math.abs(map[y])), 40);
  const barScale = Math.min(maxAbs, 65);
  for (let i = 0; i < n; i++) {
    const v = map[years[i]];
    const x = i * colW + colW * 0.1;
    const bw = Math.max(1.4, colW * 0.8);
    const ratio = Math.min(1, Math.abs(v) / barScale);
    const bh = Math.max(1.5, ratio * (v >= 0 ? midY - 6 : h - midY - 5));
    const isSel = years[i] === state.year;
    ctx.fillStyle = v >= 0
      ? (isSel ? '#8C1B18' : 'rgba(198, 54, 44, 0.62)')
      : (isSel ? '#0A4B42' : 'rgba(19, 122, 107, 0.62)');
    if (v >= 0) ctx.fillRect(x, midY - bh, bw, bh);
    else ctx.fillRect(x, midY, bw, bh);
  }

  let mult = 1;
  const wealth = [];
  for (const y of years) {
    mult *= 1 + map[y] / 100;
    wealth.push(mult);
  }
  const logs = wealth.map(v => Math.log(Math.max(0.05, v)));
  const minL = Math.min(0, ...logs);
  const maxL = Math.max(0.2, ...logs);
  const spanL = Math.max(0.2, maxL - minL);

  ctx.strokeStyle = '#16181D';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * colW;
    const y = 6 + (1 - (logs[i] - minL) / spanL) * (h - 12);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  updateWavePin();
}

function updateWavePin() {
  const years = currentYearsAsc();
  const idx = years.indexOf(state.year);
  if (idx < 0) return;
  const pct = ((idx + 0.5) / years.length) * 100;
  $('#wavePin').style.left = `${pct}%`;
}

function renderYearFocus() {
  const t = T();
  const years = currentYearsAsc();
  const map = dataset.raw[state.key];
  if (map[state.year] == null) state.year = years[years.length - 1];

  const idx = years.indexOf(state.year);
  const val = map[state.year];
  const sortedDesc = [...years].sort((a, b) => map[b] - map[a]);
  const rank = sortedDesc.indexOf(state.year) + 1;

  $('#fyYear').textContent = String(state.year);
  const retEl = $('#fyRet');
  retEl.textContent = fmtPct(val, 2);
  retEl.className = `fy-ret ${val > 0 ? 'up' : val < 0 ? 'down' : ''}`;

  $('#fyEvent').textContent = state.lang === 'zh' ? (SHORT_MILESTONES[state.year] || '') : '';
  $('#fyRank').textContent = t.rank(rank, years.length);
  $('#prevYear').disabled = idx <= 0;
  $('#nextYear').disabled = idx >= years.length - 1;

  const hold = holdingMultiple(dataset.raw, state.key, state.year, dataset.maxYear);
  const cagrCls = hold.cagr >= 0 ? 'up' : 'down';
  $('#fyBottom').innerHTML = `
    <span>${t.holdText(state.year, dataset.maxYear, fmtMoney(hold.value10k), fmtMult(hold.mult))}</span>
    <span>${t.annLabel} <b class="${cagrCls}">${fmtPct(hold.cagr, 1)}</b></span>
  `;
}

function updateBoardHeader() {
  const t = T();
  const st = indexStats(dataset.raw, state.key, dataset.minYear, dataset.maxYear);
  const modeLabel = state.view === 'grid' ? t.gridLabel : t.barsLabel;
  $('#boardTitle').textContent = `${idxName(INDEX_MAP[state.key])} · ${modeLabel}`;
  $('#boardSub').textContent = t.boardSub(st.count);
  $('#colorSeg').hidden = state.view !== 'grid';
}

function renderGrid() {
  const years = currentYearsAsc();
  const map = dataset.raw[state.key];
  const st = indexStats(dataset.raw, state.key, dataset.minYear, dataset.maxYear);

  updateBoardHeader();
  renderLegend();

  const startDec = Math.floor(years[0] / 10) * 10;
  const endDec = Math.floor(years[years.length - 1] / 10) * 10;
  const decades = [];
  for (let d = endDec; d >= startDec; d -= 10) decades.push(d);

  $('#calBody').innerHTML = decades.map(dec => {
    const cells = [];
    for (let u = 0; u < 10; u++) {
      const y = dec + u;
      const val = map[y];
      if (val == null) {
        cells.push(`<span class="cal-cell empty">·</span>`);
      } else {
        const tone = cellTone(val);
        const rounded = Math.round(val);
        const label = rounded > 0 ? `+${rounded}` : `${rounded}`;
        const active = y === state.year ? ' active' : '';
        const mark = y === st.best.year ? ' best' : y === st.worst.year ? ' worst' : '';
        cells.push(`
          <button class="cal-cell${active}${mark}" data-jump="${y}" style="background:${tone.bg};color:${tone.fg}" title="${y} ${fmtPct(val, 2)}">
            ${label}
          </button>
        `);
      }
    }
    return `<div class="cal-row"><span class="cal-dec">${dec}s</span>${cells.join('')}</div>`;
  }).join('');
}

function renderBars() {
  const years = currentYearsAsc();
  const map = dataset.raw[state.key];
  let ordered = [...years].reverse();
  if (state.barSort === 'desc') ordered.sort((a, b) => map[b] - map[a]);
  else if (state.barSort === 'asc') ordered.sort((a, b) => map[a] - map[b]);

  const maxAbs = Math.max(...years.map(y => Math.abs(map[y])), 35);
  $('#barList').innerHTML = ordered.map(y => {
    const v = map[y];
    const wPct = Math.min(50, (Math.abs(v) / maxAbs) * 50);
    const isUp = v >= 0;
    const fillStyle = isUp
      ? `left:50%;width:${wPct.toFixed(2)}%;background:var(--up)`
      : `right:50%;width:${wPct.toFixed(2)}%;background:var(--down)`;
    const cls = v > 0 ? 'up' : v < 0 ? 'down' : '';
    return `
      <button class="bar-row${y === state.year ? ' active' : ''}" data-jump="${y}">
        <span class="br-year">${y}</span>
        <span class="br-track"><span class="br-zero"></span><i class="br-fill" style="${fillStyle}"></i></span>
        <span class="br-val ${cls}">${fmtPct(v, 2)}</span>
      </button>
    `;
  }).join('');
}

function renderDistribution() {
  const t = T();
  const years = currentYearsAsc();
  const map = dataset.raw[state.key];
  const buckets = [
    { lbl: '<-30', test: v => v < -30, color: '#0A4B42' },
    { lbl: '-30~-20', test: v => v >= -30 && v < -20, color: '#0E6B5E' },
    { lbl: '-20~-10', test: v => v >= -20 && v < -10, color: '#2B9382' },
    { lbl: '-10~0', test: v => v >= -10 && v < 0, color: '#87CCBE' },
    { lbl: '0~10', test: v => v >= 0 && v < 10, color: '#F39B88' },
    { lbl: '10~20', test: v => v >= 10 && v < 20, color: '#DC5341' },
    { lbl: '20~30', test: v => v >= 20 && v < 30, color: '#B92B22' },
    { lbl: '>30', test: v => v >= 30, color: '#8C1B18' }
  ];

  const counts = buckets.map(b => years.filter(y => b.test(map[y])).length);
  const maxC = Math.max(...counts, 1);
  const bigUp = years.filter(y => map[y] >= 20).length;
  const bigDown = years.filter(y => map[y] <= -20).length;
  $('#distSub').textContent = t.distSub(bigUp, bigDown);

  $('#distChart').innerHTML = buckets.map((b, i) => {
    const hPct = counts[i] ? Math.max(8, (counts[i] / maxC) * 100) : 2;
    const barColor = state.colorMode === 'flat'
      ? (i < 4 ? FLAT_DOWN.bg : FLAT_UP.bg)
      : b.color;
    return `
      <div class="dist-col">
        <span class="dist-cnt">${counts[i] || ''}</span>
        <div class="dist-bar-wrap">
          <div class="dist-bar" style="height:${hPct.toFixed(1)}%;background:${counts[i] ? barColor : '#E5E0D5'}"></div>
        </div>
        <span class="dist-lbl">${b.lbl}</span>
      </div>
    `;
  }).join('');
}

function renderDecades() {
  const years = currentYearsAsc();
  const map = dataset.raw[state.key];
  const startDec = Math.floor(years[0] / 10) * 10;
  const endDec = Math.floor(years[years.length - 1] / 10) * 10;
  const rows = [];

  for (let d = endDec; d >= startDec; d -= 10) {
    const ys = years.filter(y => y >= d && y < d + 10);
    if (!ys.length) continue;
    let mult = 1;
    let up = 0;
    let bestY = ys[0];
    let worstY = ys[0];
    for (const y of ys) {
      mult *= 1 + map[y] / 100;
      if (map[y] > 0) up++;
      if (map[y] > map[bestY]) bestY = y;
      if (map[y] < map[worstY]) worstY = y;
    }
    const cagr = (Math.pow(mult, 1 / ys.length) - 1) * 100;
    const cls = cagr >= 0 ? 'up' : 'down';
    const wl = state.lang === 'en' ? `${up}W/${ys.length - up}L` : `${up}涨${ys.length - up}跌`;
    rows.push(`
      <button class="dec-row" data-jump="${bestY}">
        <span class="d-name">${d}s</span>
        <span>${wl}</span>
        <span class="${cls}">${fmtPct(cagr, 1)}</span>
        <span>${fmtMult(mult)}</span>
        <span class="dec-ext"><b class="up">+${Math.round(map[bestY])}</b>(${String(bestY).slice(-2)}) / <b class="down">${Math.round(map[worstY])}</b>(${String(worstY).slice(-2)})</span>
      </button>
    `);
  }

  $('#decBody').innerHTML = rows.join('');
}

function renderAll() {
  renderStaticChrome();
  renderTabs();
  renderHero();
  renderYearFocus();
  renderGrid();
  renderBars();
  renderDistribution();
  renderDecades();
  drawWave();
}

function selectYear(y) {
  const map = dataset.raw[state.key];
  if (map[y] == null) return;
  state.year = y;
  renderYearFocus();
  drawWave();
  document.querySelectorAll('.cal-cell.active, .bar-row.active').forEach(el => el.classList.remove('active'));
  document.querySelectorAll(`[data-jump="${y}"]`).forEach(el => {
    if (el.classList.contains('cal-cell') || el.classList.contains('bar-row')) el.classList.add('active');
  });
}

function selectIndex(key) {
  if (key === state.key) return;
  state.key = key;
  const years = currentYearsAsc();
  if (dataset.raw[key][state.year] == null) {
    state.year = years[years.length - 1];
  }
  renderAll();
}

// Archival Share Card Canvas
async function drawShareCard() {
  const canvas = $('#shareCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const meta = INDEX_MAP[state.key];
  const st = indexStats(dataset.raw, state.key, dataset.minYear, dataset.maxYear);
  const years = currentYearsAsc();
  const map = dataset.raw[state.key];

  ctx.fillStyle = '#F5F1E8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#FCFBF7';
  ctx.fillRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#D9D2C4';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Header
  ctx.fillStyle = '#16181D';
  ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(`${idxName(meta)} · ${T().brand}`, 60, 102);

  ctx.fillStyle = '#635F55';
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(`${meta.ticker} · ${st.startYear}–${st.endYear} (${st.count}${state.lang === 'en' ? ' yrs' : '年'}) · ${state.lang === 'en' ? 'Local Price Index' : '本币价格指数'}`, 60, 140);

  // 4 KPI Boxes
  const kpis = [
    [T().cagr, fmtPct(st.cagr, 1), st.cagr >= 0 ? '#B92B22' : '#0E6B5E'],
    [T().winRate, `${Math.round(st.winRate)}%`, '#16181D'],
    [`${T().best} · ${st.best.year}`, fmtPct(st.best.value, 1), '#B92B22'],
    [`${T().worst} · ${st.worst.year}`, fmtPct(st.worst.value, 1), '#0E6B5E']
  ];
  const boxW = (W - 120 - 36) / 4;
  kpis.forEach((k, i) => {
    const bx = 60 + i * (boxW + 12);
    ctx.fillStyle = '#F5F1E8';
    ctx.fillRect(bx, 166, boxW, 84);
    ctx.strokeStyle = '#D9D2C4';
    ctx.strokeRect(bx, 166, boxW, 84);
    ctx.fillStyle = '#635F55';
    ctx.font = '600 17px -apple-system, sans-serif';
    ctx.fillText(k[0], bx + 12, 196);
    ctx.fillStyle = k[2];
    ctx.font = '800 24px -apple-system, sans-serif';
    ctx.fillText(k[1], bx + 12, 234);
  });

  // Decade Grid inside card
  const startDec = Math.floor(years[0] / 10) * 10;
  const endDec = Math.floor(years[years.length - 1] / 10) * 10;
  const decades = [];
  for (let d = endDec; d >= startDec; d -= 10) decades.push(d);

  const gridTop = 286;
  const decW = 78;
  const cellGap = 6;
  const cellW = (W - 120 - decW - cellGap * 9) / 10;
  const maxRows = Math.min(decades.length, 11);
  const cellH = Math.min(48, Math.floor(540 / Math.max(maxRows, 1)) - 6);

  ctx.fillStyle = '#635F55';
  ctx.font = '700 18px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  for (let u = 0; u < 10; u++) {
    ctx.fillText(String(u), 60 + decW + u * (cellW + cellGap) + cellW / 2, gridTop - 10);
  }

  decades.slice(0, maxRows).forEach((dec, r) => {
    const ry = gridTop + r * (cellH + 6);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4A4740';
    ctx.font = '800 19px -apple-system, sans-serif';
    ctx.fillText(`${dec}s`, 60, ry + cellH * 0.66);

    for (let u = 0; u < 10; u++) {
      const y = dec + u;
      const val = map[y];
      const cx = 60 + decW + u * (cellW + cellGap);
      if (val == null) {
        ctx.fillStyle = '#F5F1E8';
        ctx.fillRect(cx, ry, cellW, cellH);
      } else {
        const tone = cellTone(val);
        ctx.fillStyle = tone.bg;
        ctx.fillRect(cx, ry, cellW, cellH);
        ctx.fillStyle = tone.fg;
        ctx.textAlign = 'center';
        ctx.font = '700 18px -apple-system, sans-serif';
        const rounded = Math.round(val);
        ctx.fillText(rounded > 0 ? `+${rounded}` : `${rounded}`, cx + cellW / 2, ry + cellH * 0.66);
      }
    }
  });

  // Footer with QR
  const footY = H - 156;
  ctx.strokeStyle = '#D9D2C4';
  ctx.beginPath();
  ctx.moveTo(60, footY);
  ctx.lineTo(W - 60, footY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#16181D';
  ctx.font = '800 24px -apple-system, sans-serif';
  ctx.fillText(LIVE_URL.replace(/^https:\/\//, ''), 60, footY + 52);
  ctx.fillStyle = '#635F55';
  ctx.font = '500 18px -apple-system, sans-serif';
  ctx.fillText(state.lang === 'en' ? 'Scan to explore 6 global indices (1928–2025)' : '扫码查看 6 大全球指数近百年历年收益', 60, footY + 88);

  const qrImg = new Image();
  qrImg.src = 'assets/qr.png';
  await new Promise(resolve => {
    qrImg.onload = resolve;
    qrImg.onerror = resolve;
  });
  if (qrImg.complete && qrImg.naturalWidth) {
    ctx.drawImage(qrImg, W - 166, footY + 14, 106, 106);
  }
}

const waveBox = $('#waveBox');
let dragging = false;

function yearFromX(clientX) {
  const rect = waveBox.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
  const years = currentYearsAsc();
  return years[Math.floor(ratio * years.length)];
}

waveBox.addEventListener('pointerdown', e => {
  dragging = true;
  waveBox.setPointerCapture(e.pointerId);
  selectYear(yearFromX(e.clientX));
});
waveBox.addEventListener('pointermove', e => {
  if (!dragging) return;
  selectYear(yearFromX(e.clientX));
});
waveBox.addEventListener('pointerup', () => { dragging = false; });
waveBox.addEventListener('pointercancel', () => { dragging = false; });

document.addEventListener('click', e => {
  const tab = e.target.closest('.idx-tab[data-key]');
  if (tab) {
    selectIndex(tab.dataset.key);
    return;
  }
  const jump = e.target.closest('[data-jump]');
  if (jump) {
    selectYear(Number(jump.dataset.jump));
  }
});

$('#prevYear').addEventListener('click', () => {
  const years = currentYearsAsc();
  const i = years.indexOf(state.year);
  if (i > 0) selectYear(years[i - 1]);
});

$('#nextYear').addEventListener('click', () => {
  const years = currentYearsAsc();
  const i = years.indexOf(state.year);
  if (i < years.length - 1) selectYear(years[i + 1]);
});

$('#langBtn').addEventListener('click', () => {
  state.lang = state.lang === 'zh' ? 'en' : 'zh';
  renderAll();
});

$('#colorSeg').addEventListener('click', e => {
  const btn = e.target.closest('button[data-color]');
  if (!btn) return;
  state.colorMode = btn.dataset.color;
  $('#colorSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === btn));
  renderGrid();
  renderDistribution();
});

$('#viewSeg').addEventListener('click', e => {
  const btn = e.target.closest('button[data-view]');
  if (!btn) return;
  state.view = btn.dataset.view;
  $('#viewSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === btn));
  $('#gridView').hidden = state.view !== 'grid';
  $('#barsView').hidden = state.view !== 'bars';
  updateBoardHeader();
});

$('#barSortBtn').addEventListener('click', () => {
  const sorts = T().sorts;
  const idx = sorts.findIndex(s => s.id === state.barSort);
  const next = sorts[(idx + 1) % sorts.length];
  state.barSort = next.id;
  $('#barSortBtn').textContent = next.label;
  renderBars();
});

const infoDlg = $('#infoDialog');
$('#infoBtn').addEventListener('click', () => infoDlg.showModal());
$('#closeDlg').addEventListener('click', () => infoDlg.close());
infoDlg.addEventListener('click', e => { if (e.target === infoDlg) infoDlg.close(); });

const shareDlg = $('#shareDialog');
$('#shareBtn').addEventListener('click', async () => {
  shareDlg.showModal();
  await drawShareCard();
});
$('#closeShare').addEventListener('click', () => shareDlg.close());
shareDlg.addEventListener('click', e => { if (e.target === shareDlg) shareDlg.close(); });

$('#copyUrlBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(LIVE_URL);
    $('#copyUrlBtn').textContent = T().copied;
    setTimeout(() => { $('#copyUrlBtn').textContent = T().copyUrl; }, 1600);
  } catch {
    window.prompt('URL:', LIVE_URL);
  }
});

$('#saveCardBtn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = `index-years-${state.key}-${state.year}.png`;
  a.href = $('#shareCanvas').toDataURL('image/png');
  a.click();
});

new ResizeObserver(() => drawWave()).observe(waveBox);

renderAll();
