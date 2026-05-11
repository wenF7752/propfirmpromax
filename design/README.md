# Handoff: PropFirmProMax — Homepage (老司機 Terminal style)

## Overview
PropFirmProMax 是一個繁體中文(zh-Hant)為主、英文切換的桌面優先網站,讓中文交易者比較美國 prop trading 公司的 evaluation 方案、查看當日優惠、並避開常見的陷阱條款(trailing drawdown, consistency rules, scaling locks 等)。

This bundle contains the **homepage** design in the "老司機 Terminal" visual direction (Bloomberg/PTT trader-board energy: very dark BG, mono-heavy typography, sharp corners, green/amber/red signal colors).

## About the Design Files
The files in this bundle are **design references created in HTML/React (Babel-in-browser)** — they are prototypes showing intended look and behavior, **not production code to copy directly**. Your task is to **recreate these designs in the target codebase's environment** (e.g. Next.js + Tailwind + shadcn/ui as the original brief proposed) using its established patterns and component primitives. If no environment exists yet, choose the most appropriate framework (the original spec recommends React + Tailwind + shadcn/ui).

The Babel/UMD React loading in `PropFirmProMax.html` is a prototype convenience — your production build should use real bundling, real fonts, and real components.

## Fidelity
**High-fidelity (hifi).** Colors, typography scale, spacing, and component states are final. Recreate pixel-perfectly. Use exact hex values listed below. Match the dense, sharp-edged "terminal" feeling — do not soften corners, do not introduce gradients, do not add illustrations.

## Screens / Views

### 1. Homepage (`/`)

**Purpose:** Single-page scanner. User filters by asset class, scans today's deals horizontally, then drills into the firm grid sorted by ratio/price/deal/recency.

**Layout (max-width 1280px, centered):**
- Sticky header: top status bar (32px tall, mono) + main nav row (~72px tall)
- Hero: 1280×~480px, left-aligned, large h1, sub-headline, CTA + ticker strip (4-column grid)
- Today's Deals section: section title row + horizontal-scroll card row, 7 cards visible @ 280px each
- All Firms section: section title row + sort segmented control + 3-column firm grid (firms wrap as needed)
- Footer: thin mono bar with disclaimer + affiliate transparency text

**Components:**

#### Header — top status bar
- Background: `#0a0d0c` (bg)
- Bottom border: 1px solid `#1f2733` (line)
- Padding: `6px 32px`
- Font: JetBrains Mono 11px, color `#4a5562` (textXdim) by default
- Contents: `● LIVE` · `上次全量掃描 02:14 UTC · 已收錄 124 家` · spacer · `NQ 18,432.50 +0.42%` (green) · `ES 5,224.75 -0.18%` (red) · `BTC 67,221 +1.04%` (green)
- Green = `#ffc756` (accent default — gold; was green, now gold), Red = `#ff6464`

#### Header — main nav
- Padding: `16px 32px`, flex row gap 24px
- Logo (left): JetBrains Mono 18px/700/-0.3 letter-spacing. Format: `$ PropFirmProMax_` — the `$` and trailing `_` use accent gold `#ffc756`
- Asset chips (middle): 5 chips — 期貨 / 加密 / 股票 / 外匯 / 選擇權. Each 13px Noto Sans TC, 500 weight, padding `6px 12px`, `border-radius: 0` (sharp), 1px border `#2c3947` when inactive; when active: bg = accent green, text = bg color, border same as bg. Multi-select.
- Right side: 中/EN toggle chip — JetBrains Mono 12px/600, padding `6px 10px`, 1px border `#2c3947`, transparent bg, border-radius 0.

#### Hero
- Padding: `72px 32px 56px 32px` (regular density) or `56px 32px 40px 32px` (compact)
- H1: Noto Sans TC 56px/800/-1 letter-spacing/1.15 line-height. Text (exact): `「Prop Firm 的水有多深?我幫你試過了 bro」`. EN: `"How deep is the Prop Firm pool? I dove in for you, bro."`
- Sub-headline: Noto Sans TC 18px, color `#7d8b99` (textDim), 1.6 line-height, max-width 720px. Text: `每日掃描美國 Prop Firm,陷阱條款幫你抓出來,優惠價格一頁看完。`
- Anchor CTA: padding `14px 20px`, bg = accent gold `#ffc756`, text color = bg `#0a0d0c`, 15px/700 Noto Sans TC, 1px solid border same as bg, **no rounded corners**, anchor link to `#deals`. Text: `看今日優惠 ↓`
- Affiliate disclaimer line right of CTA: JetBrains Mono 11px, color `#4a5562`. Text: `↳ 本站含聯盟連結;您透過此連結註冊,我們會獲得佣金,不影響您的價格。`

