export const INDICES = [
  {
    key: 'ix',
    short: '纳指',
    shortEn: 'IXIC',
    name: '纳斯达克',
    nameEn: 'Nasdaq Composite',
    full: '纳斯达克综合指数',
    ticker: 'IXIC',
    market: '美股成长',
    marketEn: 'US Growth',
    currency: 'USD',
    identity: '#7C3AED',
    identitySoft: '#EDE9FE',
    identityDark: '#A78BFA',
    desc: '纳斯达克全体上市股票，偏向科技与成长股'
  },
  {
    key: 'sp',
    short: '标普',
    shortEn: 'SPX',
    name: '标普500',
    nameEn: 'S&P 500',
    full: '标普500指数',
    ticker: 'SPX',
    market: '美股大盘',
    marketEn: 'US Large Cap',
    currency: 'USD',
    identity: '#2563EB',
    identitySoft: '#DBEAFE',
    identityDark: '#60A5FA',
    desc: '美国大盘股基准，1957 年前为前身回溯序列'
  },
  {
    key: 'cs',
    short: '沪深',
    shortEn: 'CSI300',
    name: '沪深300',
    nameEn: 'CSI 300',
    full: '沪深300指数',
    ticker: 'CSI300',
    market: 'A股核心',
    marketEn: 'China A-Share Core',
    currency: 'CNY',
    identity: '#D97706',
    identitySoft: '#FEF3C7',
    identityDark: '#FBBF24',
    desc: '沪深两市最具代表性的 300 只大盘蓝筹股'
  },
  {
    key: 'sh',
    short: '上证',
    shortEn: 'SSEC',
    name: '上证综指',
    nameEn: 'SSE Composite',
    full: '上证综合指数',
    ticker: 'SSEC',
    market: 'A股全指',
    marketEn: 'Shanghai Composite',
    currency: 'CNY',
    identity: '#DB2777',
    identitySoft: '#FCE7F3',
    identityDark: '#F472B6',
    desc: '上海证券交易所全部上市股票综合表现'
  },
  {
    key: 'hs',
    short: '恒指',
    shortEn: 'HSI',
    name: '恒生指数',
    nameEn: 'Hang Seng',
    full: '香港恒生指数',
    ticker: 'HSI',
    market: '港股蓝筹',
    marketEn: 'Hong Kong Blue Chips',
    currency: 'HKD',
    identity: '#0891B2',
    identitySoft: '#CFFAFE',
    identityDark: '#22D3EE',
    desc: '香港股市核心蓝筹代表，含 1969 年前回溯'
  },
  {
    key: 'jp',
    short: '日经',
    shortEn: 'N225',
    name: '日经225',
    nameEn: 'Nikkei 225',
    full: '日经225指数',
    ticker: 'N225',
    market: '日股基准',
    marketEn: 'Japan Equities',
    currency: 'JPY',
    identity: '#059669',
    identitySoft: '#D1FAE5',
    identityDark: '#34D399',
    desc: '东京证券交易所最具代表性的 225 只成分股'
  }
];

export const INDEX_MAP = Object.fromEntries(INDICES.map(item => [item.key, item]));
export const INDEX_KEYS = INDICES.map(item => item.key);

export const MILESTONES = {
  1929: '华尔街大崩盘',
  1931: '大萧条深谷',
  1933: '新政反弹',
  1952: '日股战后腾飞',
  1972: '港日超级牛市',
  1973: '第一次石油危机',
  1974: '全球滞胀熊市',
  1987: '黑色星期一',
  1989: '日股泡沫见顶',
  1990: '日本泡沫破裂',
  1991: 'A股初启狂潮',
  1992: 'A股暴涨翻倍',
  1997: '亚洲金融危机',
  1999: '互联网狂热',
  2000: '科网泡沫破裂',
  2007: 'A股历史牛市',
  2008: '全球金融危机',
  2009: '四万亿与QE反弹',
  2013: '安倍经济学行情',
  2014: '沪港通与券商牛',
  2015: 'A股杠杆剧震',
  2018: '贸易摩擦普跌',
  2020: '疫情反转放水',
  2022: '全球激进加息',
  2023: '美日AI牛/中港分化',
  2024: '全球权益共振',
  2025: '六大市场齐涨'
};

