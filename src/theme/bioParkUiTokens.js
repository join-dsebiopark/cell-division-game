export const bioParkUiTokens = {
  radius: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 22,
    xl: 28,
    pill: 999,
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },

  shadow: {
    soft: "0 6px 18px rgba(0,0,0,0.08)",
    card: "0 10px 24px rgba(0,0,0,0.08)",
    float: "0 14px 28px rgba(0,0,0,0.12)",
  },

  border: {
    soft: "1px solid rgba(0,0,0,0.08)",
    strong: "2px solid rgba(0,0,0,0.10)",
  },

  fontSize: {
    xs: 12,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 24,
    xxl: 32,
  },

  fontWeight: {
    regular: 500,
    semibold: 700,
    bold: 800,
  },

  mascot: {
    sm: 72,
    md: 108,
    lg: 144,
  },

  panelPadding: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
  },
};

export function buildBioParkCardStyle(theme, overrides = {}) {
  return {
    background: theme.palette.panel,
    border: `1px solid ${theme.palette.border}`,
    borderRadius: bioParkUiTokens.radius.lg,
    boxShadow: bioParkUiTokens.shadow.card,
    color: theme.palette.text,
    ...overrides,
  };
}

export function buildBioParkPageStyle(theme, overrides = {}) {
  return {
    minHeight: "100%",
    background: `linear-gradient(180deg, ${theme.palette.bg} 0%, ${theme.palette.bgSoft} 100%)`,
    color: theme.palette.text,
    ...overrides,
  };
}