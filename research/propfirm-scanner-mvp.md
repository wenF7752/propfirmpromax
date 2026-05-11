## Status
- Design Concept: Approved (2026-05-10)
- Research: Complete, Ready for plan (2026-05-10)

## Amendment Log

### Amendment 2026-05-10 — Phase 1

**Original clause** (Design Concept § Constraints):
> "i18n: `@inlang/paraglide-sveltekit`(compile-time,零 runtime overhead)"

**Replacement clause**:
> "i18n: `@inlang/paraglide-js` with `paraglideVitePlugin`(compile-time,零 runtime overhead)"

**Evidence**: Phase 1 doc-fetcher (Context7 MCP query against canonical inlang docs at `inlang.com/m/gerre34r/library-inlang-paraglideJs`) confirmed the current canonical package is `@inlang/paraglide-js` with the `paraglideVitePlugin` Vite plugin. The older `@inlang/paraglide-sveltekit` is deprecated. User-visible i18n behavior is identical (compile-time, tree-shakable, zh-Hant unprefixed at `/`, EN at `/en`, AsyncLocalStorage SSR isolation, header toggle via `setLocale()`).

**Concurrence**: Both Codex evaluator and main agent agreed (Codex round 2 of Phase 1 eval; AMENDMENT_CONCUR rationale: "The Paraglide package rename is factual, implementation-only, and preserves the locked user-visible i18n behavior contract.").

### Amendment 2026-05-10 — Phase 2

**Original clause** (Design Concept § Data > `firms` column list):
> "id, name, slug, homepage, asset_classes (text[]), affiliate_code, affiliate_url_template, logo_url, red_flags_zh (text[]), red_flags_en (text[]), pros_cons_summary_zh, pros_cons_summary_en, last_scraped_at"

**Replacement clause**:
> "id, name, slug, homepage, asset_classes (text[]), affiliate_code, affiliate_url_template, logo_url, mark (varchar(2), nullable), mark_color (varchar(7), nullable), red_flags_zh (text[]), red_flags_en (text[]), pros_cons_summary_zh, pros_cons_summary_en, payout_rule_zh (text, nullable), payout_rule_en (text, nullable), last_scraped_at. Notes: `mark` and `mark_color` are temporary logo placeholders rendered only when `logo_url` is null, with no user-visible behavior beyond fallback rendering. `payout_rule_zh/en` are denormalized card headline fields sourced from withdrawal rules."

**Evidence**: The `design/` bundle delivered by Daisy on 2026-05-10 (`design/README.md` lines 60-83 and `design/data.js` lines 102-222) explicitly specifies on every firm card: a `payoutRule` field rendered in the card footer (e.g. "8/30 天首次"), and a 2-character monogram tile + brand color when no real logo exists. The mock data shows `mark`, `markColor`, `payoutRule` fields on every firm record. Without these schema columns, FirmCard cannot match the design's card layout. Daisy's instruction "use claude design" plus the design's high-fidelity status (per design README) makes the design the operative visual contract for homepage rendering. All four added columns are nullable so existing extraction logic continues to work without populating them.

**Concurrence**: Both Codex evaluator and main agent agreed (Codex round 2 of Phase 2 eval; AMENDMENT_CONCUR rationale: "The nullable `mark`, `mark_color`, `payout_rule_zh`, and `payout_rule_en` additions preserve the approved 'use claude design' direction because `design/data.js` includes `mark`/`markColor` on deal and firm records and `payoutRule` on every firm record, while limiting behavior to logo fallback and denormalized card display.").

# Design Concept: propfirm-scanner-mvp

## Brand
- Name: **PropFirmProMax**
- Domain: propfirmpromax.com (已購買)
- Hero tagline (zh-Hant, locked): **「Prop Firm 的水有多深?我幫你試過了 bro」**
- Sub-headline (草案): 「每日掃描美國 Prop Firm,陷阱條款幫你抓出來,優惠價格一頁看完。」

## Problem
全球華人 trader 想用 US-based prop firm 賺 USD,但所有現有比價工具(OnlyPropFirms、SaveOnPropFirms、PropFirmMatch)全是英文,且都是 static 比較表 — 沒有「今日優惠」feed,沒有把陷阱條款主動標出來,也不會告訴你資料是幾小時前更新的。Prop firm 規則一頁可以有 100 條,新手很容易踩到 trailing drawdown / consistency rule / scaling lock 這種陰招。我們做一個中文預設、deal-first、會主動警告陷阱、且每筆數據都附原文出處的掃描器,每天自動更新。

