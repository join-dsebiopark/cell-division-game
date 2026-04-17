import React, { useEffect, useMemo, useState } from "react";

import worlds from "../data/worlds.json";
import { getLevelsByWorld } from "../utils/levelRegistry";
import { getBioParkTheme } from "../theme/bioParkThemes";
import BioParkMascot from "../components/ui/BioParkMascot";
import { isLevelCompleted, isLevelPerfect } from "../utils/progressStorage";

function getWorldTitle(world, language) {
  return language === "zh"
    ? world?.titleZh ?? world?.titleEn ?? ""
    : world?.titleEn ?? world?.titleZh ?? "";
}

function getMascotLabel(world, language) {
  return language === "zh"
    ? world?.mascotLabelZh ?? world?.titleZh ?? world?.mascotLabelEn ?? world?.titleEn ?? ""
    : world?.mascotLabelEn ?? world?.titleEn ?? world?.mascotLabelZh ?? world?.titleZh ?? "";
}

function getLevelTitle(level, language) {
  return language === "zh"
    ? level?.titleZh ?? level?.titleEn ?? ""
    : level?.titleEn ?? level?.titleZh ?? "";
}

function getCompletedLevelCount(progressState, world) {
  return (world?.levels ?? []).filter((level) => isLevelCompleted(progressState, world.id, level.id)).length;
}

function buildUiText(language, worldCount, levelCount) {
  if (language === "zh") {
    return {
      pageTitle: "一日學識細胞分裂",
      instruction: "選世界，再選關卡。",
      worldsTitle: "世界",
      guide: "攻略",
      worldChip: `共 ${worldCount} 個世界`,
      levelChip: `共 ${levelCount} 關`,
      worldLabel: "世界",
      levelPrefix: "第",
      levelSuffix: "關",
      cleared: "已完成",
      perfect: "全對",
      progress: "進度",
    };
  }

  return {
    pageTitle: "Mastering Cell Division Today",
    instruction: "Choose a world, then a level.",
    worldsTitle: "Worlds",
    guide: "Guide",
    worldChip: `${worldCount} worlds`,
    levelChip: `${levelCount} levels`,
    worldLabel: "World",
    levelPrefix: "Level",
    levelSuffix: "",
    cleared: "Cleared",
    perfect: "Perfect",
    progress: "Progress",
  };
}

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
    boxShadow = theme.shadow?.card ?? "0 10px 24px rgba(0,0,0,0.08)",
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