#### Hero — ticker strip (4-column grid)
- Margin-top 48px, padding `14px 18px`, bg `#10141a` (panel), 1px solid `#1f2733`, no border-radius
- Each cell: label (11px mono uppercase, textXdim) / value (28px/700/-0.5 letter-spacing, colored) / detail (11px textDim)
- Cells: `今日有優惠 / 23 / / 124 firms` (green) · `最低 eval 價 / $33 / Apex 90% off` (amber `#ffc756`) · `最低 Ratio / 0.10 / Apex $50K` (green) · `新增警告 / +4 / 近 24h` (red `#ff6464`)

#### Today's Deals row
- Section header: 22px/700 Noto Sans TC `今日優惠` + mono ASCII rule `── 23 active · scroll ──────────…`
- Horizontal-scroll flex, gap 12px, padding-bottom 12px
- Card: width 280px, bg panel, 1px solid line, padding `16px 16px 14px`, **sharp corners**, position relative
  - Top-right corner discount stamp: absolute top:0/right:0, bg amber `#ffc756`, text `#1a1408`, JetBrains Mono 13px/800, padding `4px 8px`. Format: `-90%`
  - Logo square: 32×32, bg = brand mark color, dark text `#0a0d0c`, JetBrains Mono 13px/800, centered. **Default sharp (border-radius 0); tweakable to 8px soft.**
  - Firm name 13px/600 + asset 10px mono uppercase textXdim
  - Title 15px/600, 42px min-height
  - Subtitle 12px textDim
  - Footer divider: 1px dashed line. Left: ⏱ amber mono `剩餘 23h 14m`. Right: green link `查看優惠 →`

#### All Firms — header row
- 22px/700 `所有 Prop Firm` + mono `n=124 · showing 6` + spacer + `排序:` label + segmented control
- Segmented control: 1px solid `#2c3947`, no inner radius. Each segment: 12px Noto Sans TC, padding `7px 12px`, transparent bg + text color when inactive, **flipped** (bg = text color, text = bg) when active. Options: 最划算 / 有優惠優先 / 最便宜 / 最新優惠 (EN: Best Ratio / Deals First / Cheapest / Newest Deals).

#### Firm grid card (3-col desktop, gap 14px)
- bg panel `#10141a`, 1px solid line, padding 16, **sharp**, position relative
- If `hasDeal`: top-right absolute "ACTIVE DEAL" stamp — bg amber, text `#1a1408`, JetBrains Mono 10px/800 uppercase, padding `3px 8px`. Format: `★ ACTIVE DEAL`
- Header row: 40×40 mark square (markRadius applies) + firm name 15px/700 + asset chips (10px mono, 1px solid line, padding `1px 6px`)
- Stats row (3-col grid, padding `12px 0`, top + bottom 1px solid line):
  - Cheapest: label 10px mono uppercase textXdim. Value: optional strikethrough original (11px textXdim) then current price (20px/700/-0.5 mono)
  - Ratio: label same. Value: 20px/700 mono colored by grade — green `#69e394` (<1.5), yellow `#ffc756` (1.5–2.5), red `#ff6464` (>2.5)
  - Composite: label same. Value: 20px/700 mono `{score}/10`, the `/10` is textXdim 12px
- Red-flag pills row (gap 6px, wrap, min-height 24px):
  - Show first 3. Each: 11px Noto Sans TC, color red `#ff6464`, 1px border red @ 25% alpha, bg red @ 6% alpha, padding `3px 8px`, sharp, format `⚠ {English term}` (e.g. `⚠ Trailing Drawdown`)
  - If extras: `+{n} more` in textDim 11px mono
- Footer row (mono 11px): left `● {驗證於 6 小時前}` with green dot. Right: green link `查看詳情 →`

#### Footer
- 1px solid line top, padding `20px 32px`, mono 11px textXdim, space-between
- Left: `PROPFIRMPROMAX.COM · NOT FINANCIAL ADVICE · v3.2.1`
- Right: full affiliate disclaimer

## Interactions & Behavior

- **Language toggle** (中/EN chip): single click flips entire UI between zh-Hant and en. Persist to localStorage. See `Variation1.jsx` lines starting `const t = lang === "zh" ? …` for exact zh/en string pairs.
- **Asset chips:** multi-select. Clicking toggles inclusion in active filter set. When chips are active, firm grid + deals row should filter to firms matching ANY selected asset class (OR logic).
- **Sort segmented control:** single-select, drives ordering of firm grid. Sort keys: ratio asc · hasDeal then ratio · cheapest asc · most recently added deal.
- **Today's Deals strip:** horizontal scroll (mouse-wheel + drag). No carousel arrows in this style — let scroll be native, but ensure scrollbar styling matches dark theme (`::-webkit-scrollbar-thumb` rgba(255,255,255,0.08)).
- **Hero CTA `看今日優惠 ↓`:** anchor scroll to `#deals` section.
- **Card hover (firm grid):** subtle — bump border to `#2c3947` (lineHi). No transform, no scale.
- **Source citation hover (required by brief, not yet implemented in prototype):** every data point on the firm detail page must have a hover tooltip showing `來源:[url]` + English original snippet preview. On homepage cards, this applies to ratio number and red-flag pills.
- **"未驗證" gray state (required by brief):** low-confidence fields render in `#4a5562` (textXdim) with tooltip `雙模型不一致,請至原站確認`.
- **Freshness chip:** `● 驗證於 Xh 前` appears on every card; mono 11px; green dot.

