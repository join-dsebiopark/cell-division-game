import glossary from "../data/glossary.json";
import BioParkMascot from "../components/ui/BioParkMascot";
import {
  HeaderPill,
  LanguageSegmentedToggle,
  ToolButton,
} from "../components/game/BioParkRoundShared";
import { getBioParkTheme } from "../theme/bioParkThemes";
import {
  buildBioParkCardStyle,
  buildBioParkPageStyle,
} from "../theme/bioParkUiTokens";

const STUDY_TERM_KEYS = new Set([
  "interphase",
  "prophase",
  "metaphase",
  "anaphase",
  "telophase",
  "cytokinesis",
  "chromosome",
  "sisterChromatid",
  "homologousChromosomePair",
  "somaticCell",
  "gamete",
  "cellCycle",
  "independentAssortment",
  "crossingOver",
  "fertilization",
]);

export default function GlossaryPage({ language, onLanguageChange, onBack }) {
  const theme = getBioParkTheme("world1");
  const items = glossary.filter((item) => STUDY_TERM_KEYS.has(item.key));

  const pageTitle = language === "zh" ? "詞彙表" : "Glossary";
  const shortInstruction =
    language === "zh" ? "只顯示學習用詞彙。" : "Study terms only.";
  const termCountLabel =
    language === "zh" ? `${items.length} 個詞條` : `${items.length} terms`;

  return (
    <div
      style={buildBioParkPageStyle(theme, {
        minHeight: "100vh",
        height: "100vh",
        overflow: "hidden",
        padding: "clamp(10px, 1.1vw, 16px)",
        boxSizing: "border-box",
      })}
    >
      <div
        style={{
          height: "100%",
          maxWidth: 1440,
          margin: "0 auto",
          display: "grid",
          gridTemplateRows: "auto minmax(0, 1fr)",
          gap: "clamp(10px, 1vw, 14px)",
        }}
      >
        <header
          style={{
            ...buildBioParkCardStyle(theme, {
              borderRadius: 24,
              padding: "clamp(12px, 1.1vw, 16px)",
              display: "grid",
              gridTemplateColumns: "120px minmax(0, 1fr) auto",
              alignItems: "center",
              gap: "clamp(12px, 1.2vw, 18px)",
            }),
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BioParkMascot
              mascotId={theme.mascotId}
              expression="think"
              size={92}
              theme={theme}
              label={pageTitle}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <HeaderPill theme={theme}>{pageTitle}</HeaderPill>
              <HeaderPill theme={theme}>{termCountLabel}</HeaderPill>
            </div>

            <h1
              style={{
                margin: "0 0 8px",
                fontSize: "clamp(2rem, 2.9vw, 3.3rem)",
                lineHeight: 0.98,
                color: theme.palette.accentStrong,
              }}
            >
              {pageTitle}
            </h1>

            <div
              style={{
                minHeight: 42,
                borderRadius: 16,
                border: `1px solid ${theme.palette.border}`,
                background: theme.palette.panel,
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                fontSize: "clamp(0.96rem, 0.98vw, 1.04rem)",
                color: theme.palette.textMuted,
                boxSizing: "border-box",
              }}
            >
              {shortInstruction}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                justifyContent: "flex-end",
              }}
            >
              <LanguageSegmentedToggle
                language={language}
                onChange={onLanguageChange}
                theme={theme}
              />
              <ToolButton onClick={onBack} theme={theme}>
                {language === "zh" ? "返回" : "Back"}
              </ToolButton>
            </div>
          </div>
        </header>

        <section
          style={{
            ...buildBioParkCardStyle(theme, {
              borderRadius: 24,
              padding: "clamp(12px, 1.1vw, 16px)",
              display: "grid",
              gridTemplateRows: "auto minmax(0, 1fr)",
              gap: 10,
              minHeight: 0,
            }),
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(1.7rem, 1.95vw, 2.3rem)",
                lineHeight: 1,
                color: theme.palette.accentStrong,
              }}
            >
              {pageTitle}
            </h2>

            <HeaderPill theme={theme}>{termCountLabel}</HeaderPill>
          </div>

          <div
            style={{
              minHeight: 0,
              overflowY: "auto",
              overscrollBehavior: "contain",
              scrollbarGutter: "stable",
              paddingRight: 4,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 10,
              alignContent: "start",
            }}
          >
            {items.map((item) => (
              <div
                key={item.key}
                style={{
                  ...buildBioParkCardStyle(theme, {
                    borderRadius: 18,
                    padding: "12px 14px",
                    background: theme.palette.bgSoft,
                    boxShadow: "none",
                    display: "grid",
                    gap: 4,
                    alignContent: "start",
                    minHeight: 0,
                  }),
                }}
              >
                <div
                  style={{
                    fontSize: "clamp(1.18rem, 1.18vw, 1.42rem)",
                    lineHeight: 1.08,
                    fontWeight: 800,
                    color: theme.palette.accentStrong,
                  }}
                >
                  {language === "zh" ? item.zh : item.en}
                </div>

                <div
                  style={{
                    fontSize: "clamp(0.92rem, 0.92vw, 1rem)",
                    lineHeight: 1.24,
                    color: theme.palette.textMuted,
                  }}
                >
                  {language === "zh" ? item.en : item.zh}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}