export const SHORT_MILESTONES = {
  1929: '华尔街崩',
  1931: '大萧条',
  1933: '新政反弹',
  1952: '日股腾飞',
  1972: '港日狂牛',
  1973: '石油危机',
  1974: '滞胀熊市',
  1987: '黑色周一',
  1989: '日股见顶',
  1990: '日股破灭',
  1991: 'A股启航',
  1992: 'A股翻倍',
  1997: '亚洲危机',
  1999: '科网狂热',
  2000: '科网破裂',
  2007: 'A股大牛',
  2008: '金融危机',
  2009: '放水反弹',
  2013: '安倍行情',
  2014: '券商牛市',
  2015: '杠杆剧震',
  2018: '贸易摩擦',
  2020: '疫情反转',
  2022: '全球加息',
  2023: '中美分化',
  2024: '权益共振',
  2025: '六指齐涨'
};

export async function loadReturns() {
  const res = await fetch('data/returns.json');
  if (!res.ok) throw new Error('无法加载收益数据');
  const raw = await res.json();
  const yearsSet = new Set();
  const starts = {};
  let maxYear = 0;
  let minYear = 9999;

  for (const key of INDEX_KEYS) {
    const ys = Object.keys(raw[key] || {}).map(Number).sort((a, b) => a - b);
    starts[key] = ys[0];
    for (const y of ys) {
      yearsSet.add(y);
      if (y > maxYear) maxYear = y;
      if (y < minYear) minYear = y;
    }
  }

  const allYearsDesc = Array.from(yearsSet).sort((a, b) => b - a);
  const allYearsAsc = [...allYearsDesc].reverse();

  return { raw, starts, minYear, maxYear, allYearsDesc, allYearsAsc };
}

export function fmtPct(v, decimals = 1) {
  if (v == null || Number.isNaN(v)) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(decimals)}%`;
}

export function fmtNum(v, decimals = 1) {
  if (v == null || Number.isNaN(v)) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(decimals)}`;
}

export function yearEntries(raw, year) {
  const entries = [];
  for (const meta of INDICES) {
    const v = raw[meta.key]?.[year];
    if (v != null) entries.push({ ...meta, value: v });
  }
  return entries;
}

export function yearSummary(raw, year) {
  const entries = yearEntries(raw, year);
  const sorted = [...entries].sort((a, b) => b.value - a.value);
  const up = entries.filter(e => e.value > 0).length;
  const down = entries.filter(e => e.value < 0).length;
  const avg = entries.length ? entries.reduce((s, e) => s + e.value, 0) / entries.length : 0;
  const spread = sorted.length >= 2 ? sorted[0].value - sorted[sorted.length - 1].value : 0;
  return {
    year,
    entries,
    sorted,
    count: entries.length,
    up,
    down,
    avg,
    spread,
    best: sorted[0] || null,
    worst: sorted[sorted.length - 1] || null,
    milestone: MILESTONES[year] || ''
  };
}

export function indexStats(raw, key, fromYear, toYear) {
  const map = raw[key] || {};
  const ys = Object.keys(map)
    .map(Number)
    .filter(y => y >= fromYear && y <= toYear)
    .sort((a, b) => a - b);
  if (!ys.length) return null;
  let mult = 1;
  let up = 0;
  let bestY = ys[0];
  let worstY = ys[0];
  for (const y of ys) {
    const v = map[y];
    mult *= 1 + v / 100;
    if (v > 0) up++;
    if (v > map[bestY]) bestY = y;
    if (v < map[worstY]) worstY = y;
  }
  const cagr = (Math.pow(mult, 1 / ys.length) - 1) * 100;
  return {
    count: ys.length,
    startYear: ys[0],
    endYear: ys[ys.length - 1],
    mult,
    cagr,
    up,
    winRate: (up / ys.length) * 100,
    best: { year: bestY, value: map[bestY] },
    worst: { year: worstY, value: map[worstY] }
  };
}