## In Scope
- Default UI: 繁體中文 (zh-Hant);header toggle 切換 English (en)
- 約 10 個手動整理的 US prop firm,涵蓋 futures / crypto / stocks / forex / options
- Homepage: 上方「今日優惠」橫向滾動 feed,下方 firm grid,預設用 AI weighted composite score 排序,可按 asset class 篩選
- Firm 卡片直接顯示: logo、名稱、asset class badges、最便宜 eval 價、ratio score、**red flag pills(中文翻譯)**、「驗證於 X 小時前」timestamp
- Firm 詳情頁: header / active deals / eval programs comparison / trading rules / withdrawal rules / eval rules / live account rules / AI 中文 pros-cons summary / source citations
- Affiliate code 只掛在 CTA 按鈕(如「前往註冊」),source URL 保持乾淨
- Hybrid scrape stack: Firecrawl 抓頁面,Claude Sonnet + GPT-4o-mini 雙 LLM cross-check 結構化抽取
- 每日 GitHub Actions cron 自動刷新

## Out of Scope / Non-goals
- User accounts、登入、儲存比較
- User reviews / ratings(全部 AI 生成)
- Trading signals / 策略建議
- Real-time 價格更新(每日一次)
- Native mobile app(只做 responsive web)
- 國際 prop firm section(用 asset class 取代)
- 價格歷史 chart
- Email / push 通知
- Changelog 頁(v2 再做)
- 簡體中文 toggle(v2 再加;先服務 zh-Hant 市場)
- 翻譯 prop firm 專業術語如「trailing drawdown」(保留英文,trader 圈通用)

## Constraints
- Stack: SvelteKit + Vite + TypeScript + Tailwind, Supabase (Postgres + storage), GitHub Actions cron
- AI: Anthropic Claude Sonnet (主) + OpenAI GPT-4o-mini (cross-check)
- Crawl: Firecrawl managed API
- i18n: `@inlang/paraglide-js` with `paraglideVitePlugin`(compile-time,零 runtime overhead)
- 預算: ~$20-40/month(Firecrawl ~$5,雙 LLM ~$15-30,Supabase free tier)
- 字體: Noto Sans TC (CJK) + JetBrains Mono (tabular numerals,所有價格/比率)

## Approach (direction, not plan)
1. **手動 firm registry** — `firms.json` 寫入 repo:`{ name, slug, homepage, key_pages: { rules, eval, faq, payout }, affiliate_code, asset_classes }`,~10 個 firm 一次整理。
2. **GitHub Actions 每日 cron** — 跑 scrape script,呼叫 Firecrawl 抓 markdown,丟給 Claude(structured output schema 強制 JSON),再丟給 GPT-4o-mini 跑同 prompt 做 cross-check。Schema 一次回 zh-Hant + en 雙語(展示字段),數值/術語只回英文。不一致欄位 flag 為 `unverified`,UI 上灰掉。
3. **Score 計算** — scrape 完計算:
   - `profit_goal_usd = profit_target_total_usd - account_size_usd`
   - `ratio_score = profit_goal_usd / max_loss_usd`(< 1.0 極佳,1.0–1.5 不錯,1.5–2.5 一般,> 2.5 難)
   - `true_cost_to_funding = base_price + monthly_fees + expected_resets`
   - `composite_score = ratio_score × (true_cost_to_funding / account_size_usd × 1000)`(越低越好)
4. **Red flag 抽取** — 同一次 LLM call 裡讓模型輸出 `red_flags_zh: text[]`(例:「移動止損」「一致性規則(單日不可超過總獲利 40%)」「禁止新聞交易」),最多顯示 3 個 + 「+N more」。
5. **SvelteKit SSR** — homepage / firm 頁 server-render,SEO 友好。Asset class filter 是 client-side。i18n 用 URL prefix `/`(zh-Hant 預設)vs `/en`。
6. **Confidence-aware UI** — 每個數據 hover 顯示 source URL + 原文 snippet + 「驗證於 X 小時前」;低 confidence 灰色 + tooltip「雙模型不一致,請至原站確認」。

## Behavior Contract

### Homepage
- Header: logo、「中 / EN」toggle、asset class chips
- Hero: tagline + sub-headline + 「看今日優惠 ↓」anchor button
- Section 1「今日優惠」: 橫向滾動卡片(5–8 張)— firm logo、優惠標題、折扣 badge、到期提示、「查看優惠」CTA
- Section 2: Firm grid(3–4 列 desktop, 1 列 mobile),按 composite_score 排序
  - 每張卡片:logo、名稱、asset class badges、最便宜 eval 價(若有 deal 顯示劃線原價)、ratio score 顏色 pill、**red flag pills 一列**、「驗證於 6 小時前」
- Sort dropdown:「最划算」(composite, 預設)/「有優惠優先」/「最便宜」/「最新優惠」

