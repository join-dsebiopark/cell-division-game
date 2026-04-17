import { bioParkUiTokens, buildBioParkCardStyle } from "../../theme/bioParkUiTokens";

export function HeaderPill({ theme, children, style }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: bioParkUiTokens.radius.pill,
        background: theme.palette.bgSoft,
        border: `1px solid ${theme.palette.border}`,
        color: theme.palette.primary,
        fontSize: bioParkUiTokens.fontSize.sm,
        fontWeight: bioParkUiTokens.fontWeight.bold,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function ToolButton({ children, onClick, theme, disabled = false, style }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "8px 12px",
        borderRadius: bioParkUiTokens.radius.pill,
        border: `1px solid ${theme.palette.border}`,
        background: disabled ? theme.palette.panelAlt : theme.palette.bgSoft,
        color: theme.palette.primary,
        fontWeight: 800,
        cursor: disabled ? "default" : "pointer",
        whiteSpace: "nowrap",
        opacity: disabled ? 0.7 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function LanguageSegmentedToggle({ language, onChange, theme }) {
  const isZh = language === "zh";

  function segmentStyle(active) {
    return {
      border: "none",
      background: active ? theme.palette.panel : "transparent",
      color: active ? theme.palette.primary : theme.palette.textSoft,
      fontWeight: active ? 800 : 700,
      borderRadius: bioParkUiTokens.radius.pill,
      padding: "6px 12px",
      cursor: "pointer",
      minWidth: 48,
    };
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: 3,
        borderRadius: bioParkUiTokens.radius.pill,
        background: theme.palette.bgSoft,
        border: `1px solid ${theme.palette.border}`,
      }}
    >
      <button type="button" onClick={() => onChange("zh")} style={segmentStyle(isZh)}>
        中
      </button>
      <button type="button" onClick={() => onChange("en")} style={segmentStyle(!isZh)}>
        Eng
      </button>
    </div>
  );
}

export function OverlayBackdrop({ children }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(60, 45, 32, 0.16)",
        display: "grid",
        placeItems: "center",
        padding: 24,
        zIndex: 20,
      }}
    >
      <div style={{ width: "min(900px, 100%)" }}>{children}</div>
    </div>
  );
}

export function buildChoiceCardStyle(
  theme,
  { isSelected = false, isCorrectChoice = false, isWrongSelected = false, disabled = false }
) {
  let borderColor = theme.palette.border;
  let background = theme.palette.panel;
  let boxShadow = bioParkUiTokens.shadow.card;
  let transform = "translateY(0)";

  if (isCorrectChoice) {
    borderColor = theme.palette.success;
    background = "#f3fbf3";
    boxShadow = `0 10px 24px ${theme.palette.shadow}`;
    transform = "translateY(-2px)";
  } else if (isWrongSelected) {
    borderColor = theme.palette.warning;
    background = "#fff5f1";
  } else if (isSelected) {
    borderColor = theme.palette.primary;
    background = theme.palette.bgSoft;
    transform = "translateY(-2px)";
  }

  return {
    ...buildBioParkCardStyle(theme, {
      padding: 12,
      display: "grid",
      gap: 8,
      justifyItems: "center",
      alignContent: "start",
      cursor: disabled ? "default" : "pointer",
      transition:
        "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease, background 0.18s ease",
      border: `2px solid ${borderColor}`,
      background,
      boxShadow,
      transform,
      minHeight: 0,
      width: "100%",
    }),
    opacity: disabled && !isSelected && !isCorrectChoice ? 0.92 : 1,
  };
}

export function buildImageFrameStyle(theme, { compact = false } = {}) {
  return {
    width: "100%",
    aspectRatio: compact ? "1.6 / 1" : "1.55 / 1",
    objectFit: "contain",
    display: "block",
    borderRadius: Math.max(18, bioParkUiTokens.radius.xl),
    background: "#ffffff",
    border: `1px solid ${theme.palette.border}`,
    padding: compact ? 8 : 10,
  };
}

export function QuestionCard({ theme, children, style }) {
  return (
    <div
      style={{
        ...buildBioParkCardStyle(theme, {
          padding: 14,
          background: theme.palette.bgSoft,
          minHeight: 0,
        }),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const MASCOT_LABELS = {
  world1: { zh: "洋蔥", en: "Onion" },
  world2: { zh: "辣椒", en: "Pepper" },
  world3: { zh: "豌豆", en: "Pea" },
  world4: { zh: "小雞", en: "Chicken" },
  world5: { zh: "玉米", en: "Corn" },
};

export function getRoundHeaderMeta(language, worldId = "world1", theme) {
  const resolvedWorldId = worldId || theme?.id || "world1";
  const worldNumber = String(resolvedWorldId).replace(/^world/, "") || "1";
  const mascotLabels = MASCOT_LABELS[resolvedWorldId] ?? MASCOT_LABELS.world1;

  return {
    siteLabel: theme?.name ?? "Bio Park",
    worldLabel: language === "zh" ? `世界 ${worldNumber}` : `World ${worldNumber}`,
    mascotLabel: language === "zh" ? mascotLabels.zh : mascotLabels.en,
  };
}