export function holdingMultiple(raw, key, buyYear, endYear) {
  const map = raw[key] || {};
  if (map[buyYear] == null) return null;
  let mult = 1;
  let years = 0;
  for (let y = buyYear; y <= endYear; y++) {
    if (map[y] == null) return null;
    mult *= 1 + map[y] / 100;
    years++;
  }
  const cagr = (Math.pow(mult, 1 / years) - 1) * 100;
  return { mult, years, cagr, value10k: 10000 * mult };
}

export function returnToneLight(v) {
  if (v == null) return { bg: 'transparent', fg: '#9A968D' };
  const a = Math.abs(v);
  if (v > 0) {
    if (a >= 40) return { bg: '#8C1B18', fg: '#FFF7F5' };
    if (a >= 25) return { bg: '#B92B22', fg: '#FFF7F5' };
    if (a >= 15) return { bg: '#DC5341', fg: '#FFFFFF' };
    if (a >= 7) return { bg: '#F39B88', fg: '#4D120D' };
    return { bg: '#FAD9D0', fg: '#641B14' };
  }
  if (v < 0) {
    if (a >= 40) return { bg: '#0A4B42', fg: '#F0FDF9' };
    if (a >= 25) return { bg: '#0E6B5E', fg: '#F0FDF9' };
    if (a >= 15) return { bg: '#2B9382', fg: '#FFFFFF' };
    if (a >= 7) return { bg: '#87CCBE', fg: '#0A3B34' };
    return { bg: '#CDEAE3', fg: '#0D443B' };
  }
  return { bg: '#E5E1D8', fg: '#4B4840' };
}

export function returnToneDark(v) {
  if (v == null) return { bg: '#161C27', fg: '#4B5568' };
  const a = Math.abs(v);
  if (v > 0) {
    if (a >= 40) return { bg: '#E03B34', fg: '#FFFFFF' };
    if (a >= 25) return { bg: '#BE312B', fg: '#FFF5F5' };
    if (a >= 15) return { bg: '#8F2927', fg: '#FFE8E6' };
    if (a >= 7) return { bg: '#5B2224', fg: '#FFC7C2' };
    return { bg: '#371C20', fg: '#F2A39D' };
  }
  if (v < 0) {
    if (a >= 40) return { bg: '#0EA97F', fg: '#031F18' };
    if (a >= 25) return { bg: '#0E8566', fg: '#ECFFF9' };
    if (a >= 15) return { bg: '#13604E', fg: '#CCFBEF' };
    if (a >= 7) return { bg: '#153F38', fg: '#8CE7D2' };
    return { bg: '#142B2A', fg: '#6CCBB6' };
  }
  return { bg: '#252D3D', fg: '#94A3B8' };
}

export const DATA_NOTE_HTML = `
  <p>全部采用各市场<strong>本币价格指数</strong>，年度涨跌幅 =（当年末收盘 ÷ 上年末收盘 − 1）× 100%。统计截至 2025 完整自然年，不含分红再投资、汇率与基金费用。</p>
  <ul>
    <li><strong>标普500</strong>（1928–2025）：Slickcharts 价格收益，1957 年前为前身序列</li>
    <li><strong>日经225</strong>（1950–2025）与<strong>纳斯达克综合</strong>（1972–2025）：FRED 官方序列</li>
    <li><strong>恒生指数</strong>（1966–2025）：1965–1988 年历史年表 + 腾讯行情月线</li>
    <li><strong>上证综指</strong>（1991–2025）：1990–1992 年历史年表 + 腾讯行情月线</li>
    <li><strong>沪深300</strong>（2005–2025）：2004 年末基点 1000 + 腾讯行情月线</li>
  </ul>
`;