### Firm 詳情頁 (/firms/[slug])
1. Hero: logo、名稱、asset class badges、主 affiliate CTA「前往 [Firm 名稱] 註冊」
2. 進行中優惠
3. Eval programs 比較表(highlight 最佳 ratio 那行)
4. Trading / Withdrawal / Eval / Live account rules(分區或 tab)
5. AI 中文 pros / cons 總結
6. 「驗證於 [timestamp]」+「回報資料錯誤」連結

### 失敗模式
- Firm 站點抓不到 → 顯示舊資料 + 顯眼「已 N 天未驗證」warning
- 雙 LLM 不一致 → 灰色 + 「未驗證」badge
- 偵測到新優惠 → 直接 publish(無人工審核),但寫入 `scrape_runs.diff_log`

## Data

Supabase Postgres tables:

### `firms`
- id, name, slug, homepage, asset_classes (text[]), affiliate_code, affiliate_url_template, logo_url
- mark (varchar(2), nullable), mark_color (varchar(7), nullable) — temporary logo placeholders rendered only when `logo_url` is null
- red_flags_zh (text[]), red_flags_en (text[])
- pros_cons_summary_zh, pros_cons_summary_en
- payout_rule_zh (text, nullable), payout_rule_en (text, nullable) — denormalized card headline fields sourced from withdrawal rules
- last_scraped_at

### `eval_programs`
- id, firm_id, name, account_size_usd
- base_price_usd, current_price_usd
- profit_target_total_usd, profit_goal_usd (computed: total − size)
- max_loss_usd, daily_loss_limit_usd
- profit_split_pct
- ratio_score (computed: profit_goal / max_loss)
- true_cost_to_funding_usd, composite_score
- source_url, source_snippet, confidence, last_verified_at

### `deals`
- id, firm_id, eval_program_id (nullable)
- title_zh, title_en, description_zh, description_en
- discount_pct, promo_code
- starts_at, ends_at, detected_at
- source_url, source_snippet, status

### `rules`
- id, firm_id, category (trading/withdrawal/eval/live_account)
- rule_key, rule_value_text (英文,保留術語), rule_value_numeric
- source_url, source_snippet, confidence, last_verified_at

### `scrape_runs`
- id, firm_id, started_at, completed_at, status
- pages_scraped, errors_json, llm_cost_usd, diff_log (jsonb)

## Test Environment
- Dev Server URL: http://localhost:5173
- Start Command: `npm run dev`(專案 init 後;`npm create svelte@latest`)
- Setup Notes: env vars — `SUPABASE_URL`、`SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_KEY`、`ANTHROPIC_API_KEY`、`OPENAI_API_KEY`、`FIRECRAWL_API_KEY`。無 auth、無 seed user。Seed data = 本地手動跑一次 scrape script。

## Success Criteria
MVP「done」條件(都在 dev 環境):
- 10 個 curated firm 全部成功跑完 scrape pipeline,firms / eval_programs / rules / deals 表有對應資料
- Homepage 預設 zh-Hant 渲染,EN toggle 可切;deal feed + firm grid + asset class filter 全部 work
- Firm 詳情頁渲染所有 9 個 section,source citations 可 hover,「驗證於 X 小時前」顯示正確
- 至少 1 張 firm 卡片顯示 red flag pills(中文)
- 至少 1 個 active deal 被正確偵測並出現在 homepage
- GitHub Actions cron workflow 寫好(staging Supabase 至少跑通一次)

## Open Questions / Deferred Decisions
- `composite_score` 的最終加權係數(scrape 第一輪資料進來後 empirical tune)
- Logo 來源策略(Clearbit / 手動上傳 / 從 firm site 抓)— 留到實作
- 「回報資料錯誤」連結目的地(mailto / Tally form / GitHub issue)
- Analytics 工具(Plausible / Umami / 都不裝)— 不在 MVP
- 簡體中文 toggle — v2

## Assumptions
- Firecrawl 處理目標 prop firm site 的 JS 渲染夠用,不需要 per-firm 客製化
- Claude Sonnet 一次 call 裡產生 zh-Hant + en 雙語 JSON output 可靠且不顯著加成本
- 10 個初始 firm 不主動 block scraper(若有,fallback 到 Browserless self-host)
- 「trailing drawdown」這類術語保留英文 trader 圈反而更易讀(Q-final-1 預設 A;可在實作前改為 B/C)
- Trader 看到「我幫你試過了 bro」這種 meme tone 會覺得親切,不會覺得不專業
- `profit_target_total − account_size` 公式對所有 firm 適用(部分 firm 用 trailing drawdown 或 sub-account 結構,可能需要 per-firm fallback,標為風險)

---

# Research Findings

## SvelteKit 2.x