## State Management

Minimum store/state shape:
```ts
type AppState = {
  lang: 'zh' | 'en';                // persisted
  activeAssets: AssetId[];          // multi-select filter
  sort: 'ratio' | 'deals' | 'cheap' | 'newest';
  firms: Firm[];                    // fetched from API
  deals: Deal[];                    // fetched from API
  tickers: { symbol, last, pctChange }[]; // live-ish from API, top status bar
};
```

Firm and Deal data shapes are in `data.js`. Treat the values there as the **schema reference** (field names + types).

## Design Tokens

### Colors
```
--pfp-bg:       #0a0d0c   /* page background */
--pfp-panel:    #10141a   /* card / strip background */
--pfp-panelHi:  #161c25   /* hover/elevated card */
--pfp-line:     #1f2733   /* divider, card border */
--pfp-lineHi:   #2c3947   /* chip border, hover border */
--pfp-text:     #d6dde4   /* primary text */
--pfp-textDim:  #7d8b99   /* secondary text */
--pfp-textXdim: #4a5562   /* tertiary / mono labels */
--pfp-accent:   #ffc756   /* signal gold — CTAs, "good", success (default; was green #69e394 in original v1) */
--pfp-amber:    #ffc756   /* warnings, discount stamps, ratio yellow */
--pfp-red:      #ff6464   /* errors, trap flags, ratio bad */
--pfp-blue:     #5fb2ff   /* reserved */
```

Ratio thresholds: `< 1.5` green · `1.5–2.5` amber · `> 2.5` red.

### Typography
- **Latin / numerals / mono:** JetBrains Mono — weights 400/500/600/700/800
- **CJK + body:** Noto Sans TC — weights 400/500/600/700/800/900
- **Fallback chain:** `"Noto Sans TC", "Inter", system-ui, sans-serif`
- Body baseline: 14px / line-height 1.5

### Spacing
- Section padding: 32px horizontal, 32–72px vertical
- Card padding: 16px (regular) / 12px (compact)
- Card gap: 14px (firm grid) / 12px (deals row)
- Inner column gap: 8–12px

### Border radii (intentional!)
- **All cards, chips, strips: `border-radius: 0`** (this is the signature of the style — do not soften unless tweak `markRadius` is changed)
- Mark squares: `0` default, `8px` soft variant via tweak

### Shadows
- None. This style deliberately avoids elevation.

## Tweakable controls (live in the prototype)
The prototype exposes a Tweaks panel with these knobs — the dev codebase doesn't need to ship these as user settings, but they document the supported variations:
- `accent` — signal color, default `#ffc756` (gold). Other options `#69e394` (green) / `#5fb2ff` (blue) / `#ff7a45` (orange)
- `markRadius` — `0` (sharp) or `8` (soft)
- `density` — `compact` or `regular`
- `heroSize` — 36–80px
- `showTicker` — toggle for the hero stats strip

## Assets
No image assets used in this style. Firm logos are 2-character monogram tiles colored by a brand color (e.g. Apex = `#ff7a45`, Topstep = `#3b82f6`, MyForexFunds = `#ef4444`, FTMO = `#eab308`, Earn2Trade = `#10b981`, BluSky = `#60a5fa`). When real logos are available, replace the monogram `<div>` with a square logo image at the same dimensions.

Fonts are loaded from Google Fonts:
```
https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap
```

## Mock data
See `data.js` — 6 firms (Apex Trader Funding, Topstep, MyForexFunds, FTMO, Earn2Trade, BluSky) and 7 deals. 3 firms have active deals; MyForexFunds has 3+ red flags as the "warning poster child" example.

## Files in this bundle
- `PropFirmProMax.html` — entry HTML; loads React, fonts, scripts
- `Variation1.jsx` — the entire homepage React component (`V1`)
- `data.js` — mock firm + deal data + asset class + sort option definitions
- `tweaks-panel.jsx` — design-time tweak panel (you do NOT need to port this to production)

## Outstanding (not yet designed)
- Firm detail page (`/firms/[slug]`) — the original brief includes a full spec; design pending
- Source citation hover tooltips on data points
- "未驗證" gray state pattern
- Mobile breakpoints (current design is desktop-first @ 1280px)