function WorldMapPage({
  language = "en",
  onLanguageChange,
  selectedWorldId,
  onSelectWorld,
  onOpenLevel,
  onOpenGuide,
  onOpenGlossary,
  progressState,
}) {
  const worldItems = useMemo(
    () =>
      worlds.map((world, index) => {
        const theme = getBioParkTheme(world.id);
        return {
          ...world,
          order: world.order ?? index + 1,
          mascotId: world.mascotId ?? theme.mascotId,
          mascotLabelZh:
            world.mascotLabelZh ?? world.titleZh ?? world.mascotLabelEn ?? world.titleEn ?? "",
          mascotLabelEn:
            world.mascotLabelEn ?? world.titleEn ?? world.mascotLabelZh ?? world.titleZh ?? "",
          levels: getLevelsByWorld(world.id),
        };
      }),
    []
  );

  const resolvedSelectedWorldId =
    selectedWorldId && worldItems.some((world) => world.id === selectedWorldId)
      ? selectedWorldId
      : worldItems[0]?.id ?? "world1";

  const selectedWorld =
    worldItems.find((world) => world.id === resolvedSelectedWorldId) ?? worldItems[0];

  const [viewportSize, setViewportSize] = useState(() => ({
    width: typeof window === "undefined" ? 1440 : window.innerWidth,
    height: typeof window === "undefined" ? 900 : window.innerHeight,
  }));

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleResize = () =>
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isCompactViewport = viewportSize.width <= 1180;
  const isPhoneLandscape = viewportSize.width <= 950 && viewportSize.height <= 500;

  const theme = getBioParkTheme(selectedWorld?.id ?? "world1");

  const accentStrong = theme.palette.accentStrong ?? theme.palette.primary ?? theme.palette.accent;
  const accentSoft = theme.palette.accentSoft ?? theme.palette.panelAlt ?? theme.palette.bgSoft;
  const textMuted = theme.palette.textMuted ?? theme.palette.textSoft ?? theme.palette.text;

  const uiText = buildUiText(
    language,
    worldItems.length,
    selectedWorld?.levels?.length ?? 0
  );
  const selectedWorldCompletedCount = getCompletedLevelCount(progressState, selectedWorld);

  const handleSelectWorld = (worldId) => {
    onSelectWorld?.(worldId);
  };

  const handleOpenLevel = (levelId) => {
    if (!selectedWorld?.id) return;
    onOpenLevel?.(selectedWorld.id, levelId);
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

  const mainStyle = {
    display: "grid",
    gridTemplateColumns: "minmax(420px, 42%) minmax(0, 58%)",
    gap: "clamp(12px, 1.2vw, 18px)",
    minHeight: 0,
  };

  const chipStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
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

  const sectionHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  };

  const sectionTitleStyle = {
    margin: 0,
    fontSize: isCompactViewport ? "clamp(1.7rem, 1.95vw, 2.2rem)" : "clamp(1.95rem, 2.2vw, 2.6rem)",
    lineHeight: 1,
    color: accentStrong,
  };

  const levelCardStyle = {
    ...createSurfaceStyle(theme, {
      radius: 24,
      padding: isCompactViewport ? "14px 16px" : "16px 18px",
      boxShadow: "none",
    }),
    minHeight: isCompactViewport ? 90 : 98,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: isCompactViewport ? 8 : 10,
    textAlign: "left",
    width: "100%",
  };

  return (
    <div style={pageStyle}>
      <div style={shellStyle}>
        <header style={headerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BioParkMascot
              mascotId={selectedWorld?.mascotId}
              expression="idle"
              size={isCompactViewport ? 96 : 112}
              theme={theme}
              label={getMascotLabel(selectedWorld, language)}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: isCompactViewport ? 8 : 10,
                marginBottom: 10,
              }}
            >
              <span style={chipStyle}>{getMascotLabel(selectedWorld, language)}</span>
              <span style={chipStyle}>
                {uiText.worldLabel} {selectedWorld?.order ?? ""}
              </span>
            </div>

            <h1
              style={{
                margin: "0 0 12px",
                fontSize: isCompactViewport ? "clamp(2rem, 2.5vw, 3rem)" : "clamp(2.2rem, 3.1vw, 3.8rem)",
                lineHeight: 0.96,
                color: accentStrong,
              }}
            >
              {uiText.pageTitle}
            </h1>

            <div
              style={{
                minHeight: 52,
                borderRadius: 20,
                background: theme.palette.panel,
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                fontSize: "clamp(1rem, 1.02vw, 1.1rem)",
                color: textMuted,
                boxSizing: "border-box",
                ...getBorderStyle(theme.palette.border, 1),
              }}
            >
              {uiText.instruction}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 12,
            }}
          >
            <span style={chipStyle}>{uiText.levelChip}</span>

            <div
              style={{
                display: "flex",
                gap: isCompactViewport ? 8 : 10,
                flexWrap: "wrap",
                justifyContent: "flex-end",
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
                Eng
              </button>

              <button
                type="button"
                style={actionButtonStyle}
                onClick={() => onOpenGuide?.()}
              >
                {uiText.guide}
              </button>
            </div>
          </div>
        </header>

        <main style={mainStyle}>
          <section
            style={{
              ...panelStyle,
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
            }}
          >
            <div style={sectionHeaderStyle}>
              <h2 style={sectionTitleStyle}>{uiText.worldsTitle}</h2>
              <span style={chipStyle}>{uiText.worldChip}</span>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: "grid",
                gridTemplateRows: isPhoneLandscape
                  ? "none"
                  : `repeat(${worldItems.length}, minmax(0, 1fr))`,
                gridAutoRows: isPhoneLandscape ? "minmax(78px, auto)" : undefined,
                gap: isCompactViewport ? 8 : 10,
                overflowY: isPhoneLandscape ? "auto" : "visible",
                overscrollBehavior: isPhoneLandscape ? "contain" : "auto",
                scrollbarGutter: isPhoneLandscape ? "stable" : "auto",
                paddingRight: isPhoneLandscape ? 6 : 0,
              }}
            >
              {worldItems.map((world) => {
                const isSelected = world.id === selectedWorld?.id;
                const worldTheme = getBioParkTheme(world.id);

                const worldCardStyle = {
                  ...buttonResetStyle,
                  ...createSurfaceStyle(worldTheme, {
                    radius: 24,
                    padding: "12px 14px",
                    background: isSelected
                      ? worldTheme.palette.bgSoft
                      : worldTheme.palette.panel,
                    borderColor: isSelected
                      ? (worldTheme.palette.accentStrong ?? worldTheme.palette.primary ?? worldTheme.palette.accent)
                      : worldTheme.palette.border,
                    borderWidth: isSelected ? 2 : 1,
                    boxShadow: "none",
                  }),
                  width: "100%",
                  height: "100%",
                  minHeight: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  textAlign: "left",
                };

                const smallChipStyle = {
                  ...chipStyle,
                  minHeight: 32,
                  padding: "0 12px",
                  fontSize: "0.94rem",
                  color: worldTheme.palette.accent,
                  background: worldTheme.palette.panel,
                  ...getBorderStyle(worldTheme.palette.border, 1),
                };

                return (
                  <button
                    key={world.id}
                    type="button"
                    onClick={() => handleSelectWorld(world.id)}
                    style={worldCardStyle}
                  >
                    <div style={{ flex: "0 0 auto" }}>
                      <BioParkMascot
                        mascotId={world.mascotId}
                        expression="idle"
                        size={64}
                        theme={worldTheme}
                        label=""
                      />
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ marginBottom: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span style={chipStyle}>
                          {uiText.worldLabel} {world.order}
                        </span>
                        <span style={chipStyle}>
                          {uiText.progress} {getCompletedLevelCount(progressState, world)}/{world.levels.length}
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: "clamp(1.28rem, 1.35vw, 1.68rem)",
                          lineHeight: 1.04,
                          fontWeight: 800,
                          color: worldTheme.palette.accentStrong ?? worldTheme.palette.primary ?? worldTheme.palette.accent,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                        title={getWorldTitle(world, language)}
                      >
                        {getWorldTitle(world, language)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            style={{
              ...panelStyle,
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
            }}
          >
            <div style={sectionHeaderStyle}>
              <h2 style={sectionTitleStyle}>{getWorldTitle(selectedWorld, language)}</h2>
              <span style={chipStyle}>
                {uiText.worldLabel} {selectedWorld?.order}
              </span>
              <span style={chipStyle}>
                {uiText.progress} {selectedWorldCompletedCount}/{selectedWorld?.levels?.length ?? 0}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                overscrollBehavior: "contain",
                scrollbarGutter: "stable",
                paddingRight: 6,
                display: "grid",
                gap: 12,
                alignContent: "start",
              }}
            >
              {(selectedWorld?.levels ?? []).map((level, index) => (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => handleOpenLevel(level.id)}
                  style={{
                    ...buttonResetStyle,
                    ...levelCardStyle,
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    alignItems: "center",
                    gap: isCompactViewport ? 10 : 14,
                  }}
                >
                  <div style={{ minWidth: 0, display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                      <span
                        style={{
                          ...chipStyle,
                          minHeight: 34,
                          padding: "0 14px",
                          fontSize: isCompactViewport ? "0.94rem" : "1rem",
                        }}
                      >
                        {language === "zh"
                          ? `${uiText.levelPrefix} ${index + 1} ${uiText.levelSuffix}`
                          : `${uiText.levelPrefix} ${index + 1}`}
                      </span>
                      {isLevelCompleted(progressState, selectedWorld.id, level.id) ? (
                        <span style={chipStyle}>
                          {isLevelPerfect(progressState, selectedWorld.id, level.id)
                            ? uiText.perfect
                            : uiText.cleared}
                        </span>
                      ) : null}
                    </div>

                    <span
                      style={{
                        fontSize: isCompactViewport ? "clamp(1.16rem, 1.28vw, 1.5rem)" : "clamp(1.32rem, 1.5vw, 1.82rem)",
                        lineHeight: isCompactViewport ? 1.03 : 1.06,
                        fontWeight: 800,
                        color: accentStrong,
                        textAlign: "left",
                      }}
                    >
                      {getLevelTitle(level, language)}
                    </span>
                  </div>

                  <div style={{ width: isCompactViewport ? 56 : 72, display: "grid", justifyItems: "center" }}>
                    {isLevelCompleted(progressState, selectedWorld.id, level.id) ? (
                      <BioParkMascot
                        mascotId={selectedWorld.mascotId}
                        expression="congrats"
                        size={isCompactViewport ? 42 : 52}
                        theme={theme}
                        label=""
                      />
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default WorldMapPage;