- **Init command** is now `npx sv create my-app` (the `sv` CLI replaces the old `npm create svelte@latest`). Online tutorials referencing the old command are stale.
- **SSR pattern**: `+page.server.ts` for anything that touches Supabase / private env / runs once — `+page.ts` is universal and runs twice (server then client hydration), which double-fires side effects.
- **Env vars**: prefer `$env/static/private` (build-time, tree-shakable, errors loudly if missing). Use `$env/dynamic/private` only for values that can change between build and runtime. Both are server-only.
- **Routes**: dynamic segment `src/routes/firms/[slug]/+page.server.ts` exposes `params.slug`. Route groups `(group-name)/` have no URL effect, scope `+layout.svelte` only.
- **Supabase integration**: official `@supabase/ssr` quickstart pattern — `createServerClient` in `hooks.server.ts` wires per-request cookies into `event.locals`.

## Svelte 5 (runes mode)

- Use `let x = $state(0)`, `let y = $derived(x * 2)`, `$effect(() => ...)`, `let { foo } = $props()`.
- Event handlers are plain props: `onclick={...}` not `on:click={...}`.
- **Snippets replace slots**: `{#snippet header()}...{/snippet}` + `{@render header?.()}`.
- **SSR footgun**: never put `$state` at module level in a `.svelte.ts` module — it's shared across all SSR requests on the same Node process. Use `setContext` / `createContext` for per-request shared state.

## Paraglide (i18n) — package rename detected

- **Package rename resolved by Amendment 2026-05-10**: doc-fetcher confirmed the canonical package is `@inlang/paraglide-js` with `paraglideVitePlugin`; the older `@inlang/paraglide-sveltekit` is deprecated. Design Concept § Constraints amended inline (see Amendment Log at top of file). User-visible behavior unchanged: compile-time, tree-shakable, AsyncLocalStorage-per-request.
- **zh-Hant unprefixed at `/`, EN at `/en`** is the default behavior when `baseLocale: 'zh-Hant'` is set in `project.inlang/settings.json` and strategy is `['url', 'baseLocale']`. No custom URL patterns needed.
- **Recommended strategy**: `['url', 'cookie', 'baseLocale']` so returning users land on their preferred language even before URL strategy fires. `setLocale('en')` from a header toggle handles both URL navigation and cookie write in one call.
- **Message catalogs**: flat JSON `messages/zh-Hant.json` + `messages/en.json` with ICU-style placeholders. Compiler emits typed message functions to `$lib/paraglide/messages` — used as `m.greeting({ name })`.
- **SSR safety**: `paraglideMiddleware` in `hooks.server.ts` uses AsyncLocalStorage to isolate locale per concurrent request — no cross-request bleed.

## Supabase (@supabase/supabase-js v2.58.0 + @supabase/ssr)

- **Two clients, two keys**:
  - `createServerClient` (anon key) inside `hooks.server.ts` for SvelteKit SSR — per-request cookie jar, attached to `event.locals`.
  - `createClient` (service role key) for the scraper Node script — bypasses RLS entirely. Service role key MUST stay in GitHub Actions secrets, NEVER prefixed `VITE_*`/`PUBLIC_*`.
- **Computed columns** (`GENERATED ALWAYS AS (expr) STORED`) surface as read-only via PostgREST — `.select()` them, never include in upsert payloads. This works for `profit_goal_usd = profit_target_total_usd - account_size_usd` and `ratio_score = profit_goal_usd / max_loss_usd`.
- **Bilingual upsert pattern**: include both `field_zh` and `field_en` in the same row literal — atomic, single round-trip, no locale-pass races.
- **RLS posture** for public-read / privileged-write: enable RLS on every table, add `FOR SELECT USING (true)` for anon read, do NOT add a service_role policy (it bypasses anyway, adding one creates false security impressions).
- **Array filtering**: `.contains()` (`@>`) and `.overlaps()` (`&&`) for `text[]` columns like `asset_classes`.

## Anthropic SDK (@anthropic-ai/sdk)

- **Strict JSON** via `tool_use`: define one extraction tool with full JSON Schema `input_schema`, force with `tool_choice: { type: 'tool', name: 'extract_propfirm_data' }`. More battle-tested than `response_format` for nested schemas.
- **Prompt caching is critical for our daily-rerun pattern**: add `cache_control: { type: 'ephemeral', ttl: '5m' }` (or `'1h'`) on (a) the system prompt block, (b) the tool definition object. We re-send the same large extraction schema for every page → cache hit shrinks input cost ~90% on the static prefix. Cache-write ≈ $0.30/M, cache-read ≈ $0.03/M (vs. $3/M normal input).
- **Pricing baseline**: $3/M input, $15/M output. With caching, daily ~150-page scrape stays well within the $20-40/month MVP budget.
- **Bilingual output in one call**: include both `field_zh` and `field_en` keys as `string` + `required` in the tool schema — model populates both in a single call with no extra round-trip.
- **Model ID**: latest stable Sonnet alias — confirm exact ID at implementation time (SDK type union is the source of truth).

