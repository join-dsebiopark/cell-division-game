export const WORLD5_CHROMOSOME_ROUND_CARD_STYLE = {
  background: "#fffaf1",
  borderRadius: 16,
  padding: 10,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

export const WORLD5_CHROMOSOME_ROUND_LAYOUT = {
  miniCell: {
    defaultWidth: 138,
    defaultHeight: 100,
    meiosisOneWidth: 268,
    meiosisOneHeight: 154,
    resultWidth: 86,
    resultHeight: 76,
  },
  metaphasePanel: {
    titleStyle: { fontWeight: 800, fontSize: 16, marginBottom: 6 },
    svgViewBox: "0 0 380 360",
    svgHeight: 332,
  },
  meiosisOnePanel: {
    titleStyle: { fontWeight: 800, fontSize: 16, marginBottom: 4 },
  },
  resultColumn: {
    titleStyle: { fontWeight: 800, fontSize: 16, marginBottom: 6 },
  },
};

export function getWorld5MiniCellGeometry({
  width,
  height,
  compact = false,
  veryCompact = false,
}) {
  return {
    ellipseCx: width / 2,
    ellipseCy: height / 2,
    ellipseRx: veryCompact ? width * 0.405 : compact ? width * 0.415 : width * 0.425,
    ellipseRy: veryCompact ? height * 0.475 : compact ? height * 0.485 : height * 0.495,
    glyphY: height / 2 + (veryCompact ? 2 : compact ? 3 : 4),
  };
}