// Variation 1: 「老司機 Terminal」 — Bloomberg/PTT 老司機味
// - Dense, mono-heavy, sharp edges, no rounded corners, ASCII accents
// - Very dark BG, green/amber/red signal colors

const v1Tokens = {
  bg: "#0a0d0c",
  panel: "#10141a",
  panelHi: "#161c25",
  line: "#1f2733",
  lineHi: "#2c3947",
  text: "#d6dde4",
  textDim: "#7d8b99",
  textXdim: "#4a5562",
  accent: "#69e394",   // signal green
  amber: "#ffc756",
  red: "#ff6464",
  blue: "#5fb2ff",
};

const V1_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#ffc756",
  "density": "regular",
  "showTicker": true,
  "markRadius": 0,
  "heroSize": 56,
  "showStamp": true
}/*EDITMODE-END*/;

const V1 = () => {
  const { assetClasses, sortOptions, deals, firms } = window.PFP_DATA;
  const [tw, setTweak] = useTweaks(V1_TWEAK_DEFAULTS);
  const accent = tw.accent;
  const dense = tw.density === "compact";
  const pad = dense ? { card: 12, section: 24, hero: "56px 32px 40px" } : { card: 16, section: 32, hero: "72px 32px 56px" };
  const markR = tw.markRadius;
  const [lang, setLang] = React.useState("zh");
  const [activeAssets, setActiveAssets] = React.useState(["futures", "forex"]);
  const [sort, setSort] = React.useState("ratio");

  const t = lang === "zh"
    ? {
        hero: "「Prop Firm 的水有多深?我幫你試過了 bro」",
        sub: "每日掃描美國 Prop Firm,陷阱條款幫你抓出來,優惠價格一頁看完。",
        anchor: "看今日優惠 ↓",
        deals: "今日優惠",
        all: "所有 Prop Firm",
        sortBy: "排序",
        composite: "綜合分",
        cheapest: "最便宜 eval",
        ratio: "Ratio",
        verified: "驗證於",
        detail: "查看詳情 →",
        viewDeal: "查看優惠",
        expires: "剩餘",
        active: "ACTIVE",
        more: "再",
        moreItems: "項",
        lastScan: "上次全量掃描",
        firmCount: "已收錄 124 家",
        warning: "本站含聯盟連結;您透過此連結註冊,我們會獲得佣金,不影響您的價格。",
      }
    : {
        hero: '"How deep is the Prop Firm pool? I dove in for you, bro."',
        sub: "Daily-scanned US prop firms. Trap clauses surfaced. Today's deals, one page.",
        anchor: "Today's deals ↓",
        deals: "Today's Deals",
        all: "All Prop Firms",
        sortBy: "Sort",
        composite: "Score",
        cheapest: "Cheapest eval",
        ratio: "Ratio",
        verified: "Verified",
        detail: "Details →",
        viewDeal: "View deal",
        expires: "Ends in",
        active: "ACTIVE",
        more: "+",
        moreItems: "more",
        lastScan: "Last full scan",
        firmCount: "124 firms tracked",
        warning: "This site contains affiliate links. We earn commission, your price is unchanged.",
      };

  const toggleAsset = (id) =>
    setActiveAssets((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  const ratioColor = (g) =>
    g === "green" ? accent : g === "yellow" ? v1Tokens.amber : v1Tokens.red;

  return (
    <div style={{
      background: v1Tokens.bg,
      color: v1Tokens.text,
      fontFamily: '"Noto Sans TC", "Inter", system-ui, sans-serif',
      minHeight: "100%",
      width: "100%",
      fontSize: 14,
      lineHeight: 1.5,
    }}>
      {/* ───── HEADER ───── */}
      <div style={{
        borderBottom: `1px solid ${v1Tokens.line}`,
        background: v1Tokens.bg,
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        {/* Top status bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "6px 32px",
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 11,
          color: v1Tokens.textXdim,
          borderBottom: `1px solid ${v1Tokens.line}`,
        }}>
          <span>● LIVE</span>
          <span style={{ color: v1Tokens.textDim }}>{t.lastScan} 02:14 UTC · {t.firmCount}</span>
          <span style={{ flex: 1 }}></span>
          <span>NQ 18,432.50 <span style={{ color: accent }}>+0.42%</span></span>
          <span>ES 5,224.75 <span style={{ color: v1Tokens.red }}>-0.18%</span></span>
          <span>BTC 67,221 <span style={{ color: accent }}>+1.04%</span></span>
        </div>
        {/* Main nav */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "16px 32px",
        }}>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: -0.3,
          }}>
            <span style={{ color: accent }}>$</span> PropFirmProMax<span style={{ color: accent }}>_</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginLeft: 12 }}>
            {assetClasses.map((a) => {
              const active = activeAssets.includes(a.id);
              return (
                <button
                  key={a.id}
                  onClick={() => toggleAsset(a.id)}
                  style={{
                    fontFamily: '"Noto Sans TC", sans-serif',
                    fontSize: 13,
                    fontWeight: 500,
                    color: active ? v1Tokens.bg : v1Tokens.text,
                    background: active ? accent : "transparent",
                    border: `1px solid ${active ? accent : v1Tokens.lineHi}`,
                    padding: "6px 12px",
                    cursor: "pointer",
                    borderRadius: 0,
                  }}
                >
                  {lang === "zh" ? a.zh : a.en}
                </button>
              );
            })}
          </div>
          <span style={{ flex: 1 }}></span>
          <button
            onClick={() => setLang(lang === "zh" ? "en" : "zh")}
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 12,
              fontWeight: 600,
              color: v1Tokens.text,
              background: "transparent",
              border: `1px solid ${v1Tokens.lineHi}`,
              padding: "6px 10px",
              cursor: "pointer",
              borderRadius: 0,
            }}
          >
            {lang === "zh" ? "中 / EN" : "EN / 中"}
          </button>
        </div>
      </div>

      {/* ───── HERO ───── */}
      <div style={{ padding: pad.hero, maxWidth: 1280, margin: "0 auto" }}>
        <h1 style={{
          fontFamily: '"Noto Sans TC", sans-serif',
          fontSize: tw.heroSize,
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: -1,
          margin: 0,
          maxWidth: 920,
          color: v1Tokens.text,
        }}>
          {t.hero}
        </h1>
        <p style={{
          marginTop: 20,
          fontSize: 18,
          color: v1Tokens.textDim,
          maxWidth: 720,
          lineHeight: 1.6,
        }}>
          {t.sub}
        </p>
        <div style={{ marginTop: 32, display: "flex", gap: 12, alignItems: "center" }}>
          <a href="#deals" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            background: accent,
            color: v1Tokens.bg,
            fontFamily: '"Noto Sans TC", sans-serif',
            fontWeight: 700,
            fontSize: 15,
            padding: "14px 20px",
            border: `1px solid ${accent}`,
            textDecoration: "none",
          }}>
            {t.anchor}
          </a>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11,
            color: v1Tokens.textXdim,
            marginLeft: 8,
          }}>
            ↳ {t.warning}
          </div>
        </div>

        {/* Ticker strip */}
        {tw.showTicker && (
        <div style={{
          marginTop: 48,
          border: `1px solid ${v1Tokens.line}`,
          background: v1Tokens.panel,
          padding: "14px 18px",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 28,
          fontFamily: '"JetBrains Mono", monospace',
        }}>
          {[
            { l: "今日有優惠", v: "23", d: "/ 124 firms", c: accent },
            { l: "最低 eval 價", v: "$33", d: "Apex 90% off", c: v1Tokens.amber },
            { l: "最低 Ratio", v: "0.10", d: "Apex $50K", c: accent },
            { l: "新增警告", v: "+4", d: "近 24h", c: v1Tokens.red },
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: 11, color: v1Tokens.textXdim, letterSpacing: 0.5, textTransform: "uppercase" }}>
                {s.l}
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.c, marginTop: 4, letterSpacing: -0.5 }}>
                {s.v}
              </div>
              <div style={{ fontSize: 11, color: v1Tokens.textDim, marginTop: 2 }}>{s.d}</div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* ───── TODAY'S DEALS ───── */}
      <div id="deals" style={{ padding: "32px 32px 24px 32px", maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 20 }}>
          <h2 style={{
            fontFamily: '"Noto Sans TC", sans-serif',
            fontSize: 22,
            fontWeight: 700,
            margin: 0,
          }}>
            {t.deals}
          </h2>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11,
            color: v1Tokens.textXdim,
            letterSpacing: 1,
          }}>
            ── 23 active · scroll ────────────────────────────────────────────────────────────────
          </div>
        </div>
        <div style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 12,
          scrollbarWidth: "thin",
        }}>
          {deals.map((d, i) => (
            <div key={i} style={{
              minWidth: 280,
              flex: "0 0 280px",
              background: v1Tokens.panel,
              border: `1px solid ${v1Tokens.line}`,
              padding: "16px 16px 14px 16px",
              position: "relative",
            }}>
              {/* corner discount */}
              <div style={{
                position: "absolute",
                top: 0,
                right: 0,
                background: v1Tokens.amber,
                color: "#1a1408",
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 800,
                fontSize: 13,
                padding: "4px 8px",
                letterSpacing: -0.5,
              }}>
                -{d.pct}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{
                  width: 32, height: 32,
                  background: d.markColor,
                  color: "#0a0d0c",
                  borderRadius: markR,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontWeight: 800,
                  fontSize: 13,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {d.mark}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{d.firm}</div>
                  <div style={{ fontSize: 10, color: v1Tokens.textXdim, fontFamily: '"JetBrains Mono", monospace' }}>
                    {d.asset.toUpperCase()}
                  </div>
                </div>
              </div>
              <div style={{
                fontSize: 15, fontWeight: 600, lineHeight: 1.4,
                marginBottom: 6, minHeight: 42,
              }}>
                {d.title}
              </div>
              <div style={{ fontSize: 12, color: v1Tokens.textDim, marginBottom: 16 }}>
                {d.subtitle}
              </div>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                borderTop: `1px dashed ${v1Tokens.line}`, paddingTop: 12,
              }}>
                <div style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11,
                  color: v1Tokens.amber,
                }}>
                  ⏱ {t.expires} {d.expiresIn}
                </div>
                <a href="#" style={{
                  fontFamily: '"Noto Sans TC", sans-serif',
                  fontSize: 12,
                  fontWeight: 600,
                  color: accent,
                  textDecoration: "none",
                }}>
                  {t.viewDeal} →
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ───── ALL FIRMS HEADER ───── */}
      <div style={{ padding: "40px 32px 16px 32px", maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <h2 style={{
            fontFamily: '"Noto Sans TC", sans-serif',
            fontSize: 22,
            fontWeight: 700,
            margin: 0,
          }}>
            {t.all}
          </h2>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11,
            color: v1Tokens.textXdim,
          }}>
            n=124 · showing 6
          </div>
          <span style={{ flex: 1 }}></span>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11,
            color: v1Tokens.textDim,
            marginRight: 6,
          }}>
            {t.sortBy}:
          </div>
          <div style={{ display: "flex", border: `1px solid ${v1Tokens.lineHi}` }}>
            {sortOptions.map((o, i) => (
              <button
                key={o.id}
                onClick={() => setSort(o.id)}
                style={{
                  fontFamily: '"Noto Sans TC", sans-serif',
                  fontSize: 12,
                  fontWeight: 500,
                  color: sort === o.id ? v1Tokens.bg : v1Tokens.text,
                  background: sort === o.id ? v1Tokens.text : "transparent",
                  border: "none",
                  borderLeft: i === 0 ? "none" : `1px solid ${v1Tokens.lineHi}`,
                  padding: "7px 12px",
                  cursor: "pointer",
                  borderRadius: 0,
                }}
              >
                {lang === "zh" ? o.zh : o.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ───── FIRM GRID ───── */}
      <div style={{
        padding: "8px 32px 80px 32px",
        maxWidth: 1280,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 14,
      }}>
        {firms.map((f, i) => (
          <div key={i} style={{
            background: v1Tokens.panel,
            border: `1px solid ${v1Tokens.line}`,
            padding: 16,
            position: "relative",
          }}>
            {f.hasDeal && (
              <div style={{
                position: "absolute",
                top: -1, right: -1,
                background: v1Tokens.amber,
                color: "#1a1408",
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 800,
                fontSize: 10,
                padding: "3px 8px",
                letterSpacing: 0.5,
              }}>
                ★ ACTIVE DEAL
              </div>
            )}
            {/* header row */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{
                width: 40, height: 40,
                background: f.markColor,
                color: "#0a0d0c",
                borderRadius: markR,
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 800,
                fontSize: 14,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {f.mark}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{f.name}</div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {f.assets.map((a, j) => (
                    <span key={j} style={{
                      fontSize: 10,
                      fontFamily: '"JetBrains Mono", monospace',
                      color: v1Tokens.textDim,
                      border: `1px solid ${v1Tokens.line}`,
                      padding: "1px 6px",
                    }}>
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* price + ratio */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 8,
              padding: "12px 0",
              borderTop: `1px solid ${v1Tokens.line}`,
              borderBottom: `1px solid ${v1Tokens.line}`,
              marginBottom: 12,
            }}>
              <div>
                <div style={{ fontSize: 10, color: v1Tokens.textXdim, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 }}>
                  {t.cheapest}
                </div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                  {f.original && (
                    <span style={{
                      fontSize: 11,
                      color: v1Tokens.textXdim,
                      textDecoration: "line-through",
                      marginRight: 4,
                    }}>
                      ${f.original}
                    </span>
                  )}
                  <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>
                    ${f.cheapest}
                  </span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: v1Tokens.textXdim, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 }}>
                  {t.ratio}
                </div>
                <div style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 20,
                  fontWeight: 700,
                  color: ratioColor(f.ratioGrade),
                  letterSpacing: -0.5,
                }}>
                  {f.ratio.toFixed(2)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: v1Tokens.textXdim, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 }}>
                  {t.composite}
                </div>
                <div style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: -0.5,
                }}>
                  {f.score}<span style={{ color: v1Tokens.textXdim, fontSize: 12 }}>/10</span>
                </div>
              </div>
            </div>

            {/* red flags */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14, minHeight: 24 }}>
              {f.redFlags.slice(0, 3).map((flag, j) => (
                <span key={j} style={{
                  fontSize: 11,
                  fontFamily: '"Noto Sans TC", sans-serif',
                  color: v1Tokens.red,
                  border: `1px solid ${v1Tokens.red}40`,
                  background: `${v1Tokens.red}10`,
                  padding: "3px 8px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}>
                  ⚠ {flag.en}
                </span>
              ))}
              {f.extraFlags > 0 && (
                <span style={{
                  fontSize: 11,
                  fontFamily: '"JetBrains Mono", monospace',
                  color: v1Tokens.textDim,
                  padding: "3px 6px",
                }}>
                  +{f.extraFlags} more
                </span>
              )}
            </div>

            {/* footer */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 11,
            }}>
              <span style={{ color: v1Tokens.textXdim }}>
                <span style={{ color: accent }}>●</span> {t.verified} {f.verifiedAgo}
              </span>
              <a href="#" style={{
                fontFamily: '"Noto Sans TC", sans-serif',
                fontSize: 12, fontWeight: 600,
                color: accent,
                textDecoration: "none",
              }}>
                {t.detail}
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* footer */}
      <div style={{
        borderTop: `1px solid ${v1Tokens.line}`,
        padding: "20px 32px",
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11,
        color: v1Tokens.textXdim,
        display: "flex",
        justifyContent: "space-between",
        maxWidth: 1280,
        margin: "0 auto",
      }}>
        <span>PROPFIRMPROMAX.COM · NOT FINANCIAL ADVICE · v3.2.1</span>
        <span>{t.warning}</span>
      </div>

      {/* Tweaks panel */}
      <TweaksPanel title="Tweaks">
        <TweakSection label="Theme" />
        <TweakColor label="Signal accent" value={tw.accent}
          options={["#69e394", "#ffc756", "#5fb2ff", "#ff7a45"]}
          onChange={(v) => setTweak("accent", v)} />
        <TweakRadio label="Mark shape" value={tw.markRadius === 0 ? "sharp" : "soft"}
          options={["sharp", "soft"]}
          onChange={(v) => setTweak("markRadius", v === "sharp" ? 0 : 8)} />
        <TweakSection label="Layout" />
        <TweakRadio label="Density" value={tw.density}
          options={["compact", "regular"]}
          onChange={(v) => setTweak("density", v)} />
        <TweakSlider label="Hero size" value={tw.heroSize} min={36} max={80} unit="px"
          onChange={(v) => setTweak("heroSize", v)} />
        <TweakToggle label="Show ticker strip" value={tw.showTicker}
          onChange={(v) => setTweak("showTicker", v)} />
      </TweaksPanel>
    </div>
  );
};

window.V1 = V1;