## OpenAI SDK (openai v6.1.0)

- **Strict JSON** via `response_format: { type: 'json_schema', strict: true, name, schema }` on `client.chat.completions.create()`. Easier path: `client.chat.completions.parse()` + `zodResponseFormat(MySchema, 'name')` — auto-converts Zod to a strict-mode-compatible JSON Schema, returns typed `.parsed`.
- **Strict mode constraints**: every object property must be in `required`, `additionalProperties: false`, no `anyOf` at top-level, no unconstrained recursion. The vendored `zod-to-json-schema` is patched to satisfy these.
- **Cross-check model**: `gpt-4o-mini` ($0.15/M input, $0.60/M output) is the cheapest battle-tested option with strict mode. `gpt-5-nano` ($0.05/$0.40) and `gpt-5-mini` ($0.25/$2.00) exist if available in tier — newer, less battle-tested for strict JSON.
- **Determinism for cross-check**: `temperature: 0` + fixed `seed` integer. Response includes `system_fingerprint`; identical seed + identical fingerprint = reproducible. Treat as "highly reproducible" not bit-perfect.

## Firecrawl (@mendable/firecrawl-js, v2 API)

- **Endpoints**: `/v2/scrape` (single URL) and `/v1/batch/scrape` (multi-URL, also supports `asyncMode: true` with `jobId` polling). Official Node SDK is `@mendable/firecrawl-js`.
- **JS rendering by default** — every scrape is headless browser. Use `waitFor: 1000-3000` for late-render SPAs.
- **Anti-bot**: `proxy: "enhanced"` per-request handles Cloudflare / 401-403 walls. Recommended pattern: try normal → check `metadata.statusCode` → retry with `proxy: "enhanced"` on failure.
- **Caching gotcha**: 2-day default cache (`maxAge: 172_800_000`) speeds responses BUT still consumes 1 credit per page. Cache only saves latency, not money. Force fresh with `maxAge: 0`; opt out of caching with `storeInCache: false`.
- **Pricing tiers NOT in Context7 docs** → verify directly at firecrawl.dev/pricing before locking the cost estimate. ~150 pages/day suggests Hobby tier should suffice but exact ceilings need confirmation.
- **Output formats**: `markdown` (clean, LLM-friendly), `html`, `rawHtml`, `links`, `screenshot`. Use `markdown` + `onlyMainContent: true` for extraction pipeline.

## Tailwind CSS v4.1 (major v3 → v4 break)

- **Setup**: `@tailwindcss/vite` plugin (NOT PostCSS) for SvelteKit. CSS entry is just `@import "tailwindcss";` — three `@tailwind` directives are gone.
- **Config moved to CSS**: `tailwind.config.js` no longer exists by default. All theme config lives in an `@theme { ... }` block in your main CSS file.
- **Font registration** for Noto Sans TC + JetBrains Mono:
  ```css
  @theme {
    --font-sans: "Noto Sans TC", system-ui, sans-serif;
    --font-mono: "JetBrains Mono", ui-monospace, monospace;
  }
  ```
  Generates `font-sans` / `font-mono` utilities automatically.
- **Tabular numerals**: built-in `tabular-nums` utility (no custom config needed). Apply to all price / ratio cells.
- **Dark-mode-first with manual toggle**: default is media-query — must override with `@custom-variant dark (&:where(.dark, .dark *));` for class-based control. Toggle via `document.documentElement.classList.toggle('dark', ...)` + `localStorage` persistence.

## shadcn-svelte (1.0.0-next.19)

- **Svelte 5 runes ready**. All catalog components use `$props()` / `$state()` / `$bindable()` / snippets natively.
- **All 9 components needed are available**: Card, Badge, Button, Tooltip, Tabs, Table (with DataTable variant), ScrollArea, Toggle, Skeleton. Install one-by-one via `npx shadcn-svelte@latest add <name>`, or batch with `--all`.
- **Tailwind v4 supported** (migration guide at `shadcn-svelte.com/docs/migration/tailwind-v4`).
- **Tooltip primitive** (bits-ui-backed) supports `Tooltip.createTether` for **singleton tethered tooltips** — exactly the pattern we need for source-citation hovers across many data points sharing one floating node.
- **Theming**: CSS variables on `:root` (light) and `.dark` (dark). For dark-mode-first, default `<html class="dark">` and treat `:root` as the light override.

## GitHub Actions cron

