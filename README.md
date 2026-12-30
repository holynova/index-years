# Index Years

[中文说明](README.zh-CN.md) · **Live Demo:** https://tools.xiaosang.cc/index-years/ · **GitHub:** https://github.com/holynova/index-years

A mobile-first archival almanac of historical annual price returns across six major global equity indices (**1928–2025**, 344 complete calendar-year records), built with zero frontend runtime dependencies.

<p align="center">
  <img src="assets/screenshot.png" alt="Index Years mobile interface showing Nasdaq Composite decade grid in red/green mode" width="360">
  &nbsp;&nbsp;&nbsp;
  <img src="assets/qr.png" alt="QR code for https://tools.xiaosang.cc/index-years/" width="140">
</p>

## What It Shows

Switch between one benchmark index at a time and read up to a century of annual returns on a single mobile viewport:

| Index | Ticker | Coverage | Records | Primary Source |
| --- | --- | --- | --- | --- |
| Nasdaq Composite | `IXIC` | 1972–2025 | 54 | FRED `NASDAQCOM` |
| S&P 500 | `SPX` | 1928–2025 | 98 | Slickcharts price return (pre-1957 predecessor) |
| CSI 300 | `CSI300` | 2005–2025 | 21 | 2004 base 1000 + Tencent monthly closes |
| SSE Composite | `SSEC` | 1991–2025 | 35 | 1990–1992 closes + Tencent monthly closes |
| Hang Seng Index | `HSI` | 1966–2025 | 60 | 1965–1988 closes + Tencent monthly closes |
| Nikkei 225 | `N225` | 1950–2025 | 76 | FRED `NIKKEI225` |

## Key Features

- **10-column decade grid (`0–9`)**: Inspect every calendar year at a glance in pure **Red/Green** mode (default) or **Heat** intensity mode, or switch to zero-aligned **Return Bars** sorted by year, best, or worst.
- **Scrubbable impulse & log-growth strip**: Drag across the full timeline to inspect any year's exact return, historical rank, and hypothetical growth of 10,000 invested at the start of that year through end-2025.
- **Distribution & decade scorecard**: Annual return histogram plus per-decade win/loss count, CAGR, cumulative multiple, and extremes.
- **Bilingual UI & share card**: Toggle Chinese / English in one tap and export an archival PNG share card with QR code.

## Local Development & Data Snapshot

Serve the static files locally:

```bash
python3 -m http.server 8746 --bind 127.0.0.1
```

Rebuild `data/returns.json` after a new complete calendar year settles:

```bash
uv run --with beautifulsoup4 data/build.py 2025
```

## Methodology & Limits

All figures use **local-currency price indices**: `(Year-End Close / Prior Year-End Close - 1) * 100%`. Complete calendar years only; excludes dividends, currency conversion, fund fees, and tracking error. Historical performance does not predict future results.

## License

[MIT](LICENSE)
