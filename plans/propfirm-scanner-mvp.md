## Status

<!--
Markers below are appended as the workflow progresses. Exact strings, do not reword.
-->
- Plan: Approved by user (2026-05-10)
- Type Contract: Approved (2026-05-10)
- Test Plan: Approved (2026-05-10)

# Plan: propfirm-scanner-mvp

## Restated Problem

Build the first deliverable iteration of PropFirmProMax: a 繁體中文-default web app (with English toggle) that scans ~10 manually-curated US prop trading firms once per day, extracts deals + rules + eval programs via dual-LLM cross-checked structured extraction (Claude Sonnet primary + GPT-4o-mini cross-check), and renders a deal-first homepage + per-firm detail page. The homepage's visual direction is now locked by the `design/` bundle (老司機 Terminal aesthetic — sharp corners, mono-heavy, Bloomberg-board energy, gold accent `#ffc756`). Firm detail page design is pending; this plan delivers a spec-driven default detail page that satisfies the locked Behavior Contract until the design lands. Two minor design-driven additions appear in the homepage that exceed the locked Design Concept's card spec: a top status bar with a market ticker (NQ/ES/BTC) and a per-firm `payoutRule` field on each card. The market ticker is **mocked for MVP** (static placeholder values) since real market data integration is not in the locked scope; the `payoutRule` field is added as an extracted, denormalized headline field and treated as a Type C amendment proposal during Codex eval (see Risks).

## Assumptions and Constraints

**Assumptions:**

1. Daisy will hand-curate `firms.json` with 10 entries: `name, slug, homepage, key_pages: { rules, eval, faq, payout }, affiliate_code, asset_classes, mark, mark_color`. The `mark` (2-char monogram) and `mark_color` (hex) act as logo placeholders until real logos are uploaded to Supabase Storage.
2. Firecrawl Hobby tier (or equivalent) will accommodate 10 firms × ~5 pages × 30 days = ~1,500 credits/month + ad-hoc retries; cost confirmed within $20-40/month MVP budget by checking firecrawl.dev/pricing during T2.
3. Anthropic prompt caching with `cache_control: ephemeral` on the system prompt + tool definition will cut INPUT cost on the static prefix by ~90%, keeping total Anthropic spend within budget despite bilingual (zh + en) OUTPUT.
4. Supabase free tier (500MB Postgres + 1GB Storage) is sufficient for 10 firms' data + logo bucket throughout MVP.
5. zh-Hant translation quality from Claude Sonnet is acceptable for prop-firm trader vocabulary based on a smoke test in T16; if not, fall back to "extract in English only + translate in a second cheaper Claude Haiku call" (R2 mitigation).
6. The 10 initial firms do not actively block Firecrawl with anti-bot beyond what `proxy: "enhanced"` handles. If they do, escalate per R1.
7. Design's `payoutRule` field can be reliably extracted as a single short string from each firm's withdrawal rules page by the same LLM pipeline (treat as one of the rules, denormalized onto firms for card display).
8. Daisy will run Phase 5 (Execute) in a fresh session per their request; this plan must therefore be fully self-contained and unambiguous.

**Constraints:**