- **Cron syntax**: 5 fields, UTC by default; modern syntax supports inline `timezone:` (IANA name). Min interval = 5 min.
- **Reliability caveat**: scheduled runs CAN be delayed or silently skipped under high GitHub load — there's no SLA. **Avoid `:00` minute** (load spike); offset to `:17` or `:43`.
- **Timeout**: default 6h; explicitly set `timeout-minutes: 30` for our 5-15 min scrape job.
- **Secrets**: repo or environment-scoped, accessed as `${{ secrets.NAME }}`. Never via `VITE_*` prefixed names that would leak to client bundle.
- **Concurrency**: add workflow-level `concurrency: { group: scrape-job, cancel-in-progress: false }` to queue overlapping runs (don't cancel — let in-flight finish cleanly).
- **Dual-trigger pattern** (cron + manual): combine `schedule` and `workflow_dispatch` under one `on:` block, share job definition. Critical for development testing.
- **Failure notification**: NO built-in email for scheduled runs. Add a final `if: failure()` step calling a Slack/Discord webhook (or similar).

## Knowledge Base — 14 Relevant Priors

Cross-references from `~/.claude/knowledge/` directly applicable to this MVP:

| Priority | Knowledge Entry | Apply Where |
|---|---|---|
| HIGH | parseInt is permissive (`'$50,000'` → 50) | Currency extraction in scrape pipeline — strip punctuation, validate with `/^\d+$/`, then `Number()` |
| HIGH | Cannot export $derived from .svelte.ts module | Any shared state module exposing computed views — export functions, not values (svelte-check WON'T catch the SSR 500) |
| HIGH | Module-level $state leaks across SSR requests | Use `setContext` / `createContext` for any cross-component shared state |
| HIGH | TTL caches should cache only stable states | `scrape_runs.status` cycles through pending/running/complete/failed — gate cache writes on terminal states only |
| HIGH | Silent auto-correction at boundaries hides contract violations | Dual-LLM disagreement: don't silently average / pick — log every disagreement, surface in `scrape_runs.diff_log` so model drift stays visible |
| MED | $effect resets race user input | Any UI filter/load with $effect-driven reset will undo user clicks mid-fetch — reset in the handler, not the effect |
| MED | $effect accidental dependencies | Watch any $effect that polls or subscribes — use `untrack()` for selective exclusion, `onMount` for one-shot init |
| MED | Cross-concern cancellation gap | Per-firm scrape job AbortControllers must cross-cancel on global invalidation, not just self-cancel |
| MED | AbortController state reset at abort source | Drain `running → idle` state at the abort source itself, not in the catch block of the caller |
| MED | TS row types should reflect DB nullability | Bilingual fields where one locale may be missing — type as nullable, guard in JS, don't lie based on current SQL filters |
| MED | $state + tagged unions need whole-object reassignment | `scrape_runs.status` discriminated union — assign full variant, not field-by-field |
| MED | Deep modules / deletion test | Apply to any proposed `FirecrawlAdapter` / `AnthropicParser` — if deleting concentrates complexity, keep; if it scatters one call site, inline |
| MED | Seam discipline (one adapter is hypothetical) | Anthropic + OpenAI behind a shared extraction interface = justified seam (two real adapters). `ScraperPort` with only Firecrawl + a mock = hypothetical, defer |
| LOW | TS cast-to-mutate hides modeling gaps | Bilingual schema row types — declare fields explicitly, don't smuggle via intersection casts |

## Risks Surfaced By Research

These are risks the research identified that the design concept's Assumptions section did not anticipate. They do NOT contradict locked requirements but warrant explicit Phase 2 validation steps.

1. **Bilingual single-call output — quality and cost not validated.** The design concept assumes Claude can return zh-Hant + en in one tool call "reliably and not significantly more costly". Research confirms the *schema-level* feasibility (both fields as `required` strings) but does NOT validate (a) zh-Hant translation quality for prop-firm trader vocabulary (e.g. is "Trailing Drawdown" left in English or auto-translated to 「移動止損」 against our anti-pattern), nor (b) the output-token cost increase — CJK characters take ~2x tokens vs Latin text for equivalent content, so bilingual output materially increases the OUTPUT side (Anthropic billing $15/M output is the dominant cost, prompt caching only helps INPUT). **Phase 2 action**: include a "sample extraction smoke test" task that runs one real prop firm page through the bilingual extraction, measures output token count, and spot-checks zh-Hant translations for term preservation. Decision gate: if bilingual single-call costs >2x or fails the term-preservation check, fall back to "extract in English only, then translate `pros_cons_summary_en` and `red_flags_en` to zh in a separate cheaper call (or precompute at scrape time using a translation-only prompt)".

2. **Firecrawl pricing tier ceiling unconfirmed.** Already noted in Open Questions — repeated here because it has a budget consequence: 150 pages/day × 30 days = 4,500 credits/month. If Hobby tier credit ceiling is below that, monthly cost jumps to next tier. Phase 2 must verify before locking infra.

3. **Currency parsing footgun (knowledge base HIGH).** `parseInt('$50,000')` returns 50. The scrape pipeline must strip non-digit characters and validate with regex before `Number()`. Phase 2 plan must include a parse helper as an explicit task, not assume it.

4. **Dual-LLM disagreement logging is mandatory, not optional (knowledge base HIGH).** "Silent auto-correction at boundaries" knowledge entry says: every LLM disagreement must be logged in `scrape_runs.diff_log`, not silently averaged or picked. Phase 2 plan must specify the diff_log JSON schema and surface counter-examples in CI.

## Supabase Operational Tooling

The design concept locks Supabase but doesn't specify the operational stack around it. Phase 2 will need:

- **Schema migrations**: `supabase` CLI (`supabase init`, `supabase migration new <name>`, `supabase db push`). Migrations live in `supabase/migrations/` — checked into repo. Local dev uses `supabase start` (Docker) for Postgres + Studio + Storage; production points to the hosted project via `SUPABASE_URL`. Migrations include the `GENERATED ALWAYS AS STORED` columns for `profit_goal_usd`, `ratio_score`, `composite_score`.
- **TypeScript type generation**: `supabase gen types typescript --project-id <id> --schema public > src/lib/types/database.ts`. Run as part of CI on schema change to keep `Database` type in sync with table shape. `@supabase/supabase-js` is generic over `Database` for end-to-end type safety.
- **Storage bucket for `firms.logo_url`**: design concept lists three logo strategies as Open Questions (Clearbit / manual / scrape). Phase 2 should pick one. Recommended path: Supabase Storage bucket `firm-logos`, public-read RLS, manual upload via Studio (10 firms = ~10 minutes one-time work), `logo_url` stores the public URL. Avoids Clearbit dependency and per-firm scrape brittleness.
- **Vite + TypeScript baseline (framework-owned, no separate research needed)**: SvelteKit's `sv create` scaffolds `vite.config.ts` and `tsconfig.json` extending `.svelte-kit/tsconfig.json` — neither should be hand-tweaked beyond adding the `@tailwindcss/vite` and `paraglideVitePlugin` plugins. Strict TypeScript is the scaffolder default; no override needed.

## Open Questions Surfaced By Research

1. **Firecrawl pricing tiers** — Context7 docs don't include current pricing. Must verify at firecrawl.dev/pricing before final cost commitment. Plan should include a "fallback to Browserless self-host" if Hobby tier ceiling is too low for ~150 pages/day.
2. **Paraglide package name** — RESOLVED via Amendment 2026-05-10 (see Amendment Log). Design Concept § Constraints now reads `@inlang/paraglide-js` with `paraglideVitePlugin`.
3. **Anthropic model ID** — `claude-sonnet-4-6` per current SDK type union; verify exact ID at implementation time since the union may evolve.
4. **Whether to use Zod for OpenAI schema** — `zodResponseFormat` is the cleanest path since the vendored `zod-to-json-schema` is patched for strict mode. Decision deferred to plan / implementation phase.
5. **scrape_runs.diff_log shape** — knowledge base flags that we MUST log dual-LLM disagreements. Design concept already includes `diff_log (jsonb)`. Plan should specify the exact schema (fields disagreed, both values, confidence-of-resolution).

## Drift Check vs Locked Requirements

- ✅ Anthropic Claude Sonnet (主) + OpenAI GPT-4o-mini cross-check — both have strict-output paths confirmed
- ✅ Firecrawl managed API for crawling — JS rendering by default, anti-bot via `proxy: enhanced`
- ✅ `@inlang/paraglide-js` with `paraglideVitePlugin` (Design Concept amended 2026-05-10 per Amendment Log; replaces deprecated `@inlang/paraglide-sveltekit`). Behavior contract unchanged.
- ✅ GitHub Actions cron — confirmed; reliability caveat noted (offset off the hour, manual webhook for failure alerts)
- ✅ Noto Sans TC + JetBrains Mono via Tailwind v4 `@theme` — confirmed
- ✅ shadcn/ui primitives via shadcn-svelte port — Svelte 5 ready, all 9 needed components available
- ✅ Supabase Postgres with computed columns — confirmed via `GENERATED ALWAYS AS STORED` + RLS posture documented
- ✅ Budget ~$20-40/month — within reach with prompt caching (Anthropic) + GPT-4o-mini cross-check + Firecrawl Hobby (pending pricing confirmation)

No blocking drift.

---

# Appendix A: Claude Design Prompt (草稿,給 claude.ai design 用)

```text
Design a desktop-first responsive web app called "PropFirmProMax" — a Traditional 
Chinese-language scanner that helps Chinese-speaking traders compare US-based 
prop trading firm evaluations, surface today's deals, and warn about hidden trap 
clauses (trailing drawdown, consistency rules, scaling locks).

BRAND DNA:
- Domain: propfirmpromax.com
- Tagline (hero, exact text): 「Prop Firm 的水有多深?我幫你試過了 bro」
- Sub-headline (草案,可微調): 「每日掃描美國 Prop Firm,陷阱條款幫你抓出來,優惠價格一頁看完。」
- Voice: 老司機 / community-trader energy. Not corporate. Not crypto-bro. Not 
  Bloomberg-cold. A peer who already got burned and now warns you.
- Aesthetic: dark mode first. Data-dense but breathing room. Subtle Chinese 
  internet aesthetic — slightly playful microcopy, but every number is precise 
  and trustworthy.

TYPOGRAPHY:
- Body / UI: Noto Sans TC (主), Inter (拉丁字符 fallback)
- All prices, ratios, percentages: tabular numerals — JetBrains Mono or IBM Plex Mono
- Hierarchy must work in CJK characters — avoid font weights below 400 for 中文

LANGUAGE & i18n:
- Default UI: 繁體中文 (zh-Hant)
- Header toggle: 「中 / EN」 chip in top-right, single-click switch
- Mock copy: provide BOTH zh-Hant and EN versions for hero, nav, all CTAs

PAGES TO DESIGN:

1. Homepage (/)
   - Header: logo "PropFirmProMax", 中/EN toggle, asset class filter chips 
     (期貨 / 加密 / 股票 / 外匯 / 選擇權), all multi-select
   - Hero: tagline + sub-headline + anchor button「看今日優惠 ↓」
   - Section "今日優惠": horizontally-scrollable card row (5-8 visible). Each card: 
     firm logo, deal title, discount badge, expiry hint, CTA「查看優惠」
   - Section "所有 Prop Firm" + sort dropdown 「最划算 / 有優惠優先 / 最便宜 / 最新優惠」
   - Firm grid (3-4 cols desktop, 1 col mobile). Each card shows:
     * logo + 名稱 + asset class badges
     * 最便宜 eval 價 (with strikethrough original if discounted)
     * Ratio score pill: green if <1.5, yellow 1.5-2.5, red >2.5
     * Composite score (small label「綜合分」+ number)
     * Red flag pills row (max 3 visible, e.g. ⚠️ 移動止損, ⚠️ 一致性規則, +2 more)
     * "Active deal" badge if any
     * Footer of card: "驗證於 6 小時前" + small CTA「查看詳情 →」

2. Firm detail page (/firms/[slug])
   - Hero: large logo, firm 名稱, asset class badges, primary affiliate CTA
     「前往 [Firm 名稱] 註冊」(high-contrast, large)
   - Active deals strip
   - Eval programs comparison table — columns: 帳戶規模 / 價格(劃線原價 + 折後價)/ 
     獲利目標 / 最大虧損 / Ratio / 日內限制 / Profit Split. Highlight best-ratio row 
     with subtle green tint.
   - Tabs or sections: 交易規則 / 出金規則 / 評估規則 / 實盤帳戶規則
     Each rule = row showing label (中文) + value (英文/數字保留) + small ⓘ icon
     that reveals source URL + 原文 snippet on hover.
   - "AI 總結" section: 優點 (green check) and 缺點 (red mark) bullets, in zh-Hant
   - Footer: 「最後驗證:[timestamp]」+「回報資料錯誤」link

CRITICAL UI PRIMITIVES:
- Source citation hover: every data point has hover state showing 
  「來源:[url]」+ 原文 snippet preview (English text, since source is English)
- "未驗證" gray state: low-confidence fields rendered grayed with tooltip 
  「雙模型不一致,請至原站確認」
- "驗證於 Xh 前" freshness chip on every section
- Affiliate transparency: small gray text near every affiliate CTA: 
  「您透過此連結註冊,我們會獲得佣金,不影響您的價格」

ANTI-PATTERNS TO AVOID:
- 不要 hero illustration / marketing fluff / 動畫
- 不要紫色漸層、glassmorphism、emoji 做裝飾(只用在 red flag pills 的 ⚠️ 和 hero anchor 的 ↓)
- 不要假 testimonial、不要「100% 免費!」徽章
- 不要 popup、不要 email capture、不要 "Subscribe to newsletter"
- 不要過度翻譯專業術語 — "Trailing Drawdown" 比 "移動止損" 在 trader 圈更通用,
  保留英文,但 hover tooltip 給中文解釋

DELIVERABLE:
A single React + Tailwind component file (or set), using shadcn/ui primitives 
where helpful. Use realistic mock data for ~6 firms (Apex Trader Funding, 
Topstep, MyForexFunds, FTMO, Earn2Trade, BluSky), with 2-3 of them showing 
active deals and at least 1 with multiple red flag pills. All copy in 
繁體中文 by default; provide EN versions for the toggle.
```
