import React, { useEffect, useMemo, useState } from "react";
import {
  guideContent,
  getGuideText,
  getGuideLines,
} from "../../data/guideContent";
import { getBioParkTheme } from "../../theme/bioParkThemes";

const worldOrder = ["world1", "world2", "world3", "world4", "world5"];

const buttonResetStyle = {
  appearance: "none",
  WebkitAppearance: "none",
  background: "none",
  padding: 0,
  margin: 0,
  border: "none",
  font: "inherit",
  color: "inherit",
  cursor: "pointer",
};

function getBorderStyle(color, width = 1) {
  return {
    borderStyle: "solid",
    borderWidth: width,
    borderColor: color,
  };
}

function createSurfaceStyle(theme, options = {}) {
  const {
    radius = 24,
    padding = "16px",
    background = theme.palette.panel,
    borderColor = theme.palette.border,
    borderWidth = 1,
    boxShadow = theme.shadow?.card ?? `0 10px 24px ${theme.palette.shadow ?? "rgba(0,0,0,0.08)"}`,
  } = options;

  return {
    borderRadius: radius,
    padding,
    background,
    boxSizing: "border-box",
    boxShadow,
    ...getBorderStyle(borderColor, borderWidth),
  };
}

export default function GuidePage({
  onBack,
  initialWorld = "world1",
  language = "en",
  onLanguageChange,
}) {
  const [selectedWorld, setSelectedWorld] = useState(initialWorld);

  useEffect(() => {
    setSelectedWorld(initialWorld || "world1");
  }, [initialWorld]);

  const theme = getBioParkTheme(selectedWorld);
  const guide = useMemo(() => {
    return guideContent[selectedWorld] || guideContent.world1;
  }, [selectedWorld]);

  const accentStrong = theme.palette.accent || theme.palette.primary;
  const accentSoft = theme.palette.panelAlt || theme.palette.secondary;

  const uiText =
    language === "zh"
      ? {
          pageTitle: "攻略",
          back: "返回",
          worldsTitle: "世界",
          worldGuide: "攻略",
        }
      : {
          pageTitle: "Guide",
          back: "Back",
          worldsTitle: "Worlds",
          worldGuide: "Guide",
        };

  const pageStyle = {
    minHeight: "100vh",
    height: "100vh",
    overflow: "hidden",
    background: `linear-gradient(180deg, ${theme.palette.bg} 0%, ${theme.palette.bgSoft} 100%)`,
    color: theme.palette.text,
    padding: "clamp(12px, 1.2vw, 18px)",
    boxSizing: "border-box",
  };

  const shellStyle = {
    height: "100%",
    maxWidth: 1440,
    margin: "0 auto",
    display: "grid",
    gridTemplateRows: "auto minmax(0, 1fr)",
    gap: "clamp(12px, 1.2vw, 18px)",
  };

  const panelStyle = {
    ...createSurfaceStyle(theme, {
      radius: 28,
      padding: "clamp(14px, 1.25vw, 20px)",
    }),
    minHeight: 0,
  };

  const headerStyle = {
    ...panelStyle,
    display: "grid",
    gridTemplateColumns: "minmax(120px, 170px) minmax(0, 1fr) auto",
    alignItems: "center",
    gap: "clamp(14px, 1.5vw, 22px)",
  };

  const chipStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 38,
    padding: "0 14px",
    borderRadius: 999,
    background: theme.palette.panel,
    color: theme.palette.accent,
    fontWeight: 700,
    fontSize: "clamp(0.92rem, 1.02vw, 1.02rem)",
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    ...getBorderStyle(theme.palette.border, 1),
  };

  const actionButtonStyle = {
    ...buttonResetStyle,
    ...chipStyle,
  };

  const getLangButtonStyle = (active) => ({
    ...actionButtonStyle,
    minWidth: 66,
    background: active ? accentSoft : theme.palette.panel,
    color: active ? accentStrong : theme.palette.text,
    ...getBorderStyle(active ? theme.palette.accent : theme.palette.border, 1),
  });

  const mainPanelStyle = {
    ...panelStyle,
    display: "grid",
    gridTemplateRows: "auto auto minmax(0, 1fr)",
    gap: "clamp(12px, 1.2vw, 18px)",
    overflow: "hidden",
  };

  const sectionHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  };

  const sectionTitleStyle = {
    margin: 0,
    fontSize: "clamp(1.95rem, 2.2vw, 2.6rem)",
    lineHeight: 1,
    color: accentStrong,
  };

  const worldTabsWrapStyle = {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  };

  const contentScrollStyle = {
    minHeight: 0,
    overflowY: "auto",
    paddingRight: 4,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  };

  const pointCardStyle = {
    ...createSurfaceStyle(theme, {
      radius: 22,
      padding: "16px 18px",
      background: theme.palette.panel,
      borderColor: theme.palette.border,
      boxShadow: "none",
    }),
  };

  return (
    <div style={pageStyle}>
      <div style={shellStyle}>
        <header style={headerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: 10,
            }}
          >
            <button type="button" style={actionButtonStyle} onClick={onBack}>
              {uiText.back}
            </button>
          </div>

          <div
            style={{
              textAlign: "center",
              minWidth: 0,
            }}
          >
            <div
              style={{
                fontSize: "clamp(2rem, 2.4vw, 2.8rem)",
                fontWeight: 800,
                lineHeight: 1,
                color: accentStrong,
              }}
            >
              {uiText.pageTitle}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 10,
            }}
          >
            <button
              type="button"
              style={getLangButtonStyle(language === "zh")}
              onClick={() => onLanguageChange?.("zh")}
            >
              中
            </button>
            <button
              type="button"
              style={getLangButtonStyle(language === "en")}
              onClick={() => onLanguageChange?.("en")}
            >
              EN
            </button>
          </div>
        </header>

        <section style={mainPanelStyle}>
          <div style={sectionHeaderStyle}>
            <h2 style={sectionTitleStyle}>{getGuideText(guide.title, language)}</h2>
            <span style={chipStyle}>
              {uiText.worldsTitle}: {worldOrder.length}
            </span>
          </div>

          <div style={worldTabsWrapStyle}>
            {worldOrder.map((worldId, idx) => {
              const isSelected = selectedWorld === worldId;
              const worldTheme = getBioParkTheme(worldId);

              const worldTabStyle = {
                ...buttonResetStyle,
                ...createSurfaceStyle(worldTheme, {
                  radius: 999,
                  padding: "12px 18px",
                  background: isSelected
                    ? worldTheme.palette.bgSoft
                    : worldTheme.palette.panel,
                  borderColor: isSelected
                    ? (worldTheme.palette.accent || worldTheme.palette.primary)
                    : worldTheme.palette.border,
                  borderWidth: isSelected ? 2 : 1,
                  boxShadow: "none",
                }),
                minHeight: 52,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                color: isSelected
                  ? (worldTheme.palette.accent || worldTheme.palette.primary)
                  : worldTheme.palette.text,
                fontWeight: 800,
                fontSize: "clamp(0.95rem, 1.02vw, 1.02rem)",
              };

              return (
                <button
                  key={worldId}
                  type="button"
                  style={worldTabStyle}
                  onClick={() => setSelectedWorld(worldId)}
                >
                  {language === "zh"
                    ? `世界 ${idx + 1}`
                    : `World ${idx + 1}`}
                </button>
              );
            })}
          </div>

          <div style={contentScrollStyle}>
            {guide.points.map((point, idx) => {
              const lines = getGuideLines(point.lines, language);

              return (
                <div key={idx} style={pointCardStyle}>
                  <div
                    style={{
                      fontSize: "clamp(1.08rem, 1.2vw, 1.28rem)",
                      fontWeight: 800,
                      lineHeight: 1.35,
                      color: theme.palette.text,
                      marginBottom: 10,
                    }}
                  >
                    {idx + 1}. {getGuideText(point.title, language)}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    {lines.map((line, lineIdx) => (
                      <div
                        key={lineIdx}
                        style={{
                          fontSize: "clamp(0.98rem, 1vw, 1.08rem)",
                          lineHeight: 1.6,
                          color: theme.palette.textSoft || theme.palette.text,
                        }}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}