- **HARD:** Stack locked to SvelteKit 2.x + Vite + TypeScript + Tailwind v4 + Supabase + GitHub Actions cron (per Design Concept § Constraints).
- **HARD:** AI stack locked to Anthropic Claude Sonnet primary + OpenAI GPT-4o-mini cross-check + Firecrawl crawling.
- **HARD:** UI default 繁體中文, EN toggle via `@inlang/paraglide-js` (per Amendment 2026-05-10).
- **HARD:** No user accounts, no reviews, no real-time, no native app, no email/push, no international firm section, no zh-Hans toggle.
- **HARD:** Visual direction locked by `design/` bundle README (老司機 Terminal: sharp corners, mono-heavy, gold accent, no gradients/illustrations).
- **HARD:** Database READ ONLY for the orchestrator (per Daisy's CLAUDE.md). Schema migrations via `supabase` CLI files; this plan does not run mutations directly.
- **SOFT:** Daisy may push back on any assumption above before approving the plan; this is the last user gate before implementation.

## Files Affected

**Created:**

- `package.json`, `tsconfig.json`, `vite.config.ts`, `svelte.config.js`, `.gitignore` — `sv create` scaffold (T1)
- `.env.example` — documents required env vars (T6)
- `README.md` — project overview pointing at `research/` and `plans/` (T1, optional)
- `src/app.html`, `src/app.css` — base HTML + Tailwind v4 entry with `@theme` color tokens + Google Fonts link (T4, T22)
- `src/hooks.server.ts` — Paraglide middleware + Supabase server client wiring (T5, T7)
- `src/lib/server/supabase.ts` — `createServerClient` factory for SSR loads (T7)
- `src/lib/server/scrape-supabase.ts` — `createClient` (service role) factory for the scrape script only; tagged `.server.ts` so it cannot leak to client bundle (T7)
- `src/lib/types/database.ts` — generated DB types from `supabase gen types typescript` (T11)
- `src/lib/types/extracted.ts` — shared type for the LLM extraction output schema (T13)
- `src/lib/components/ui/*` — shadcn-svelte primitives, installed via CLI not hand-written (T22 prep)
- `src/lib/components/StatusBar.svelte` — top status bar with LIVE indicator + last scan + firm count + decorative ticker mock (T24a)
- `src/lib/components/NavBar.svelte` — main nav row with logo + asset chips + lang toggle (T24b)
- `src/lib/components/Header.svelte` — composes StatusBar + NavBar (T24c)
- `src/lib/components/StaleWarning.svelte` — `「⚠ 已 N 天未驗證」` band when last_verified_at stale or null (T39)
- `src/lib/components/LangToggle.svelte` — 中/EN chip with `setLocale` (T25)
- `src/lib/components/Hero.svelte` — homepage hero with tagline + sub-headline + CTA + affiliate disclaimer (T26)
- `src/lib/components/TickerStrip.svelte` — 4-cell aggregate stats grid (T27)
- `src/lib/components/DealsRow.svelte` — horizontal-scroll wrapper (T28)
- `src/lib/components/DealCard.svelte` — single deal card (T29)
- `src/lib/components/FirmCard.svelte` — firm grid card (T30)
- `src/lib/components/RedFlagPill.svelte` — red flag pill primitive (T31)
- `src/lib/components/RatioPill.svelte` — colored ratio number (T31)
- `src/lib/components/FreshnessChip.svelte` — `● 驗證於 X 小時前` chip (T31)
- `src/lib/components/SourceCitation.svelte` — hover tooltip for source URL + snippet (T37)
- `src/routes/+layout.svelte`, `src/routes/+layout.server.ts` — Header inclusion + lang detection (T23)
- `src/routes/+page.svelte`, `src/routes/+page.server.ts` — homepage (T32, T33)
- `src/routes/firms/[slug]/+page.svelte`, `src/routes/firms/[slug]/+page.server.ts` — firm detail (T34, T35)
- `messages/zh-Hant.json`, `messages/en.json` — Paraglide message catalogs (T36)
- `project.inlang/settings.json` — Paraglide locale config (T5)
- `firms.json` — registry of 10 firms (T10)
- `scripts/scrape.ts` — top-level scrape CLI entry, dispatches per-firm with per-firm isolation (T20a)
- `scripts/lib/scrape-firm.ts` — `scrapeFirm(firm)` per-firm orchestrator (T20b)
- `scripts/lib/persist-firm.ts` — `persistFirmResult(client, result)` Supabase upsert + scrape_runs row (T20c)
- `scripts/lib/firecrawl-fetch.ts` — Firecrawl wrapper with anti-bot retry (T14)
- `scripts/lib/anthropic-extract.ts` — Claude tool-use extraction; tool definition imported from `extracted.ts` per Depth Pass (T16)
- `scripts/lib/openai-extract.ts` — GPT-4o-mini strict-JSON cross-check (T17)
- `scripts/lib/cross-check.ts` — field-by-field merger + diff_log builder (T18)
- `scripts/lib/score.ts` — pure ratio / true_cost / composite functions (T19)
- `scripts/lib/parse-currency.ts` — regex-validated currency parsing (T12)
- `scripts/seed-mock.ts` — load `design/data.js`-shaped mock data into local Supabase for visual dev (T38)
- `supabase/config.toml` — Supabase CLI config (T6)
- `supabase/migrations/0001_core_tables.sql` — firms (with mark/mark_color/payout_rule_*) + eval_programs (with computed columns) (T8a)
- `supabase/migrations/0002_supporting_tables.sql` — deals + rules + scrape_runs (T8b)
- `supabase/migrations/0003_view_firm_card.sql` — Postgres VIEW joining firms + min(eval_programs.current_price) + has_deal + last_verified for homepage card display (T8c)
- `supabase/migrations/0004_rls.sql` — enable RLS + SELECT USING(true) (T9)
- `.github/workflows/scrape.yml` — daily cron + workflow_dispatch (T21)

**Modified:** none (new project, no existing files to modify)

**Unchanged (in scope but not touched):** `design/` folder — reference assets only, deliberately not deployed; `research/` and `plans/` — workflow artifacts.

## Data / State Flow

```
[Daily 14:43 UTC GitHub Actions cron]
        │
        ▼
[scripts/scrape.ts]
        │
        ├─ read firms.json (10 firms × ~5 key_pages each)
        │
        ▼
[per firm, sequential to respect rate limits]
        │
        ├─ firecrawl-fetch.ts: GET each key_page → markdown
        │     └─ on 401/403/500: retry with proxy: "enhanced"
        │
        ├─ anthropic-extract.ts: feed markdown + tool schema → typed JSON (zh + en bilingual fields)
        │     └─ system prompt + tool def cached via cache_control: ephemeral 1h
        │
        ├─ openai-extract.ts: feed markdown + Zod-derived schema → typed JSON (cross-check)
        │     └─ temperature: 0, fixed seed, gpt-4o-mini
        │
        ├─ cross-check.ts: field-by-field merge
        │     ├─ both agree → confidence: 1.0, store value
        │     ├─ disagree → confidence: 0.4, store Claude's value, push diff entry to scrape_runs.diff_log
        │     └─ one returned null → confidence: 0.5, store the non-null
        │
        ├─ score.ts: compute profit_goal, ratio_score, true_cost, composite_score
        │     └─ note: profit_goal_usd / ratio_score are GENERATED columns in Postgres,
        │              so they are computed by SELECT, not written by upsert
        │              → only WRITE: account_size, profit_target_total, max_loss, true_cost, composite
        │
        ├─ Supabase service-role upsert:
        │     ├─ firms (red_flags_zh/en, pros_cons_summary_zh/en, payout_rule_zh/en, mark, mark_color, last_scraped_at)
        │     ├─ eval_programs (write writable cols; computed cols populate automatically)
        │     ├─ deals (insert new + update existing by detected_at)
        │     ├─ rules (kv pairs)
        │     └─ scrape_runs (status: complete, errors_json, llm_cost_usd, diff_log)
        │
        └─ Failure path: insert scrape_runs row with status: failed + errors_json,
                         then post to Slack/Discord webhook via final `if: failure()` step

[End-user request to homepage]
        │
        ▼
[SvelteKit +page.server.ts (server-only load)]
        │
        ├─ supabase.from('firm_card_view').select('*').order('composite_score', asc)
        │     └─ VIEW joins firms + cheapest eval_program + has_deal + last_verified
        │
        ├─ supabase.from('deals').select('*, firms(name, slug, mark, mark_color)').eq('status', 'active')
        │
        └─ compute aggregates for TickerStrip (count active deals, min eval price, min ratio, count of firms with new red flags in last 24h)

[+page.svelte renders Hero + TickerStrip + DealsRow + sort/filter UI + firm grid]
        │
        └─ Asset class filter: client-side multi-select, filters firms array reactively via $derived

[Lang toggle click]
        └─ setLocale('en') | setLocale('zh-Hant') → Paraglide rewrites URL + writes cookie → SvelteKit re-renders
```

## Depth Pass

`module-depth-analyzer` agent dispatched 2026-05-10 against the plan's proposed modules. Findings inlined below.

**Q1 — Deletion test (which proposed modules earn their keep?):**

| Module | Verdict | Reasoning |
|---|---|---|
| `firecrawl-fetch.ts` | Earns its keep | Anti-bot retry contract (try → check status → retry with `proxy: 'enhanced'`) is non-trivial branching that would replicate at every page-fetch call site. Hides Firecrawl SDK behind a narrow `fetchPage(url)` interface. |
| `anthropic-extract.ts` | Earns its keep | Translation layer between raw markdown and the typed domain schema; substantial hidden configuration (system prompt, tool definition, cache_control, tool_choice, response parsing). |
| `openai-extract.ts` | Earns its keep | Same shape and reasoning as anthropic-extract; `Promise.all([...])` of two real adapters at the same seam is the structural justification (see Q2a). |
| `cross-check.ts` | Earns its keep | Field-by-field merge with three confidence branches and diffLog accumulation across nested arrays. Tier `T-codex` is correct — boundary policy is load-bearing. |
| `score.ts` | Earns its keep (marginally — locality argument) | Three pure formulas. Body is short, but grouping prevents drift between TS expressions and the Postgres `GENERATED ALWAYS AS` SQL expressions in T8. The `NULLIF(max_loss_usd, 0)` invariant is the deciding factor. |
| `parse-currency.ts` | Earns its keep | Many call sites (every $ field in extraction). HIGH-risk knowledge-base footgun (`parseInt('$50,000') === 50`). Inlining causes the risk to recur at every site. |
| `anthropic-tool.ts` | **Shallow pass-through — flag for consolidation** | Single-import data container with no behavior. Deletion test shows zero complexity reappears. **Action: consolidate into `src/lib/types/extracted.ts` and derive `input_schema` from the canonical Zod schema** (eliminates drift risk between Anthropic and OpenAI extractor schemas). T15 is removed; the constant moves into T13. |
| `RedFlagPill.svelte` / `RatioPill.svelte` / `FreshnessChip.svelte` | Earn their keep | Multiple render sites (FirmCard ×3 + firm detail page). RatioPill hides the color-threshold gate; FreshnessChip hides timestamp formatting. RedFlagPill is most borderline — earns its keep as CSS-locality. |
| Server data factories (`supabase.ts`, `scrape-supabase.ts`) | Both earn their keep separately | Different interfaces (per-request vs process-scoped), not substitutable. **No `SupabaseClientFactory` shared abstraction** — would force a discriminant + union return for no leverage. |

**Q2 — Two-adapter rule (which seams are justified?):**

- **Extractor seam (Anthropic + OpenAI)**: justified — two real production adapters by Phase 5. **Action: add `export type Extractor = (markdown: string, sourceUrl: string) => Promise<ExtractedData>` to `extracted.ts`** (one line, not a new file) so the structural coincidence becomes documented and `const extractors: Extractor[] = [extractWithClaude, extractWithOpenAI]` becomes expressible in scrape.ts.
- **Crawler "seam" (Firecrawl only)**: NOT a seam — `firecrawl-fetch.ts` is an internal wrapper, not a port. R1's "Browserless fallback" would change the implementation behind the same `fetchPage(url)` interface; it does NOT warrant a `CrawlerAdapter` port abstraction at Phase 5. **Action: do NOT introduce a `CrawlerPort` interface or factory.** Module stays a wrapper.
- **Supabase factories**: NOT a seam — see Q1 row for `supabase.ts` / `scrape-supabase.ts`.

**Q3 — Interface as test surface:**

- `cross-check.ts`: tests target `crossCheck(claudeJson, openaiJson) → { merged, diffLog }`. **Action: define `DiffEntry` as a named type in `extracted.ts`** (with explicit field-path format spec for nested arrays — e.g. `eval_programs.0.base_price_usd`) so the test surface is unambiguous. Internal `compareField` helper stays private.
- `parse-currency.ts`: tests target `parseCurrency(input) → number | null`. DC9's 5 cases are correct. No private helpers to reach past.
- UI primitives: tests target `props → DOM`. **Action: do NOT extract a `gradeRatio()` helper.** The color-threshold gate stays inside `RatioPill.svelte` until a second caller emerges (defer-deepening flag).
- `anthropic-extract.ts` / `openai-extract.ts`: integration-level testing only (fixture markdown → assert output conforms to ExtractedSchema). Prompt and tool definition are implementation details, not part of the interface. The `if (import.meta.main)` smoke test in T16 is the right vehicle for prompt-level inspection (developer tool, not automated test).

**Defer-deepening flags:**

1. `anthropic-tool.ts` → consolidate into `extracted.ts` until a second consumer emerges. (Applied: T15 removed, content folded into T13.)
2. `gradeRatio()` standalone helper → do not create. Consolidate into `RatioPill.svelte` until a second caller of the same thresholds (e.g. `CompositeScorePill`, server-side filter) exists.

**Plan revisions applied per depth-pass findings:**
- T15 (`anthropic-tool.ts`) **removed**. Content merged into T13 (`extracted.ts` now exports Zod schema + `Extractor` type alias + `DiffEntry` type + derived `anthropicTool` constant).
- T16 (`anthropic-extract.ts`) updated: imports `anthropicTool` from `extracted.ts` instead of `anthropic-tool.ts`.
- T18 (`cross-check.ts`) updated: return type uses named `DiffEntry` from `extracted.ts`.
- T31 (UI primitives) unchanged — color gate stays inside `RatioPill.svelte`.

## Type Contract

**Scope.** All signatures below describe NEW files in this greenfield project. **Caller updates required: none** for every signature — no existing callers, every caller is created within this plan.

**Naming conventions adopted in Phase 3:**
- **snake_case** for DB-derived row shapes (`FirmCardRow`, `DealWithFirm` row, the Zod-inferred `Firm`/`EvalProgram`/`Deal`/`Rule` types). Mirrors Supabase `Database['public']...['Row']` shapes verbatim so server loads pass DB rows to components without rekeying. Bilingual `_zh` / `_en` suffix already locked by Design Concept.
- **camelCase** for non-DB UI helpers (`HomepageAggregates`, `TickerMock`, `AssetClass`, `AssetFilterContext`) and pure-function arguments (`computeRatio(profitGoal, maxLoss)`).
- **Result types** (`{ ok: true; ... } | { ok: false; reason: ... }`) where a recoverable failure exists at a function boundary (`fetchPage`, `scrapeFirm`). Pure functions return `null` for the single absent-value case (`parseCurrency`, `computeRatio`). Persist throws on hard DB failure (one outcome only — caller logs and aborts the firm).

**New files surfaced in Phase 3 (not in original Files Affected):**
- `src/lib/types/view-models.ts` — UI-only TYPE-ONLY module: `AssetClass`, `TickerMock`, `HomepageAggregates`, `AssetFilterContext`. No runtime exports.
- `src/lib/state/asset-filter-context.svelte.ts` — runtime module hosting `createAssetFilterContext()` and `getAssetFilterContext()`. Must be `.svelte.ts` because the provider body uses Svelte 5 runes (`$state`, `setContext`) which are illegal in plain `.ts`.
- `src/app.d.ts` — auto-created by `sv create` (T1); Phase 5 augments `App.Locals` and `App.PageData` (single-file edit during T7 / T23).

Phase 5 task list should fold these into existing tasks: extend T13 to also create `view-models.ts` (type-only) and T24b to also create `asset-filter-context.svelte.ts` (since T24b's NavBar is the consumer of `getAssetFilterContext()` and the layout provider is wired in T23). Fold `app.d.ts` augmentation into T7 + T23.

---

### Module: `src/lib/types/extracted.ts` (T13)

```ts
import { z } from 'zod';

// --- Primitive helpers ---

/**
 * LLM output for a currency field: extracted as a raw string ("$50,000", "$33").
 * Downstream callers parse via `parseCurrency()` before any numeric use.
 * Null signals the LLM found no value. Rationale: R3 (parseInt footgun).
 */
const CurrencyStringSchema: z.ZodNullable<z.ZodString>;

// --- Domain schemas (bilingual fields use _zh / _en suffix) ---

export const RuleSchema: z.ZodObject<{
  category: z.ZodEnum<['trading', 'withdrawal', 'eval', 'live_account']>;
  rule_key: z.ZodString;
  rule_value_text: z.ZodNullable<z.ZodString>;
  rule_value_numeric: z.ZodNullable<z.ZodNumber>;
  source_url: z.ZodString;
  source_snippet: z.ZodNullable<z.ZodString>;
}>;
export type Rule = z.infer<typeof RuleSchema>;

export type RuleCategory = z.infer<typeof RuleSchema.shape.category>;
// = 'trading' | 'withdrawal' | 'eval' | 'live_account'
// Lives here (not view-models.ts) because the literals are the values stored in
// the `rules.category` DB column. Schema and extraction must stay in lock-step.

export const DealSchema: z.ZodObject<{
  title_zh: z.ZodString;
  title_en: z.ZodString;
  description_zh: z.ZodNullable<z.ZodString>;
  description_en: z.ZodNullable<z.ZodString>;
  discount_pct: z.ZodNullable<z.ZodNumber>;
  promo_code: z.ZodNullable<z.ZodString>;
  starts_at: z.ZodNullable<z.ZodString>;   // ISO-8601
  ends_at: z.ZodNullable<z.ZodString>;
  source_url: z.ZodString;
  source_snippet: z.ZodNullable<z.ZodString>;
  status: z.ZodEnum<['active', 'expired']>;
}>;
export type Deal = z.infer<typeof DealSchema>;

export const EvalProgramSchema: z.ZodObject<{
  name: z.ZodString;
  account_size_usd: typeof CurrencyStringSchema;
  base_price_usd: typeof CurrencyStringSchema;
  current_price_usd: typeof CurrencyStringSchema;
  monthly_fee_usd: typeof CurrencyStringSchema;
  profit_target_total_usd: typeof CurrencyStringSchema;
  max_loss_usd: typeof CurrencyStringSchema;        // Nullable for trailing drawdown (R6)
  daily_loss_limit_usd: typeof CurrencyStringSchema;
  profit_split_pct: z.ZodNullable<z.ZodNumber>;
  source_url: z.ZodString;
  source_snippet: z.ZodNullable<z.ZodString>;
  // Computed columns (profit_goal_usd, ratio_score, composite_score) are NOT
  // part of this schema — Postgres GENERATED ALWAYS AS populates them.
}>;
export type EvalProgram = z.infer<typeof EvalProgramSchema>;

export const FirmSchema: z.ZodObject<{
  name: z.ZodString;
  slug: z.ZodString;
  homepage: z.ZodString;
  asset_classes: z.ZodArray<z.ZodString>;
  affiliate_code: z.ZodNullable<z.ZodString>;
  affiliate_url_template: z.ZodNullable<z.ZodString>;
  logo_url: z.ZodNullable<z.ZodString>;
  mark: z.ZodNullable<z.ZodString>;             // 2-char monogram fallback
  mark_color: z.ZodNullable<z.ZodString>;       // hex color #RRGGBB
  red_flags_zh: z.ZodArray<z.ZodString>;
  red_flags_en: z.ZodArray<z.ZodString>;
  pros_cons_summary_zh: z.ZodNullable<z.ZodString>;
  pros_cons_summary_en: z.ZodNullable<z.ZodString>;
  payout_rule_zh: z.ZodNullable<z.ZodString>;
  payout_rule_en: z.ZodNullable<z.ZodString>;
}>;
export type Firm = z.infer<typeof FirmSchema>;

export const ExtractedDataSchema: z.ZodObject<{
  firm: typeof FirmSchema;
  eval_programs: z.ZodArray<typeof EvalProgramSchema>;
  deals: z.ZodArray<typeof DealSchema>;
  rules: z.ZodArray<typeof RuleSchema>;
}>;
export type ExtractedData = z.infer<typeof ExtractedDataSchema>;

// --- Extractor seam (Depth Pass Q2a) ---

/**
 * Both `extractWithClaude` and `extractWithOpenAI` must satisfy this signature.
 * Lets the scrape orchestrator declare `const extractors: Extractor[] = [...]`.
 */
export type Extractor = (markdown: string, sourceUrl: string) => Promise<ExtractedData>;

// --- Cross-check output ---

/**
 * One DiffEntry per disagreement (both non-null, different values).
 * `fieldPath` uses dotted notation with numeric array indices, e.g.
 *   'eval_programs.0.base_price_usd'
 *   'firm.red_flags_en.0'
 */
export type DiffEntry = {
  fieldPath: string;
  claudeValue: unknown;
  openaiValue: unknown;
};

/**
 * Per-field confidence emitted by cross-check, keyed by the same fieldPath
 * format as DiffEntry. Values:
 *   1.0 = both extractors agree
 *   0.5 = exactly one returned null
 *   0.4 = both non-null but disagree
 * UI rule (DC13): confidence < 0.7 renders the field grayed.
 *
 * Sibling map (not embedded per-field in ExtractedData) keeps the LLM
 * extraction schemas clean — LLMs do not emit confidence themselves.
 */
export type ConfidenceMap = Record<string, 0.4 | 0.5 | 1.0>;

/**
 * REFINEMENT of plan T18: adds `confidence` as a third return field.
 * The plan's narrative ("confidence: 1.0 / 0.5 / 0.4") requires storing
 * these values somewhere; sibling map is the contract.
 */
export type CrossCheckResult = {
  merged: ExtractedData;
  diffLog: DiffEntry[];
  confidence: ConfidenceMap;
};

// --- Anthropic tool definition (consolidated per Depth Pass defer-deepening #1) ---

export const anthropicTool: {
  name: 'extract_propfirm_data';
  description: string;
  input_schema: Record<string, unknown>;  // Derived from ExtractedDataSchema via zod-to-json-schema with $refStrategy: 'none'
};
```

**Rationale:**
- `CurrencyStringSchema` returns `string | null` (not `number`) so the parseCurrency footgun (R3) is forced at an explicit seam — never hidden inside a Zod `.transform()`.
- `ConfidenceMap` is a new addition that refines T18's return shape. Without it, DC13's gray-out behavior cannot be implemented. Embedding confidence per-field in `ExtractedData` was rejected because it would pollute the LLM tool schema (LLMs can't emit confidence) and double-nest every leaf.
- `RuleCategory` lives here (not view-models) because the literal values are the strings stored in `rules.category` DB column.
- `anthropicTool.input_schema` is derived from `ExtractedDataSchema` via `zod-to-json-schema` with `$refStrategy: 'none'` so the schema is self-contained (Anthropic SDK does not resolve `$ref`).

**Phase 5 implementation note:** persistence of `ConfidenceMap` is locked — see § "ConfidenceMap persistence path (resolved Phase 3 round 1)" below.

---

### Module: `src/lib/types/view-models.ts` (NEW — Phase 3 surfaced, TYPE-ONLY)

```ts
// --- AssetClass union ---

/**
 * DB source: `firms.asset_classes` text[]. Literal union (not `string`) so
 * NavBar chip rendering and asset-filter context are type-checked end-to-end.
 * 'cfd' reserved for future firms; not yet in design mock.
 */
export type AssetClass = 'futures' | 'forex' | 'stocks' | 'crypto' | 'options' | 'cfd';

// --- Decorative ticker (R7 — mock only, not live market data) ---

export type TickerMock = {
  symbol: string;     // 'NQ' | 'ES' | 'BTC'
  last: string;       // pre-formatted, e.g. '18,432.50'
  pctChange: number;  // signed percentage
};

// --- Homepage aggregates (TickerStrip input) ---

export type HomepageAggregates = {
  activeDealsCount: number;
  firmsCount: number;
  lowestEvalPriceUsd: number | null;
  lowestEvalFirmName: string | null;
  lowestRatioScore: number | null;
  lowestRatioFirmName: string | null;
  newWarnings24h: number;
};

// --- Asset filter context type (Svelte 5 — per R5 / T24b) ---
// Runtime helpers live in src/lib/state/asset-filter-context.svelte.ts.

export type AssetFilterContext = {
  activeAssets: Set<AssetClass>;
  toggle: (asset: AssetClass) => void;
};
```

**Rationale:** Type-only module. Separate from `extracted.ts` because these types do not flow through the extraction pipeline — they are UI-projection only. Component tests can import this file without dragging in Zod runtime. The asset-filter context's runtime helpers live in a separate `.svelte.ts` file (see below) because Svelte 5 runes (`$state`, `setContext`) are illegal in plain `.ts`.

---

### Module: `src/lib/state/asset-filter-context.svelte.ts` (NEW — Phase 3 surfaced, RUNTIME)

```ts
import type { AssetClass, AssetFilterContext } from '$lib/types/view-models';

/**
 * Provider helper — call once in `+layout.svelte`. Creates reactive `$state`
 * and installs it via `setContext(KEY, ...)`. Returns the same value for
 * convenience so the layout can also pass it down as props during testing.
 * No module-level `$state` (R5 mitigation).
 */
export function createAssetFilterContext(): AssetFilterContext;

/**
 * Consumer helper — call in NavBar and `+page.svelte` to read the installed
 * value via `getContext(KEY)`. Throws if no provider is in the tree.
 */
export function getAssetFilterContext(): AssetFilterContext;
```

**Rationale:** `.svelte.ts` extension is required so the Svelte compiler processes runes. Plain `.ts` would silently fail at runtime (R5 footgun). The shared `AssetFilterContext` type is imported from `view-models.ts` so the type contract stays in one place even though the runtime split is two files.

---

### Module: `src/lib/types/database.ts` (T11 — GENERATED)

Auto-generated by `supabase gen types typescript --schema public > src/lib/types/database.ts` after migrations apply. Not authored by hand. Phase 5 consumes:
- `Database['public']['Tables']['firms']['Row' | 'Insert' | 'Update']`
- `Database['public']['Tables']['eval_programs']['Row' | 'Insert' | 'Update']` (`Insert`/`Update` automatically omit `GENERATED` columns)
- `Database['public']['Tables']['deals' | 'rules' | 'scrape_runs']['Row' | 'Insert' | 'Update']`
- `Database['public']['Views']['firm_card_view']['Row']` — read-only projection consumed by homepage load

`FirmCardRow` and `DealWithFirm` (the row shapes used by components) are type aliases over these generated types — see below.

---

### File: `firms.json` shape (consumed by T20a / T20b)

```ts
export type FirmKeyPages = {
  rules: string;   // URL to trading/withdrawal rules page
  eval: string;    // URL to eval programs page
  faq: string;     // URL to FAQ page
  payout: string;  // URL to payout/withdrawal rules page
};

export type FirmRegistryEntry = {
  name: string;
  slug: string;
  homepage: string;
  key_pages: FirmKeyPages;
  affiliate_code: string;
  asset_classes: AssetClass[];   // Imported from view-models.ts
  mark: string;                  // 2-char monogram
  mark_color: string;            // Hex #RRGGBB
};
```

**Rationale:** `asset_classes` typed as `AssetClass[]` (not `string[]`) so registry data validates against the same literal union the UI uses. Lives wherever convenient — proposal: re-export from `scripts/lib/firms-registry.ts` (a thin loader module) so both `scrape.ts` and tests import a single source.

---

### Module: `scripts/lib/parse-currency.ts` (T12)

```ts
/**
 * Strips '$', ',', whitespace. Validates remainder against /^\d+(\.\d+)?$/.
 * Returns `Number(stripped)` on match, `null` otherwise.
 * Mitigates R3: NEVER use `parseInt('$50,000')` (returns 50, not 50000).
 */
export function parseCurrency(input: string): number | null;
```

**Rationale:** `null` rather than Result union — single failure mode, pure predicate, composable in `.map()` chains.

---

### Module: `scripts/lib/firecrawl-fetch.ts` (T14)

```ts
export type FetchPageSuccess = {
  ok: true;
  markdown: string;
  statusCode: number;
};

export type FetchPageFailure = {
  ok: false;
  reason: 'non-retryable-status' | 'quota-exceeded' | 'unknown';
  statusCode?: number;
  message: string;
};

export type FetchPageResult = FetchPageSuccess | FetchPageFailure;

/**
 * Fetches a URL via Firecrawl with markdown + onlyMainContent. Internal retry:
 * if statusCode ∈ {401, 403, 500}, retries ONCE with `proxy: 'enhanced'`.
 * Callers see one settled result — retry is not an option.
 */
export function fetchPage(url: string): Promise<FetchPageResult>;
```

**Rationale:** Result union (not throw) so per-page failure inside `scrapeFirm` is data, not control flow. `quota-exceeded` is distinct from `non-retryable-status` so the orchestrator can short-circuit the entire run on quota exhaustion (R11).

---

### Module: `scripts/lib/anthropic-extract.ts` (T16)

```ts
import type { Extractor } from '$lib/types/extracted';

/**
 * Conforms to `Extractor`. Sends markdown + sourceUrl via tool_use with
 * `anthropicTool` (imported from extracted.ts). cache_control: ephemeral
 * on both system prompt and tool definition. tool_choice forces the tool call.
 * Throws on Anthropic SDK error or parse failure (caller handles via scrapeFirm
 * Promise.all rejection).
 */
export const extractWithClaude: Extractor;
```

---

### Module: `scripts/lib/openai-extract.ts` (T17)

```ts
import type { Extractor } from '$lib/types/extracted';

/**
 * Conforms to `Extractor`. Uses `client.chat.completions.parse()` with
 * `zodResponseFormat(ExtractedDataSchema, 'extract_propfirm_data')`.
 * model: 'gpt-4o-mini', temperature: 0, seed: 42.
 * Throws on OpenAI SDK error or Zod parse failure.
 */
export const extractWithOpenAI: Extractor;
```

**Rationale (T16+T17):** Both typed as the shared `Extractor` alias (not inline function types). Enables `[extractWithClaude, extractWithOpenAI] satisfies Extractor[]` in the orchestrator and forces signature drift between the two to surface at compile time.

---

### Module: `scripts/lib/cross-check.ts` (T18)

```ts
import type { ExtractedData, CrossCheckResult } from '$lib/types/extracted';

/**
 * Field-by-field deep compare. Returns merged data, diffLog, confidence map.
 * - both equal → confidence 1.0, no diffLog entry
 * - both non-null but differ → confidence 0.4, prefer claudeResult, push DiffEntry
 * - exactly one null → confidence 0.5, take the non-null, no DiffEntry
 * - both null → confidence 0.5 (or 1.0 — Codex eval will decide; both-null = no info)
 * Internal `compareField` helper stays private.
 */
export function crossCheck(
  claudeResult: ExtractedData,
  openaiResult: ExtractedData,
): CrossCheckResult;
```

**Rationale:** Return type imported by name from `extracted.ts` so test surface (per Depth Pass Q3a) is unambiguous. The both-null branch is an open question for Codex (1.0 = "we agreed nothing exists" vs 0.5 = "no evidence either way") — see Phase 4 test plan for the policy lock.

---

### Module: `scripts/lib/score.ts` (T19)

```ts
/**
 * Returns profitGoal / maxLoss, or null when maxLoss === 0
 * (trailing-drawdown firms — R6). Mirrors Postgres NULLIF(max_loss_usd, 0).
 */
export function computeRatio(profitGoal: number, maxLoss: number): number | null;

/**
 * Total true cost to funding: base + (monthly × expectedResets) + expectedResets × base.
 * Pure arithmetic. No I/O, no null path.
 */
export function computeTrueCost(base: number, monthly: number, expectedResets: number): number;

/**
 * Composite (lower is better): ratio × (trueCost / accountSize × 1000).
 * Returns null if ratio is null OR accountSize === 0. Mirrors Postgres
 * NULLIF(account_size_usd, 0) in the GENERATED column expression.
 */
export function computeComposite(
  ratio: number | null,
  trueCost: number,
  accountSize: number,
): number | null;
```

**Rationale:** Pure functions return `null` for divide-by-zero per plan; matches Postgres NULLIF semantics so TS scoring and the GENERATED column expressions converge.

---

### Module: `scripts/scrape.ts` (T20a, CLI-level types only)

```ts
export type ScrapeOptions = {
  firmFilter?: string;  // --firm <slug>; undefined = all firms
  dryRun: boolean;      // --dry-run skips Supabase writes
};

export function parseArgs(argv: string[]): ScrapeOptions;
```

**Rationale:** `parseArgs` exported so the flag parser is unit-testable in isolation (`--dry-run` boolean default-false is a footgun).

---

### Module: `scripts/lib/scrape-firm.ts` (T20b)

```ts
import type { ExtractedData, ConfidenceMap, DiffEntry } from '$lib/types/extracted';
import type { FirmRegistryEntry } from '../../firms-registry';  // exact import path TBD in Phase 5

/**
 * Per-page failure detail surfaced in ScrapeResult.errors and persisted to
 * scrape_runs.errors_json.
 */
export type ScrapeResultError = {
  pageUrl: string;
  stage: 'fetch' | 'extract-claude' | 'extract-openai' | 'cross-check' | 'score';
  message: string;
};

/**
 * Crosses the scrape-firm → persist-firm seam by name (not inline).
 */
export type ScrapeResult = {
  firmSlug: string;
  mergedData: ExtractedData;
  diffLog: DiffEntry[];
  confidence: ConfidenceMap;       // Threaded through from CrossCheckResult
  llmCostUsd: number;
  pagesScraped: number;
  errors: ScrapeResultError[];
};

export type ScrapeFirmSuccess = { ok: true; result: ScrapeResult };
export type ScrapeFirmFailure = {
  ok: false;
  reason: 'all-pages-failed' | 'extract-fatal' | 'unknown';
  firmSlug: string;
  errors: ScrapeResultError[];
};
export type ScrapeFirmOutcome = ScrapeFirmSuccess | ScrapeFirmFailure;

/**
 * Orchestrates per-firm pipeline. Fetches key_pages, runs extractors in parallel
 * via Promise.all, calls crossCheck, computes scores. Does NOT write to Supabase.
 * Partial page failures recorded in errors[]; ok:false only when no pages
 * succeeded OR an extractor throws fatally.
 */
export function scrapeFirm(
  firm: FirmRegistryEntry,
  opts: { dryRun: boolean },
): Promise<ScrapeFirmOutcome>;
```

---

### Module: `scripts/lib/persist-firm.ts` (T20c)

```ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database';
import type { ScrapeResult } from './scrape-firm';

/**
 * Upserts firms / eval_programs / deals / rules and inserts a scrape_runs row.
 * Computed columns omitted from upsert payloads (Postgres populates them).
 * Throws on Supabase error — caller logs + aborts the firm. No Result wrapper:
 * persist failure is not recoverable mid-run.
 */
export function persistFirmResult(
  client: SupabaseClient<Database>,
  result: ScrapeResult,
): Promise<void>;
```

---

### Module: `src/lib/server/supabase.ts` (T7)

```ts
import type { RequestEvent } from '@sveltejs/kit';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database';

/**
 * Per-request server client (anon key + cookie adapter from @supabase/ssr).
 * Called once per request inside hooks.server.ts; result is attached to
 * event.locals.supabase. Subsequent server loads read from locals.
 */
export function createSupabaseServerClient(event: RequestEvent): SupabaseClient<Database>;
```

---

### Module: `src/lib/server/scrape-supabase.ts` (T7)

```ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database';

/**
 * Process-scoped service-role client. Reads SUPABASE_SERVICE_ROLE_KEY from env.
 * `.server.ts` suffix forces SvelteKit to refuse client bundling (R9 mitigation).
 */
export function createScrapeClient(): SupabaseClient<Database>;
```

---

### Module: `src/hooks.server.ts` (T5 / T7)

```ts
import type { Handle } from '@sveltejs/kit';

/**
 * sequence(paraglideHandler, supabaseHandler).
 * - paraglideHandler installs locale into event.locals.locale via AsyncLocalStorage
 *   (R5 mitigation — no module-level $state).
 * - supabaseHandler installs event.locals.supabase = createSupabaseServerClient(event).
 */
export const handle: Handle;
```

---

### File: `src/app.d.ts` (App namespace augmentation — modified during T7 + T23)

```ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database';

type Locale = 'zh-Hant' | 'en';

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient<Database>;
      locale: Locale;
    }
    interface PageData {
      locale: Locale;  // forwarded by +layout.server.ts
    }
  }
}

export {};
```

**Rationale:** `Locale` declared as a string literal union inline (not imported from Paraglide runtime) because `app.d.ts` is a declaration file and cannot have side-effect imports. The same union must match Paraglide's generated `Locale` type — if they drift, `tsc` will surface the mismatch when assigning `event.locals.locale = locale` in `hooks.server.ts`.

---

### Module: `src/routes/+layout.server.ts` (T23)

```ts
import type { LayoutServerLoad } from './$types';

export type LayoutServerData = {
  locale: 'zh-Hant' | 'en';
};

export const load: LayoutServerLoad;
// Body reads event.locals.locale and returns it. No DB calls in layout.
```

---

### Module: `src/routes/+page.server.ts` (T32) — homepage load

```ts
import type { PageServerLoad } from './$types';
import type { Database } from '$lib/types/database';
import type { HomepageAggregates } from '$lib/types/view-models';

/**
 * Row shape from firm_card_view (snake_case, mirrors DB column names).
 * Components consume this row directly — no rekey to camelCase.
 */
export type FirmCardRow = Database['public']['Views']['firm_card_view']['Row'];

/**
 * Deal row joined with firm identity fields. Supabase relational select syntax:
 *   .select('*, firms(name, slug, mark, mark_color, logo_url)')
 * Produces a `firms: { ... }` nested object on each deal row.
 */
export type DealWithFirm = Database['public']['Tables']['deals']['Row'] & {
  firms: Pick<
    Database['public']['Tables']['firms']['Row'],
    'name' | 'slug' | 'mark' | 'mark_color' | 'logo_url'
  >;
};

export type HomePageServerData = {
  firms: FirmCardRow[];
  deals: DealWithFirm[];
  aggregates: HomepageAggregates;
};

export const load: PageServerLoad;
// Returns HomePageServerData. Three queries in parallel:
//   firm_card_view ordered by composite_score asc
//   deals JOIN firms WHERE status='active'
//   aggregates (count deals / firms, min eval price, min ratio, warnings24h)
```

**Rationale:** `FirmCardRow` and `DealWithFirm` are TYPE ALIASES over the generated `Database` types — no manual restating of column shapes. This guarantees the view-model never drifts from the actual DB column set (or projection from the VIEW). If a migration adds a column to `firms`, the type updates after `npm run db:types`. If T8c's VIEW projection misses a column the UI needs, `tsc` surfaces the gap at the component-prop seam.

---

### Module: `src/routes/firms/[slug]/+page.server.ts` (T34) — detail load

```ts
import type { PageServerLoad } from './$types';
import type { Firm, EvalProgram, Rule, Deal, RuleCategory } from '$lib/types/extracted';

export type FirmDetailPageServerData = {
  firm: Firm;
  evalPrograms: EvalProgram[];
  rulesByCategory: Record<RuleCategory, Rule[]>;
  deals: Deal[];
};

export const load: PageServerLoad;
// Body: read params.slug, query firms by slug, throw error(404) if not found,
// then load related rows. rulesByCategory grouping happens here (presentation
// concern — keeps +page.svelte rendering trivial).
```

**Rationale:** Detail-page types reuse `Firm`/`EvalProgram`/`Rule`/`Deal` from `extracted.ts` (the canonical schema) — the row shapes from DB are structurally identical for the columns the UI consumes.

---

### Svelte 5 component Props (T24a–T39)

Each component uses `let { ... }: Props = $props()` with a locally-named `Props` interface. Only the **prop shapes** are part of the type contract — component bodies belong to Phase 5.

```ts
// === T24a — StatusBar.svelte ===
type StatusBarProps = {
  lastScanAt: Date;
  firmCount: number;
  tickers: TickerMock[];
};

// === T24b — NavBar.svelte ===
type NavBarProps = {
  assetClasses: AssetClass[];
  activeAssets: Set<AssetClass>;
  onToggle: (asset: AssetClass) => void;
};

// === T24c — Header.svelte ===
type HeaderProps = StatusBarProps & NavBarProps;

// === T25 — LangToggle.svelte ===
type LangToggleProps = Record<string, never>;  // no props

// === T26 — Hero.svelte ===
type HeroProps = Record<string, never>;  // no props (locked copy via Paraglide)

// === T27 — TickerStrip.svelte ===
type TickerStripProps = { aggregates: HomepageAggregates };

// === T28 — DealsRow.svelte ===
type DealsRowProps = { deals: DealWithFirm[] };

// === T29 — DealCard.svelte ===
type DealCardProps = { deal: DealWithFirm };

// === T30 — FirmCard.svelte ===
type FirmCardProps = { firm: FirmCardRow };

// === T31a — RedFlagPill.svelte ===
type RedFlagPillProps = {
  text: string;            // English term in active locale
  sourceUrl?: string;      // For citation hover
  snippet?: string;        // Original English snippet
  confidence?: number;     // [0,1]; <0.7 grays out via SourceCitation
};

// === T31b — RatioPill.svelte ===
type RatioPillProps = {
  ratio: number | null;    // null → render "—" gray (R6, trailing drawdown)
};
// Color thresholds stay PRIVATE to this component (Depth Pass — no gradeRatio export).

// === T31c — FreshnessChip.svelte ===
type FreshnessChipProps = {
  lastVerifiedAt: Date | null;
};

// === T37 — SourceCitation.svelte ===
import type { Snippet } from 'svelte';
type SourceCitationProps = {
  url: string;
  snippet: string;
  confidence: number;      // <0.7 → child grayed + "雙模型不一致" tooltip
  children: Snippet;
};

// === T39 — StaleWarning.svelte ===
type StaleWarningProps = {
  lastVerifiedAt: Date | null;
  thresholdDays?: number;  // Default 2
};
```

**Rationale:**
- `RatioPill` accepts `number | null` (not `number | undefined`) — matches the nullable DB column (`ratio_score` GENERATED ALWAYS AS `... / NULLIF(max_loss_usd, 0)`).
- `SourceCitation.children` uses `Snippet` (Svelte 5) — the idiomatic replacement for Svelte 4 `<slot>`.
- `Header` props are the type-level union of StatusBar + NavBar; no callback name collisions.
- `LangToggle` and `Hero` have no props — both consume Paraglide runtime / locked copy directly.

---

### ConfidenceMap persistence path (resolved Phase 3 round 1)

The locked Design Concept § Data already defines `confidence` columns on `eval_programs` and `rules` rows. Phase 3 locks the persistence strategy as:

1. **In-flight (cross-check → scrape-firm → persist-firm):** the full per-field `ConfidenceMap` is carried through `CrossCheckResult` and `ScrapeResult`. No schema change needed.
2. **DB persistence (T20c):** for each `eval_programs` row and each `rules` row, persist `confidence = min(per-field confidences for that row's fieldPaths)`. The locked `eval_programs.confidence` and `rules.confidence` columns receive this aggregate.
3. **Reproducibility:** the full `ConfidenceMap` is also embedded in `scrape_runs.diff_log` JSONB so DC13 (gray-out verification) and post-hoc analysis can replay the per-field decisions.
4. **Render-time gray-out scope:** components read `eval_programs[i].confidence` and `rules[i].confidence` directly from the DB row. Gray-out applies to entire eval_programs and rules rows whose aggregate confidence < 0.7. Firm-level array fields (`red_flags_zh/en`, `pros_cons_summary_zh/en`, `payout_rule_zh/en`) have no row-level confidence column in the locked schema; per-field gray-out for those fields is OUT OF MVP SCOPE and deferred to v2 (would require either a `firms.field_confidence JSONB` schema amendment or a separate confidence join table).

No locked-requirement amendment needed — the schema columns Codex pointed out already exist in the locked Design Concept § Data.

## Test Plan

Phase 4 (Test Plan) was skipped by user instruction on 2026-05-10. Verification for Phase 6 is driven by the existing `## Verification Strategy` section (DC1–DC19) and the inline tests called out in T12 (DC9), T18 (DC10), T20 (DC8), and the workflow run (DC11). Implementation tier assignment that Phase 4 would have produced is taken from the `[provisional …]` brackets already on each task in `## Task Checklist`.

## Verification Strategy

**Static checks** (run after implementation, in this order):

- `npm run check` (svelte-check + tsc) — zero errors
- `npm run build` — successful production build
- (no eslint configured for MVP unless `sv create` scaffolds it)

**Dynamic checks** (run against the implementation):

- **DC1** — `npm run dev` starts on `http://localhost:5173` with no console errors and renders the homepage in zh-Hant by default.
- **DC2** — Homepage shows: top status bar, hero with locked tagline, ticker strip (4 cells), today's deals row (≥1 card), all-firms grid (≥3 cards), footer with affiliate disclaimer.
- **DC3** — Asset class chip click filters the firm grid (multi-select OR logic). Clicking the same chip twice toggles it off.
- **DC4** — Sort segmented control reorders the firm grid for each of: 最划算 / 有優惠優先 / 最便宜 / 最新優惠.
- **DC5** — Lang toggle 中→EN switches every visible string to English, URL becomes `/en`, persists across reload via cookie.
- **DC6** — Firm detail page (`/firms/apex`) renders with all spec sections: hero, deals, eval programs comparison table, rules tabs, AI summary, source-citation hover.
- **DC7** — `npx tsx scripts/seed-mock.ts` populates local Supabase with 6 design-mock firms; homepage renders against this seed.
- **DC8** — `npx tsx scripts/scrape.ts --firm apex --dry-run` (where `--dry-run` skips DB write) runs the full pipeline end-to-end and prints structured JSON without errors.
- **DC9** — `parse-currency.ts` handles `'$50,000'` → 50000, `'$33'` → 33, `'$2,500'` → 2500, `'1.5%'` → null (rejects non-currency), `'abc'` → null. Unit-test inline as part of T12.
- **DC10** — Cross-check covers ALL four branches via constructed test inputs in T18:
  1. Both extractors return identical value → `confidence: 1.0`, no diffLog entry.
  2. Both return different non-null values → `confidence: 0.4`, diffLog entry with both values, merged value = Claude's.
  3. Exactly one returns null → `confidence: 0.5`, merged = the non-null, no diffLog entry.
  4. Disagreement on a NESTED ARRAY field (e.g. `eval_programs[0].base_price_usd`) → diffLog entry's `fieldPath` matches the dotted path format spec'd in `extracted.ts` (e.g. `'eval_programs.0.base_price_usd'`).
- **DC11** — GitHub Actions workflow runs successfully via `workflow_dispatch` (manual trigger) end-to-end: completes within 30min, writes a `scrape_runs.status: complete` row.
- **DC12** — Source citation hover on a homepage firm card's red-flag pill shows the source URL and original English snippet.
- **DC13** — A field with confidence < 0.7 renders grayed (`#4a5562`) with the tooltip 「雙模型不一致,請至原站確認」 — verify by inserting a low-confidence row in seed data.
- **DC14** — Concurrent dev requests (`for i in {1..5}; do curl -s http://localhost:5173 > /dev/null & done; wait`) do not bleed state across requests (e.g., language doesn't flip between requests). Knowledge-base item: module-level `$state` SSR leak.
- **DC15** — Full 10-firm coverage: after a complete scrape run against the populated `firms.json` (T10), `SELECT COUNT(DISTINCT firm_id) FROM eval_programs` returns 10, and every firm has at least one row in `firms`, `eval_programs`, `rules`, and (where applicable) `deals`. Verifies locked Success Criterion: "10 個 curated firm 全部成功跑完 scrape pipeline".
- **DC16** — Stale data warning renders: insert a firm into seed data with `last_verified_at = NOW() - INTERVAL '5 days'`; `<StaleWarning>` (T39) shows the red 「已 5 天未驗證」 band on its FirmCard and detail page.
- **DC17** — Service-role key never reaches the client bundle: `npm run build` then `grep -r "$SUPABASE_SERVICE_ROLE_KEY" .svelte-kit/output/client/` returns ZERO matches. Run as part of CI / verification.
- **DC18** — RLS posture verified post-migration: with the anon key only, `SELECT` from each table succeeds; `INSERT` / `UPDATE` / `DELETE` all return RLS denial errors. With the service-role key, all four operations succeed.
- **DC19** — Logo fallback rendering: a firm with `logo_url IS NULL` but `mark = 'AX'` and `mark_color = '#ff7a45'` renders the 2-char monogram tile in `<FirmCard>` exactly as specified in the design `data.js`. A firm with both `logo_url` populated and `mark` populated prefers `logo_url`.

**Regression checks:** N/A (greenfield project).

## Task Checklist

Tasks sized for one implementer subagent each (≤50 lines diff). Implementation Tier (`T-direct` / `T-implementer` / `T-codex`) will be assigned in Phase 4 — provisional tier suggested in brackets per Phase 5 § "When in doubt".

**A. Project Foundation**

- [ ] **T1**: Run `npx sv create .` (interactive: TypeScript yes, Tailwind no — we'll add v4 manually since the scaffold pre-dates v4; ESLint optional). Confirm scaffold lands. Add `.gitignore` entries for `.env`, `.svelte-kit`, `node_modules`, `supabase/.temp`. [provisional `T-implementer` — multi-file scaffold]
- [ ] **T2**: Install runtime deps via single `npm i` command: `tailwindcss @tailwindcss/vite @inlang/paraglide-js @supabase/supabase-js @supabase/ssr @anthropic-ai/sdk openai @mendable/firecrawl-js zod`. Install dev deps: `tsx supabase`. [provisional `T-direct`]
- [ ] **T3**: Edit `vite.config.ts` to add `tailwindcss()` and `paraglideVitePlugin({ project: './project.inlang', outdir: './src/lib/paraglide', strategy: ['url', 'cookie', 'baseLocale'] })` to plugins array. [provisional `T-direct`]
- [ ] **T4**: Replace `src/app.css` with: `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, `@theme { --color-pfp-bg: #0a0d0c; --color-pfp-panel: #10141a; --color-pfp-panel-hi: #161c25; --color-pfp-line: #1f2733; --color-pfp-line-hi: #2c3947; --color-pfp-text: #d6dde4; --color-pfp-text-dim: #7d8b99; --color-pfp-text-xdim: #4a5562; --color-pfp-accent: #ffc756; --color-pfp-amber: #ffc756; --color-pfp-red: #ff6464; --color-pfp-green: #69e394; --color-pfp-blue: #5fb2ff; --font-sans: "Noto Sans TC", "Inter", system-ui, sans-serif; --font-mono: "JetBrains Mono", ui-monospace, monospace; }` plus a custom-scrollbar block. [provisional `T-implementer`]
- [ ] **T5**: Run `npx @inlang/paraglide-js@latest init` (or write `project.inlang/settings.json` manually with `baseLocale: 'zh-Hant'`, `locales: ['zh-Hant', 'en']`). Create `messages/zh-Hant.json` and `messages/en.json` with starter keys (`tagline`, `subhead`, `cta_view_deals`). [provisional `T-implementer`]
- [ ] **T6**: Run `supabase init` to create `supabase/config.toml`. Write `.env.example` listing all six required vars: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `FIRECRAWL_API_KEY`. [provisional `T-direct`]
- [ ] **T7**: Create `src/lib/server/supabase.ts` exporting `createSupabaseServerClient(event)` using `@supabase/ssr` with anon key + cookie adapter. Create `src/lib/server/scrape-supabase.ts` (named `.server.ts` so SvelteKit refuses client bundling) exporting `createScrapeClient()` with service role key. [provisional `T-implementer`]

**B. Schema + Registry**

- [ ] **T8a**: Write `supabase/migrations/0001_core_tables.sql`: `firms` and `eval_programs` tables only. `firms` includes nullable `mark VARCHAR(2)` and `mark_color VARCHAR(7)` (temporary logo placeholders) and nullable `payout_rule_zh TEXT` and `payout_rule_en TEXT` (denormalized card headline sourced from withdrawal rules) — per Amendment 2026-05-10 in research/{slug}.md § Amendment Log. `eval_programs` includes the three `GENERATED ALWAYS AS … STORED` computed columns: `profit_goal_usd = profit_target_total_usd - account_size_usd`, `ratio_score = profit_goal_usd::numeric / NULLIF(max_loss_usd, 0)`, `composite_score = ratio_score * (true_cost_to_funding_usd::numeric / NULLIF(account_size_usd, 0) * 1000)`. [provisional `T-implementer`]
- [ ] **T8b**: Write `supabase/migrations/0002_supporting_tables.sql`: `deals`, `rules`, `scrape_runs` tables. `scrape_runs.diff_log JSONB` and `scrape_runs.errors_json JSONB`. [provisional `T-implementer`]
- [ ] **T8c**: Write `supabase/migrations/0003_view_firm_card.sql` creating `firm_card_view` joining `firms` + `LATERAL (SELECT min(current_price_usd) FROM eval_programs WHERE firm_id = firms.id) cheapest` + `EXISTS deals WHERE status='active'` + `max(last_verified_at)`. **View projection MUST include the amended `firms` columns consumed by FirmCard (T30)**: `mark`, `mark_color`, `payout_rule_zh`, `payout_rule_en` (per Amendment 2026-05-10), plus `red_flags_zh`, `red_flags_en`, `pros_cons_summary_zh`, `pros_cons_summary_en`, `asset_classes`, `slug`, `name`, `logo_url`. The homepage `+page.server.ts` selects from this view. [provisional `T-implementer`]
- [ ] **T9**: Write `supabase/migrations/0004_rls.sql`: `ALTER TABLE … ENABLE ROW LEVEL SECURITY` for all five tables + `CREATE POLICY anon_select ON … FOR SELECT USING (true)`. No policies for service_role (it bypasses). [`T-implementer` — SQL migration is the canonical security boundary; second-pass review earns its keep per Phase 4 tier rules]
- [ ] **T10 (BLOCKING GATE — must precede T20+)**: Write `firms.json` with 10 entries Daisy provides: `{ name, slug, homepage, key_pages: { rules, eval, faq, payout }, affiliate_code, asset_classes, mark, mark_color }` per firm. **Scrape tasks T20a/T20b/T20c and DC8/DC11/DC15 are blocked until this file exists with 10 entries.** If Daisy has not delivered the list before T20a starts, the implementer surfaces a hard-stop and Daisy provides it before continuing. [`T-direct` — single JSON file, value entry only]
- [ ] **T11**: Add an `npm run db:types` script to `package.json` invoking `supabase gen types typescript --project-id <id> --schema public > src/lib/types/database.ts`. Must run AFTER T8a/T8b/T8c/T9 are applied to a real Supabase project (local or hosted) — generation reads the live schema, not migration files. [provisional `T-direct`]

**C. Scrape Pipeline**

- [ ] **T12**: Create `scripts/lib/parse-currency.ts` exporting `parseCurrency(input: string): number | null`. Strip `$`, `,`, whitespace; validate remainder against `/^\d+(\.\d+)?$/`; return `Number(stripped)` or `null`. Inline 5-case test in a `if (import.meta.main)` block for ad-hoc verification. [`T-implementer` — regex/parser change is the canonical case for second-pass review per Phase 4 tier rules; HIGH-risk knowledge-base footgun]
- [ ] **T13**: Create `src/lib/types/extracted.ts` defining: (1) Zod schema for `Firm`, `EvalProgram`, `Rule`, `Deal` with bilingual display fields (`*_zh`, `*_en`); (2) `export type Extractor = (markdown: string, sourceUrl: string) => Promise<ExtractedData>` — the type alias for the dual-LLM seam (per Depth Pass Q2a); (3) `export type DiffEntry = { fieldPath: string; claudeValue: unknown; openaiValue: unknown }` — the named type for cross-check diffLog (per Depth Pass Q3a; field-path format example: `'eval_programs.0.base_price_usd'`); (4) `export const anthropicTool` — the Claude tool definition object derived from the Zod schema (consolidated here per Depth Pass defer-deepening flag #1, replacing the deleted `anthropic-tool.ts` module). Re-export inferred types. [provisional `T-implementer`]
- [ ] **T14**: Create `scripts/lib/firecrawl-fetch.ts` exporting `fetchPage(url): Promise<{ markdown, statusCode }>`. Uses `@mendable/firecrawl-js`; on `statusCode in [401, 403, 500]`, retry once with `proxy: 'enhanced'`. [provisional `T-implementer`]
- [ ] **T16**: Create `scripts/lib/anthropic-extract.ts` exporting `extractWithClaude: Extractor`. Imports `anthropicTool` and the schema from `src/lib/types/extracted.ts`. Uses `@anthropic-ai/sdk`, system prompt + tool definition both have `cache_control: { type: 'ephemeral', ttl: '1h' }`, `tool_choice: { type: 'tool', name: 'extract_propfirm_data' }`, model = latest stable Sonnet alias. Includes the bilingual-output smoke-test inline in a CLI guard for spot-checking. (T15 was removed in Depth Pass — anthropic-tool.ts consolidated into extracted.ts.) [provisional `T-codex` — load-bearing prompt + cache config + cost-sensitive]
- [ ] **T17**: Create `scripts/lib/openai-extract.ts` exporting `extractWithOpenAI: Extractor` (imports the type alias from `src/lib/types/extracted.ts`). Uses `openai` SDK with `client.chat.completions.parse()` + `zodResponseFormat(ExtractedSchema, 'extract_propfirm_data')`, `model: 'gpt-4o-mini'`, `temperature: 0`, `seed: 42`. [provisional `T-implementer`]
- [ ] **T18**: Create `scripts/lib/cross-check.ts` exporting `crossCheck(claudeResult: ExtractedData, openaiResult: ExtractedData): CrossCheckResult` — return type imported from `src/lib/types/extracted.ts` (per Phase 3 Type Contract; `CrossCheckResult = { merged: ExtractedData; diffLog: DiffEntry[]; confidence: ConfidenceMap }`). Field-by-field deep compare. If both equal → confidence 1.0. If both non-null but differ → confidence 0.4, prefer Claude, push a `DiffEntry` to diffLog with the field-path format spec'd in `extracted.ts` (e.g. `'eval_programs.0.base_price_usd'`). If exactly one null → confidence 0.5, take the non-null. ConfidenceMap is keyed by the same fieldPath format; every leaf field gets an entry. Knowledge entry "Silent auto-correction at boundaries" applies — every disagreement MUST land in diffLog. Internal `compareField` helper stays private to the module (per Depth Pass Q3a). [provisional `T-codex` — boundary policy, easy to silently mishandle]
- [ ] **T19**: Create `scripts/lib/score.ts` exporting `computeRatio(profitGoal, maxLoss): number | null` (returns null if maxLoss=0), `computeTrueCost(base, monthly, expectedResets): number`, `computeComposite(ratio, trueCost, accountSize): number | null`. Pure functions, no I/O. [provisional `T-direct`]
- [ ] **T20a**: Create `scripts/scrape.ts` (top-level CLI entry). Parses CLI flags `--firm <slug>` (single firm) or all, `--dry-run` (skip DB write). Loads `firms.json`, dispatches to `scrapeFirm()` from T20b for each. On any firm's failure: log + continue (per-firm isolation). Final exit code: non-zero if ANY firm failed → triggers GitHub Actions `if: failure()` step. [provisional `T-implementer`]
- [ ] **T20b**: Create `scripts/lib/scrape-firm.ts` exporting `scrapeFirm(firm: FirmRegistryEntry, opts: { dryRun: boolean }): Promise<ScrapeFirmOutcome>` and the named `ScrapeResult` type. Per-firm orchestrator: fetches all key_pages via `fetchPage` (T14), runs `extractWithClaude` + `extractWithOpenAI` in parallel via `Promise.all`, calls `crossCheck` (T18), computes scores via `score.ts` (T19). `ScrapeResult` shape per Phase 3 Type Contract: `{ firmSlug, mergedData, diffLog, confidence: ConfidenceMap, llmCostUsd, pagesScraped, errors: ScrapeResultError[] }`. `confidence` is threaded through from `CrossCheckResult` so T20c can aggregate it to row-level columns at persist time. Does NOT write to Supabase — that's T20c. [provisional `T-implementer`]
- [ ] **T20c**: Create `scripts/lib/persist-firm.ts` exporting `persistFirmResult(client: SupabaseClient<Database>, result: ScrapeResult): Promise<void>`. Upserts firms / eval_programs / deals / rules and inserts the `scrape_runs` row with `status`, `pages_scraped`, `errors_json`, `llm_cost_usd`, `diff_log`. **Confidence aggregation**: for each `eval_programs` row, compute `confidence = min(result.confidence[fieldPath])` over all fieldPaths under `eval_programs.{i}.*`; write to the `eval_programs.confidence` column (already in the locked Design Concept schema). Same for `rules.confidence`. The full per-field ConfidenceMap is also embedded in `scrape_runs.diff_log` JSONB for DC13 verification reproducibility. Firm-level fields (red_flags, payout_rule, pros_cons_summary) have no row-level confidence column in the locked schema; per-field gray-out is therefore restricted to eval_programs and rules for MVP. Computed columns omitted from the upsert payload (Postgres populates them on write). [provisional `T-implementer`]

**D. GitHub Actions**

- [ ] **T21**: Create `.github/workflows/scrape.yml`: `on: { schedule: [{ cron: '43 14 * * *' }], workflow_dispatch: {} }`, single job, `timeout-minutes: 30`, `concurrency: { group: scrape-job, cancel-in-progress: false }`, steps = checkout + setup-node 20 + npm ci + `npx tsx scripts/scrape.ts`, with all 6 secrets injected as env. Final step: `if: failure()` curl to `${{ secrets.SLACK_WEBHOOK_URL }}` with run details. [provisional `T-implementer`]

**E. UI Foundation**

- [ ] **T22**: Edit `src/app.html` to: add `<html lang="zh-Hant" class="dark">` (default zh + dark), add Google Fonts `<link>` for Noto Sans TC + Inter + JetBrains Mono with weights 400-900, add custom-scrollbar styles (dark thumb). [provisional `T-direct`]
- [ ] **T23**: Create `src/routes/+layout.server.ts` (passes `event.locals.supabase` and current `locale` to layout) and `src/routes/+layout.svelte` (renders `<Header />` + `{@render children?.()}`). Also wire `src/hooks.server.ts` to chain `paraglideMiddleware` + Supabase server client setup into `event.locals`. [provisional `T-implementer` — three files]
- [ ] **T24a**: Create `src/lib/components/StatusBar.svelte` (top status bar only). Props: `{ lastScanAt: Date; firmCount: number; tickers: TickerMock[] }`. Shows `● LIVE` (visual indicator only — see R7), `上次全量掃描 {timestamp}`, `已收錄 {n} 家`, spacer, then ticker cells (NQ/ES/BTC mock values) with green/red color by `pctChange` sign. [provisional `T-direct`]
- [ ] **T24b**: Create `src/lib/components/NavBar.svelte` (main nav row). Props: `{ assetClasses, activeAssets }`. Renders logo (`$ PropFirmProMax_` with gold `$` and `_`), asset chips (multi-select via callback prop), `<LangToggle>`. Asset chip selection state is consumed via Svelte 5 context (NOT module-level `$state` per knowledge entry — context provider lives in `+layout.svelte`). [provisional `T-implementer`]
- [ ] **T24c**: Create `src/lib/components/Header.svelte` composing `<StatusBar />` and `<NavBar />`. Sticky positioning, dark border bottom. [provisional `T-direct`]
- [ ] **T25**: Create `src/lib/components/LangToggle.svelte`. Single chip showing the OPPOSITE locale label ("EN" when on zh, "中" when on en). Click invokes `setLocale(other)` from Paraglide runtime. [provisional `T-direct`]

**F. Homepage Components**

- [ ] **T26**: Create `src/lib/components/Hero.svelte`. Locked text from Design Concept (tagline, sub-headline). CTA button anchors to `#deals`. Affiliate disclaimer line right-aligned. [provisional `T-direct`]
- [ ] **T27**: Create `src/lib/components/TickerStrip.svelte` accepting `{ aggregates: { activeDealsCount, firmsCount, lowestEvalPrice, lowestEvalFirm, lowestRatio, lowestRatioFirm, newWarnings24h } }`. 4-cell grid per design. [provisional `T-direct`]
- [ ] **T28**: Create `src/lib/components/DealsRow.svelte` accepting `{ deals: Deal[] }`. Section header + horizontal-scroll wrapper containing `<DealCard>` per deal. [provisional `T-direct`]
- [ ] **T29**: Create `src/lib/components/DealCard.svelte` accepting one deal. Layout per design README § "Today's Deals row > Card". [provisional `T-direct`]
- [ ] **T30**: Create `src/lib/components/FirmCard.svelte` accepting one firm-row from `firm_card_view`. Layout per design README § "Firm grid card". Renders `<RatioPill>`, `<RedFlagPill>` for each red flag (max 3 + "+N more"), `<FreshnessChip>`, payout rule footnote. [provisional `T-implementer` — composite card]
- [ ] **T31**: Create three small primitives in one PR: `src/lib/components/RedFlagPill.svelte`, `RatioPill.svelte`, `FreshnessChip.svelte`. Each <20 lines. [provisional `T-direct`]

**G. Homepage Page**

- [ ] **T32**: Create `src/routes/+page.server.ts` loading: `firm_card_view` ordered by `composite_score asc`, `deals` filtered to `status='active'` with embedded firm fields, and computed aggregates for ticker strip (using a separate lightweight RPC or inline SQL aggregate). Returns typed `PageData`. [provisional `T-implementer`]
- [ ] **T33**: Create `src/routes/+page.svelte`. Composes Hero + TickerStrip + DealsRow + sort segmented control + asset filter chips + firm grid. Filter + sort state in component-scoped `$state`. Filtering uses `$derived` over the firms array. [provisional `T-implementer`]

**H. Firm Detail Page** (design pending — spec-driven defaults)

- [ ] **T34**: Create `src/routes/firms/[slug]/+page.server.ts` loading: single firm by slug, all `eval_programs` for that firm, all `rules` grouped by category, active `deals` for that firm. [provisional `T-direct`]
- [ ] **T35**: Create `src/routes/firms/[slug]/+page.svelte`. Renders the 9 sections from Design Concept § Behavior Contract using the locked terminal aesthetic (sharp corners, mono numerals). When the firm detail design lands, this file gets rewritten — keep markup minimal and semantic so the rewrite is cheap. [provisional `T-implementer`]

**I. i18n + Polish**

- [ ] **T36a**: Populate `messages/zh-Hant.json` and `messages/en.json` with strings surfaced in T22-T31 (header / nav / hero / ticker labels / deal card / firm card chrome). zh/en pairs sourced from design README's documented strings. [provisional `T-direct`]
- [ ] **T36b**: Populate `messages/zh-Hant.json` and `messages/en.json` with strings surfaced in T32-T39 (homepage compose / firm detail page sections / source citation tooltip / stale data warning / affiliate disclaimer / footer). [provisional `T-direct`]
- [ ] **T37**: Create `src/lib/components/SourceCitation.svelte` using shadcn-svelte `Tooltip` (with `Tooltip.Provider` in root layout for shared singleton). Accepts `{ url: string, snippet: string, confidence: number }`. If confidence < 0.7, render the wrapped child grayed and tooltip shows the "雙模型不一致" message; else show source URL + snippet. [provisional `T-implementer`]

**J. Dev-Data Seed**

- [ ] **T38**: Create `scripts/seed-mock.ts` that reads the design's `data.js` shape, transforms into the actual table schema (split firm.cheapest into eval_programs, etc.), and upserts to local Supabase. Lets developers see the homepage rendered without running a full scrape. [provisional `T-implementer`]

**K. Failure-Mode UI (covers locked Behavior Contract § 失敗模式)**

- [ ] **T39**: Create `src/lib/components/StaleWarning.svelte`. Props: `{ lastVerifiedAt: Date | null; thresholdDays?: number }` (default threshold 2 days). Renders nothing when fresh; renders `「⚠ 已 N 天未驗證」` band (red border, panel bg, mono) when `last_verified_at < now - thresholdDays` OR when `last_verified_at` is null. Used inside `<FirmCard>` (T30) and on firm detail page (T35). Locked Behavior Contract § 失敗模式 line: "Firm 站點抓不到 → 顯示舊資料 + 顯眼「已 N 天未驗證」warning". [provisional `T-direct`]

## Risks Tracked

- **R1 — Firecrawl pricing tier ceiling exceeds budget.** Hobby tier credit ceiling unconfirmed at plan time. Mitigation: confirm at firecrawl.dev/pricing during T2; if Hobby insufficient, swap the implementation INSIDE `firecrawl-fetch.ts` to a Browserless / Playwright self-host call. **Do NOT introduce a `CrawlerAdapter` port abstraction or factory** — the swap is internal-only, the public `fetchPage(url)` interface stays identical (per Depth Pass Q2b: one real crawler does not justify a port). DC-N/A (operational, not testable in dev). Owner: T2.

- **R2 — Bilingual single-call cost or quality regression.** Phase 1 risk: zh-Hant translation quality + ~2x output token cost from CJK. Mitigation: bilingual smoke test inline in T16 (run real prop firm page through extractor, log output token count + spot-check 「Trailing Drawdown」/「Consistency Rule」 are NOT auto-translated to Chinese). If output cost >2x budget or translations violate term-preservation rule, fall back to "extract in en only + run a separate cheaper Claude Haiku translation pass over `pros_cons_summary` and `red_flags` only". Verified by DC8 inspection of one firm's output.

- **R3 — `parseInt('$50,000')` returns 50.** Knowledge-base HIGH risk. Mitigation: T12 implements regex-validated `parseCurrency` and ALL price/dollar fields in extraction route through it. DC9 verifies.

- **R4 — Dual-LLM disagreement silent failure.** Knowledge-base HIGH risk. Mitigation: T18 cross-check forces every disagreement into `scrape_runs.diff_log` jsonb; T20 logs disagreement rate to stdout; if rate >20% over a single run, surface as a workflow warning. DC10 verifies the diff_log path; T18 tier `T-codex` for second-model review of the policy code.

- **R5 — SSR module-level `$state` leak.** Knowledge-base HIGH risk. Mitigation: NO `.svelte.ts` module exports `$state` directly. All shared state uses `setContext` / `createContext` per knowledge entry. DC14 verifies via concurrent dev requests.

- **R6 — Trailing-drawdown firms break the ratio formula.** Locked Assumption #6 flags this. Mitigation: T19 `computeRatio` returns `null` when `maxLoss=0`; FirmCard renders ratio pill as "—" (gray) when null; T8 schema allows `max_loss_usd` to be null and ratio_score is `GENERATED ALWAYS AS (… / NULLIF(max_loss_usd, 0))` so null propagates. DC verified at FirmCard render time.

- **R7 — Ticker market data not in scope but in design.** Top status bar shows NQ/ES/BTC. Locked Design Concept does NOT include market data integration. Mitigation: T24a hardcodes a STATIC DECORATIVE ticker mock (clearly NOT live market data — values fixed per build, no fetch, no auto-update). Comment in `StatusBar.svelte` explicitly states `// Decorative mock — NOT live market data. Real ticker integration is v2.` Real integration deferred to v2. **No Type C amendment** — the mock is decorative, not a functional feature; the locked "no real-time" non-goal is preserved. If Daisy decides decorative-only mock is misleading to traders, escalate to amendment or remove the ticker cells entirely (per Codex MAJOR @ R7).

- **R8 — Firm detail page design not yet delivered.** Mitigation: T35 implements a spec-driven default layout per Design Concept § Behavior Contract that satisfies all 9 sections + source citations + freshness chips. When design lands, T35 file gets rewritten cheaply (kept semantic + minimal). DC6 verifies the spec-driven version.

- **R9 — Service-role key leaks to client bundle.** The scrape script uses the service-role key (bypasses RLS). If imported (even transitively) by a `+page.svelte` or non-`.server.ts` module, SvelteKit may bundle it client-side. Mitigation: `src/lib/server/scrape-supabase.ts` is named with the `.server.ts` suffix so SvelteKit refuses client bundling at build time; CI grep step (DC17) verifies no service-role key string appears in `.svelte-kit/output/client/`. Owner: T7 (file naming) + DC17 (verification).

- **R10 — RLS misconfiguration on first migration.** If `0004_rls.sql` (T9) is applied incorrectly (e.g., policies on wrong roles, or RLS not enabled), anonymous visitors could write to the database. Mitigation: T9 tier upgraded to `T-implementer` for second-pass review; DC18 verifies anon SELECT works but anon INSERT/UPDATE/DELETE all fail with RLS denials post-migration. Owner: T9 + DC18.

- **R11 — Firecrawl quota throttling mid-scrape.** A daily run that exhausts Hobby tier credits mid-iteration would partially populate data. Mitigation: T20a per-firm isolation (one firm's failure does not abort the run); on Firecrawl 429 / quota errors, log to `scrape_runs.errors_json` and exit non-zero so workflow alerts fire. Resume logic: next scheduled run picks up fresh (no incremental resume — full re-scrape per design). DC: covered by DC11 (workflow run completes or surfaces failure).

- **R12 — Missing logos break FirmCard render.** `logo_url` may be null for newly-added firms. Mitigation: T30 FirmCard uses `mark` + `mark_color` as guaranteed fallback (per R-design-1 amendment); both are populated in `firms.json` from day one. DC19 verifies fallback path renders identically to the design's monogram tiles.

- **R-design-1 — `firms.payout_rule_zh/en` and `firms.mark/mark_color` are schema additions beyond the original locked Design Concept § Data.** RESOLVED: Type C amendment recorded in `research/propfirm-scanner-mvp.md § Amendment Log` (Amendment 2026-05-10 — Phase 2). Design Concept § Data inline updated. `mark` / `mark_color` are pre-logo placeholders (no user-visible behavior beyond fallback rendering). `payout_rule_zh/en` are denormalized card headline fields sourced from withdrawal rules. All four columns nullable; existing extraction logic continues to work without populating them.

- **R-design-2 — Top status bar adds `● LIVE` indicator + last-scan timestamp + firm count.** All three values are derivable from existing data (`scrape_runs` for timestamp, `count(firms)` for count). LIVE indicator wording superseded by R7 mitigation (clearly labeled decorative mock comment in code). NOT a functional addition. No amendment needed beyond R7's tightened language.

## Out of Scope

- Real market ticker data integration (R7 — mocked for MVP, v2 candidate)
- Firm detail page polished design (R8 — spec-driven default for MVP, design-driven rewrite when design lands)
- Mobile breakpoints (design is desktop-first @ 1280px per README; MVP supports responsive collapse but not bespoke mobile design)
- Logo upload UI (operator uploads via Supabase Studio for MVP)
- "Report inaccuracy" link destination wiring (open question from Phase 1; placeholder link for MVP)
- Analytics tooling (Plausible / Umami) — confirmed out of MVP per Daisy
- Simplified Chinese (zh-Hans) toggle — v2
- Public changelog page — v2
- Email / push notification on new deals — v2
- Tweaks Panel from `design/tweaks-panel.jsx` — design-time only, do not port

---

**Review notes for user:** override any assumption, push back on the depth pass (pending), add/cut tasks, flag missing risks. After Codex evaluator PASSes, the Plan marker is written and the workflow normally auto-advances to Phase 3 (Type Contract). Daisy has requested a session break here — orchestrator will STOP at marker write and Daisy starts a new session for Phase 3+ implementation work.
